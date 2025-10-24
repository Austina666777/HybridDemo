'use strict';

// 模拟：客户端从前端收到调用信息
function __SEND_CALL_MESSAGE_TO_NATIVE__(req) {
  const payload = JSON.parse(req);

  function sendCallback(result) {
    const callbackId = payload.callbackId;
    if (callbackId) {
      // ⑥ 将结果回调给前端
      AlipayJSBridge._trigger(callbackId, result);
    }
  }

  switch (payload.name) {
    case 'showToast':
    case 'getDeviceInfo':
    case 'vibrate': {
      // 调用Native方法
      if (window.NativeBridge) {
        window.NativeBridge.callNativeMethod(payload.name, JSON.stringify(payload.options), payload.callbackId);
      } else {
        alert('Native接口不可用');
      }
      sendCallback({
        success: true
      });
      break;
    }
    default: {
      sendCallback({
        error: 1,
        errorMessage: 'unimplemented call'
      });
    }
  }
}

!(function () {

  const pendingCallbcks = new Map();
  let nextCallbackId = 0;

  // ⑦ 触发回调的函数
  function triggerCallback(callbackId, result) {
    const callback = pendingCallbcks.get(callbackId);
    if (callback) {
      pendingCallbcks.delete(callbackId);
      callback(result);
    }
  }

  const AlipayJSBridge = {
    // ① 实现提供给前端开发者的 JSBridge 主方法
    call(name, options, callback) {

      // call(name)
      // call(name, callback)
      // call(name, options)
      // call(name, options, callback)
      if (typeof options === 'function') {
        callback = options;
        options = undefined;
      }

      // ③ 如果提供了回调
      // 暂存起来并分配回调 ID
      let callbackId = undefined;
      if (typeof callback === 'function') {
        callbackId = ++nextCallbackId;
        pendingCallbcks.set(callbackId, callback);
      }

      // ④ 客户端与前端通信的时候无法使用函数等 JS 特有对象
      // 仅支持可以被序列化的 JSON
      // 此处统一使用字符串处理
      const payload = JSON.stringify({
        callbackId,
        name,
        options: Object(options),
      });
  
      // 设置一个超时
      // 如果客户端响应过长则回调异常
      setTimeout(function () {
        triggerCallback(callbackId, {
          error: 1,
          errorMessage: 'timeout'
        });
      }, 10_000);
  
      // ⑤ 调用客户端注入到宿主环境的全局符号
      __SEND_CALL_MESSAGE_TO_NATIVE__(payload);
    },


    // 客户端通过执行 AlipayJSBridge._trigger() 即可触发回调
    _trigger: triggerCallback,
    
  };

  // ② 将接口挂载到全局变量
  // 以便开发者可以访问
  window.AlipayJSBridge = AlipayJSBridge;

})();

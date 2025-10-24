'use strict';

// 模拟：客户端从前端收到调用信息
function __MOCK_NATIVE_CALL__(req) {
  const payload = JSON.parse(req);

  function sendCallback(result) {
    const callbackId = payload.callbackId;
    if (callbackId) {
      // ⑥ 将结果回调给前端
      AlipayJSBridge._trigger(callbackId, result);
    }
  }

  switch (payload.name) {
    case 'toast': {
      window.alert(payload.options.content);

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

function __NATIVE_BRIDGE_CALL(payload) {
  return NativeBridge.call(payload);
}

!(function (__NATIVE_CALL__) {

  const pendingCallbacks = new Map();
  let nextCallbackId = 1;

  // ⑦ 触发回调的函数
  function triggerCallback(callbackId, result) {
    const callback = pendingCallbacks.get(callbackId);
    if (callback) {
      pendingCallbacks.delete(callbackId);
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
      let callbackId = 0;
      if (typeof callback === 'function') {
        callbackId = nextCallbackId++;
        pendingCallbacks.set(callbackId, callback);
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
      __NATIVE_CALL__(payload);
    },

    // 客户端通过执行 AlipayJSBridge._trigger() 即可触发回调
    _trigger: triggerCallback,

  };

  // ② 将接口挂载到全局变量
  // 以便开发者可以访问
  window.AlipayJSBridge = AlipayJSBridge;

})(typeof NativeBridge === 'undefined' ? __MOCK_NATIVE_CALL__ : __NATIVE_BRIDGE_CALL);

'use strict';

(function () {

  document.querySelector('.alipay')
    // 为其绑定事件
    .addEventListener(
      // 点击事件
      'click',
      // 提供事件回调
      function (event) {
        const activeKlass = 'active';
        // 获得被绑定事件的 DOM 节点
        const currentTarget = event.currentTarget;
        // 类名列表切换 "active" ：有删、无添
        currentTarget.classList.toggle(activeKlass);
        // 查询类名包含 "description" 的节点
        const description = currentTarget.querySelector('.description');
        // 获取在节点上设置的 data 数据并暂存到 next 变量里
        const next = description.dataset.next;
        // 将节点的文本内容更新到 data 数据中
        description.dataset.next = description.textContent;
        // 将之前暂存的变量设置为节点的文本内容
        description.textContent = next;

        // 如果宿主环境提供了 AlipayJSBridge 变量
        // 即此脚本运行在支付宝 APP 端内
        if (typeof AlipayJSBridge === 'object') {
          // 调用支付宝 APP 振动功能
          AlipayJSBridge.call('vibrate', function (res) {
            console.log('vibrate 调用结束', res);
          });
          AlipayJSBridge.call('toast', { content: '你好', type: 'success' }, function (res) {
            console.log('toast 调用结束', res);
          });
        }
      }
    );

})();

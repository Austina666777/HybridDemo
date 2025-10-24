'use strict';

(function () {

  const root = document.querySelector('.alipay');

  root.addEventListener('transitionstart', function (event) {
    console.log('样式渐变开始，变化的样式是', event.propertyName);
  });

  document.querySelector('.alipay').addEventListener('transitionend', function (event) {
    console.log('样式渐变结束，变化的样式是', event.propertyName);
  });

  new MutationObserver(function (event) {
    console.log('节点属性发生了变化，变化的属性是', event[0].attributeName);
  }).observe(root, {
    attributes: true
  });

  new ResizeObserver(function (event) {
    console.log('尺寸发生了变化，新宽度是', event[0].contentRect.width);
  }).observe(document.querySelector('.description'));

})();


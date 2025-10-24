# HybridDemo - Android混合开发示例项目

一个展示Android WebView与JavaScript交互的混合开发Demo项目，演示了如何通过JSBridge实现H5页面与原生应用的无缝通信。

## 🚀 项目特性

- **WebView集成**: 完整的Android WebView配置和优化
- **JSBridge通信**: 实现了JavaScript与原生代码的双向通信
- **原生功能调用**: 支持从H5页面调用原生功能（Toast、振动等）
- **支付宝JSBridge兼容**: 兼容支付宝JSBridge接口规范
- **响应式设计**: 适配不同屏幕尺寸的H5页面

## 📱 功能演示

### 原生功能调用
- **Toast消息**: 从H5页面触发原生Toast提示
- **设备振动**: 调用设备振动功能
- **扩展支持**: 易于扩展更多原生功能

### 技术栈
- **Android**: Kotlin + WebView
- **前端**: HTML5 + CSS3 + JavaScript
- **通信协议**: JSON序列化 + JSBridge

## 🛠️ 快速开始

### 环境要求
- Android Studio Arctic Fox 或更高版本
- Android SDK 24+
- Kotlin 1.9.0+
- Gradle 8.0+

### 安装步骤

1. **克隆项目**
   ```bash
   git clone git@code.alipay.com:liuxueqing.lxq/HybridDemo.git
   cd HybridDemo
   ```

2. **打开项目**
   - 使用Android Studio打开项目根目录
   - 等待Gradle同步完成

3. **运行项目**
   - 连接Android设备或启动模拟器
   - 点击运行按钮或按 `Shift+F10`

## 📖 使用说明

### 项目结构
```
HybridDemo/
├── app/
│   ├── src/main/
│   │   ├── java/com/example/hybriddemo/
│   │   │   ├── MainActivity.kt          # 主Activity
│   │   │   └── WebAppInterface.kt       # JSBridge接口
│   │   ├── assets/
│   │   │   ├── index.html              # H5主页面
│   │   │   ├── index.css               # 样式文件
│   │   │   ├── index.js                # H5逻辑
│   │   │   ├── alipayjsbridge.js       # JSBridge兼容层
│   │   │   └── event-listeners.js      # 事件监听
│   │   └── res/layout/activity_main.xml # 布局文件
├── build.gradle.kts                    # 项目配置
└── README.md
```

### H5页面调用原生功能

#### 1. Toast消息
```javascript
// 显示Toast提示
NativeBridge.call(JSON.stringify({
    name: "toast",
    options: {
        content: "Hello from H5!"
    },
    callbackId: 1
}));
```

#### 2. 设备振动
```javascript
// 触发设备振动
NativeBridge.call(JSON.stringify({
    name: "vibrate",
    options: {},
    callbackId: 2
}));
```

### 扩展原生功能

1. **添加新的原生方法**
   在 `WebAppInterface.kt` 中添加新的处理逻辑：
   ```kotlin
   @JavascriptInterface
   fun call(request: String) {
       val payload = Json.decodeFromString<JSBridgeRequest>(request)
       when (payload.name) {
           "yourNewFeature" -> {
               handleYourFeature(payload.options, payload.callbackId)
           }
       }
   }
   ```

2. **在H5页面调用**
   ```javascript
   NativeBridge.call(JSON.stringify({
       name: "yourNewFeature",
       options: { /* 参数 */ },
       callbackId: uniqueId
   }));
   ```

## 🔧 开发指南

### WebView配置
项目在 `MainActivity.kt` 中配置了完整的WebView设置：
- JavaScript启用
- DOM存储支持
- 文件访问权限
- 缓存策略配置
- 视口适配

### JSBridge协议
使用JSON格式进行通信，协议结构：
```json
{
    "name": "功能名称",
    "options": { /* 参数对象 */ },
    "callbackId": 回调ID
}
```

### 响应格式
```json
{
    "success": true,        // 成功状态
    "error": 1,            // 错误码
    "errorMessage": "错误描述"
}
```

## 🧪 测试

### 单元测试
```bash
./gradlew test
```

### 集成测试
```bash
./gradlew connectedAndroidTest
```

### 手动测试
1. 安装应用到设备
2. 点击"click on me"文本
3. 观察Toast消息和设备振动

## 📄 许可证

本项目采用内部使用协议，仅供学习和演示用途。

## 🤝 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

## 📞 联系方式

项目负责人：@liuxueqing.lxq

## 🔄 更新日志

### v1.0.0 (2025-10-24)
- 初始版本发布
- 实现基本的WebView集成
- 支持Toast和振动功能调用
- 兼容支付宝JSBridge规范
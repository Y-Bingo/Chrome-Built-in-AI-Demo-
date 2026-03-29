# Chrome Built-in AI Demo - Gemini Nano

这是一个基于 Chrome 内置 AI（Gemini Nano）的演示项目，展示了如何在浏览器中使用本地 AI 模型进行智能对话。

## 🚀 功能特性

- **智能对话**: 与 Gemini Nano 模型进行自然语言交互
- **本地处理**: 所有 AI 计算在本地进行，保护用户隐私
- **实时响应**: 快速的 AI 响应和流畅的用户体验
- **中文支持**: 完整的中文界面和对话支持
- **快捷操作**: 预设的常用提示词，一键体验 AI 功能
- **兼容性检查**: 自动检测浏览器和设备支持情况

## 🛠️ 技术要求

### 浏览器要求
- **Chrome 127+** 版本
- 支持 Built-in AI API 的设备
- 启用实验性功能标志

### 启用步骤

1. **更新 Chrome**: 确保使用最新版本的 Chrome 浏览器
2. **启用实验性功能**:
   - 在地址栏输入 `chrome://flags`
   - 搜索 "Prompt API for Gemini"
   - 选择 "Enabled"
   - 重启浏览器

3. **检查模型支持**: 访问 `chrome://components` 确保 "Gemini Nano" 组件已安装

## 📁 项目结构

```
chrome-ai-demo/
├── index.html          # 主页面
├── script.js           # JavaScript 逻辑
└── README.md          # 项目文档
```

## 🎯 使用方法

1. **下载项目**: 将所有文件下载到本地
2. **启动本地服务器**: 由于 AI API 需要安全上下文，需要通过 HTTP 服务器访问
   ```bash
   # 使用 Python
   python -m http.server 8000
   
   # 使用 Node.js
   npx serve .
   
   # 使用 PHP
   php -S localhost:8000
   ```
3. **打开浏览器**: 访问 `http://localhost:8000`
4. **开始对话**: 在输入框中输入问题，点击发送或按 Enter 键

## 💡 API 使用示例

### 基础用法
```javascript
// 检查支持情况
if ('ai' in window && 'languageModel' in window.ai) {
    // 创建 AI 会话
    const session = await window.ai.languageModel.create({
        temperature: 0.7,
        maxTokens: 1000
    });
    
    // 发送提示
    const response = await session.prompt("你好，请介绍一下自己");
    console.log(response);
}
```

### 流式响应
```javascript
// 检查流式支持
const capabilities = await window.ai.languageModel.capabilities();
if (capabilities.supportsStreaming) {
    const session = await window.ai.languageModel.create();
    const stream = await session.promptStreaming("写一个故事");
    
    for await (const chunk of stream) {
        console.log('流式响应:', chunk);
    }
}
```

### 能力检测
```javascript
// 检查模型可用性
const capabilities = await window.ai.languageModel.capabilities();
switch (capabilities.available) {
    case 'yes':
        console.log('模型可用');
        break;
    case 'no':
        console.log('模型不可用');
        break;
    case 'after-download':
        console.log('需要下载模型');
        break;
}
```

## 🔧 配置选项

### AI 会话配置
```javascript
const session = await window.ai.languageModel.create({
    temperature: 0.7,      // 创造性程度 (0-1)
    maxTokens: 1000,      // 最大令牌数
    topK: 40,            // 采样参数
    systemPrompt: "你是一个有用的助手"  // 系统提示
});
```

## 🚨 注意事项

1. **隐私保护**: 所有 AI 处理都在本地进行，不会发送到外部服务器
2. **资源消耗**: AI 模型会占用一定的内存和计算资源
3. **浏览器兼容**: 目前只有支持 Built-in AI 的 Chrome 版本可用
4. **模型限制**: Gemini Nano 是轻量级模型，适合日常对话和简单任务
5. **安全上下文**: AI API 只能在 HTTPS 或 localhost 环境中使用

## 🐛 故障排除

### 常见问题

**Q: 显示 "AI 服务不可用"**
- 检查 Chrome 版本是否为 127+
- 确认已启用 "Prompt API for Gemini" 标志
- 重启浏览器后重试

**Q: 模型下载失败**
- 检查网络连接
- 确认设备支持 AI 加速
- 尝试清除浏览器缓存

**Q: 响应速度慢**
- 关闭其他占用资源的标签页
- 重启浏览器释放内存
- 检查设备性能是否满足要求

### 调试方法
```javascript
// 检查 API 支持
console.log('AI API 支持:', 'ai' in window);
console.log('语言模型支持:', 'languageModel' in window.ai);

// 查看能力信息
window.ai.languageModel.capabilities().then(capabilities => {
    console.log('模型能力:', capabilities);
});
```

## 🔄 更新日志

### v1.0.0 (2024-03)
- 初始版本发布
- 支持基础 AI 对话功能
- 添加兼容性检查
- 实现中文界面

## 📚 相关资源

- [Chrome Built-in AI 官方文档](https://developer.chrome.com/docs/ai/built-in)
- [Gemini Nano 模型介绍](https://developers.google.com/ai/gemini)
- [Web AI API 规范](https://github.com/WICG/web-ai-api)

## 🤝 贡献

欢迎提交 Issue 和 Pull Request 来改进这个项目！

## 📄 许可证

MIT License - 详见 LICENSE 文件

---

**注意**: 这是一个演示项目，用于展示 Chrome Built-in AI 的功能。在生产环境中使用前，请确保了解相关的限制和最佳实践。

// Chrome Built-in AI Demo - Gemini Nano
class ChromeAIDemo {
    constructor() {
        this.aiSession = null;
        this.isSupported = false;
        this.init();
    }

    async init() {
        await this.checkAISupport();
        this.setupEventListeners();
        this.updateUI();
    }

    // 检查 AI 支持
    async checkAISupport() {
        const statusEl = document.getElementById('status');
        
        // 添加详细的调试信息
        console.log('=== AI 支持检查开始 ===');
        console.log('User Agent:', navigator.userAgent);
        console.log('Chrome 版本:', navigator.userAgent.match(/Chrome\/(\d+)/)?.[1]);
        console.log('window.ai 存在:', 'ai' in window);
        console.log('window.ai.languageModel 存在:', 'ai' in window && 'languageModel' in window.ai);
        
        try {
            // 检查是否支持 AI API
            if (!('ai' in window) || !('languageModel' in window.ai)) {
                console.log('AI API 不存在，检查实验性功能...');
                // 提供更详细的错误信息
                const chromeVersion = navigator.userAgent.match(/Chrome\/(\d+)/);
                if (!chromeVersion) {
                    throw new Error('请使用 Chrome 浏览器访问');
                } else if (parseInt(chromeVersion[1]) < 127) {
                    throw new Error(`需要 Chrome 127+ 版本，当前版本: ${chromeVersion[1]}`);
                } else {
                    throw new Error('请在 chrome://flags 中启用 "Prompt API for Gemini" 并重启浏览器');
                }
            }

            // 检查 Gemini Nano 是否可用
            const capabilities = await window.ai.languageModel.capabilities();
            if (capabilities.available === 'no') {
                throw new Error('Gemini Nano 模型不可用');
            }

            if (capabilities.available === 'after-download') {
                statusEl.className = 'mt-4 inline-block px-4 py-2 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800';
                statusEl.textContent = '正在下载 AI 模型...';
                
                // 等待模型下载
                await this.waitForModelDownload();
            }

            // 创建 AI 会话
            this.aiSession = await window.ai.languageModel.create({
                temperature: 0.7,
                maxTokens: 1000
            });

            this.isSupported = true;
            statusEl.className = 'mt-4 inline-block px-4 py-2 rounded-full text-sm font-medium bg-green-100 text-green-800';
            statusEl.textContent = '✅ AI 已就绪';

        } catch (error) {
            console.error('AI 支持检查失败:', error);
            statusEl.className = 'mt-4 inline-block px-4 py-2 rounded-full text-sm font-medium bg-red-100 text-red-800';
            statusEl.textContent = '❌ ' + error.message;
            this.isSupported = false;
        }
    }

    // 等待模型下载
    async waitForModelDownload() {
        const maxWaitTime = 60000; // 60秒超时
        const startTime = Date.now();
        
        while (Date.now() - startTime < maxWaitTime) {
            const capabilities = await window.ai.languageModel.capabilities();
            if (capabilities.available === 'yes') {
                return;
            }
            await new Promise(resolve => setTimeout(resolve, 1000));
        }
        
        throw new Error('模型下载超时');
    }

    // 设置事件监听器
    setupEventListeners() {
        const sendBtn = document.getElementById('sendBtn');
        const userInput = document.getElementById('userInput');
        const quickActions = document.querySelectorAll('.quick-action');

        // 发送按钮
        sendBtn.addEventListener('click', () => this.sendMessage());

        // 回车发送
        userInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });

        // 快捷操作
        quickActions.forEach(btn => {
            btn.addEventListener('click', () => {
                const prompt = btn.dataset.prompt;
                userInput.value = prompt;
                this.sendMessage();
            });
        });
    }

    // 发送消息
    async sendMessage() {
        if (!this.isSupported || !this.aiSession) {
            this.addMessage('系统', 'AI 服务不可用，请检查浏览器支持状态。', 'system');
            return;
        }

        const userInput = document.getElementById('userInput');
        const message = userInput.value.trim();
        
        if (!message) return;

        // 禁用输入
        userInput.value = '';
        userInput.disabled = true;
        document.getElementById('sendBtn').disabled = true;

        // 添加用户消息
        this.addMessage('用户', message, 'user');

        // 显示加载状态
        const loadingId = this.addMessage('AI', '正在思考<span class="loading-dots"></span>', 'ai', true);

        try {
            // 调用 AI API
            const response = await this.aiSession.prompt(message);
            
            // 移除加载消息
            this.removeMessage(loadingId);
            
            // 添加 AI 响应
            this.addMessage('AI', response, 'ai');
        } catch (error) {
            console.error('AI 响应失败:', error);
            this.removeMessage(loadingId);
            this.addMessage('系统', `AI 响应失败: ${error.message}`, 'system');
        } finally {
            // 重新启用输入
            userInput.disabled = false;
            document.getElementById('sendBtn').disabled = false;
            userInput.focus();
        }
    }

    // 添加消息到聊天记录
    addMessage(sender, content, type, isLoading = false) {
        const chatHistory = document.getElementById('chatHistory');
        const messageId = 'msg-' + Date.now();
        
        // 清除初始欢迎消息
        if (chatHistory.querySelector('.text-center')) {
            chatHistory.innerHTML = '';
        }

        const messageDiv = document.createElement('div');
        messageDiv.id = messageId;
        messageDiv.className = `flex ${type === 'user' ? 'justify-end' : 'justify-start'} ai-response`;
        
        const messageContent = document.createElement('div');
        messageContent.className = `max-w-xs lg:max-w-md px-4 py-3 rounded-2xl ${
            type === 'user' 
                ? 'bg-blue-500 text-white' 
                : type === 'system'
                ? 'bg-red-100 text-red-800 border border-red-200'
                : 'bg-gray-100 text-gray-800'
        }`;
        
        if (isLoading) {
            messageContent.innerHTML = `
                <div class="flex items-center space-x-2">
                    <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.1s"></div>
                    <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.2s"></div>
                </div>
            `;
        } else {
            messageContent.innerHTML = `
                <div class="font-semibold text-sm mb-1">${sender}</div>
                <div class="text-sm">${content}</div>
            `;
        }
        
        messageDiv.appendChild(messageContent);
        chatHistory.appendChild(messageDiv);
        
        // 滚动到底部
        chatHistory.scrollTop = chatHistory.scrollHeight;
        
        return messageId;
    }

    // 移除消息
    removeMessage(messageId) {
        const message = document.getElementById(messageId);
        if (message) {
            message.remove();
        }
    }

    // 更新 UI 状态
    updateUI() {
        const sendBtn = document.getElementById('sendBtn');
        const userInput = document.getElementById('userInput');
        
        if (!this.isSupported) {
            sendBtn.disabled = true;
            userInput.disabled = true;
            userInput.placeholder = 'AI 服务不可用';
        }
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    new ChromeAIDemo();
});

// 添加一些额外的功能演示
// 1. 流式响应支持
// 2. 错误重试机制
// 3. 会话历史管理
// 4. 性能监控

// 流式响应示例（如果支持的话）
async function demonstrateStreaming() {
    if (!window.ai.languageModel.capabilities().supportsStreaming) {
        return;
    }
    
    const session = await window.ai.languageModel.create();
    const stream = await session.promptStreaming("写一个短故事");
    
    for await (const chunk of stream) {
        console.log('流式响应片段:', chunk);
    }
}

// 性能监控
class PerformanceMonitor {
    static async measureAICall(prompt) {
        const startTime = performance.now();
        const session = await window.ai.languageModel.create();
        const response = await session.prompt(prompt);
        const endTime = performance.now();
        
        return {
            response,
            duration: endTime - startTime,
            tokenCount: response.length
        };
    }
}

// 导出用于调试
window.ChromeAIDemo = ChromeAIDemo;
window.PerformanceMonitor = PerformanceMonitor;

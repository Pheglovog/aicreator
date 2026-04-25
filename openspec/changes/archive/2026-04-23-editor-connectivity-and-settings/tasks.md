## 1. 模块节点增加跨层连接手柄

- [x] 1.1 在 ModuleNode 上始终渲染通用输入手柄（`__input`，左侧）和输出手柄（`__output`，右侧），无论 schema 是否为空都可见
- [x] 1.2 通用手柄样式为带层级主题色的圆点，尺寸 10px，比 schema 手柄稍大
- [x] 1.3 保留已有的 schema 字段手柄，与通用手柄共存
- [x] 1.4 点击通用输出手柄时触发 `onOutputHandleClick` 回调，打开连接对话框

## 2. 跨层连接对话框

- [x] 2.1 创建 `ConnectionDialog.tsx`：弹窗列出符合层级方向的目标模块（只允许上层→下层）
- [x] 2.2 每个目标条目显示模块名称、层级标签、输入 schema 摘要
- [x] 2.3 选择目标后点击"连接"，调用 API 创建连接
- [x] 2.4 创建完成后执行 schema 校验，将校验状态写入 edge 数据
- [x] 2.5 无可用目标时显示"没有可连接的目标模块"
- [x] 2.6 将对话框挂载到输出手柄点击事件：记录源模块 ID，渲染弹窗

## 3. 层级详情页添加模块按钮

- [x] 3.1 在 LayerDetailView 头部工具栏添加"+ 模块"按钮
- [x] 3.2 点击后在当前视口中心创建该层级的新模块，自动选中

## 4. 设置功能后端

- [x] 4.1 添加 `settings` 数据库表：key TEXT PRIMARY KEY, value TEXT
- [x] 4.2 添加 `GET /api/v1/settings` 接口，返回 `{ apiUrl, modelName, apiKeySet, apiKeySource }`（API key 脱敏）
- [x] 4.3 添加 `PUT /api/v1/settings` 接口，接收 `{ apiUrl, modelName, apiKey?, apiKeySource }`
- [x] 4.4 添加 `POST /api/v1/settings/test-connection` 接口，发送最小化测试请求验证连接
- [x] 4.5 前端 API client 添加 `getSettings()`、`updateSettings()`、`testConnection()` 方法

## 5. 设置界面

- [x] 5.1 创建 `settings-store.ts`：管理 apiUrl、modelName、apiKeySource、apiKeySet 状态及加载/保存逻辑
- [x] 5.2 创建 `SettingsPanel.tsx`：表单包含 API URL、模型名称、API Key（密码输入框）
- [x] 5.3 添加环境变量开关：勾选后 apiKeySource 切换为 "env"，禁用手动输入框，提示从 OPENAI_API_KEY 读取
- [x] 5.4 添加"测试连接"按钮，调用测试接口并显示结果
- [x] 5.5 在 App.tsx 侧边栏添加"设置"按钮（位于 Constitution 下方），点击打开设置弹窗
- [x] 5.6 应用启动时自动加载设置，填充表单字段

## 6. OpenAI 兼容后端

- [x] 6.1 在 `generator.go` 中添加 `callOpenAI` 方法：从数据库读取设置，缺省回退到环境变量
- [x] 6.2 实现流式调用：发送 `POST <baseURL>/chat/completions`（stream: true），解析 SSE 分块
- [x] 6.3 将生成内容以 SSE 事件转发给前端（类型 `code_chunk` 和 `complete`）
- [x] 6.4 更新 `callAI` 调度逻辑：优先使用 OpenAI（如已配置），否则走 Gemini/stub
- [x] 6.5 在 `GenerateCodeResult.AIModel` 中记录实际使用的模型名称

## 7. 收尾验证

- [x] 7.1 验证连接对话框在总览面板和层级详情页中均可正常使用
- [x] 7.2 验证设置在页面刷新后持久保存
- [x] 7.3 验证流式代码生成可通过 OpenAI 兼容接口正常工作

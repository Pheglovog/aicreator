## Phase A: Monaco Editor 深度增强（第 1-2 周）

### A1. Monaco 配置基础设施重构
- [x] A1.1 创建 `frontend/src/components/editor/monaco/` 目录，抽取 Monaco 相关逻辑为独立模块
- [x] A1.2 创建 `MonacoProvider.tsx` 组件，封装 Monaco 初始化、主题注册、语言配置，通过 Context 提供 Monaco 实例
- [x] A1.3 将 `ModuleFullscreenView.tsx` 中的懒加载逻辑迁移到 `MonacoProvider`，保留原组件的简洁性

### A2. 自定义 Dark-Orange 主题
- [x] A2.1 定义 Monaco 主题 token（与 `index.css` 中 `@theme` 色彩系统对齐）：`editor.background`、`editor.foreground`、`editorLineNumber.foreground`、`editor.selectionBackground` 等
- [x] A2.2 定义语法高亮 token 颜色（identifier、keyword、string、comment、number、type）匹配 AICreator 暗色橙色风格
- [x] A2.3 在 `MonacoProvider` 初始化时调用 `monaco.editor.defineTheme('aicreator-dark', ...)` 注册主题
- [x] A2.4 将 `ModuleFullscreenView` 中 `theme="vs-dark"` 替换为 `theme="aicreator-dark"`

### A3. Minimap 启用
- [x] A3.1 修改 Monaco Editor options，设置 `minimap: { enabled: true, scale: 1, showSlider: 'always' }`
- [x] A3.2 确保 minimap 颜色与自定义主题一致

### A4. Diff Editor 集成（AI 生成对比）
- [x] A4.1 在 InspectorPanel 的 ContextTab 中添加"Show Diff"按钮，点击后切换到 Diff Editor 视图
- [x] A4.2 实现 Diff Editor 组件：使用 `monaco.editor.createDiffEditor()`，original 为生成前代码，modified 为生成后代码
- [x] A4.3 管理 Diff Editor 生命周期：打开时保存当前代码快照作为 original，关闭时恢复普通编辑器
- [x] A4.4 Diff Editor 中修改的代码应能通过"Accept Changes"按钮写回编辑器

### A5. 代码片段（Snippets）
- [x] A5.1 为 Go 语言注册常用 Snippets（`func`、`if err`、`struct`、`interface`、`goroutine`、`select`）
- [x] A5.2 为 TypeScript 注册常用 Snippets（`function`、`interface`、`type`、`async/await`、`import`、`export`）
- [x] A5.3 为 Python 注册常用 Snippets（`def`、`class`、`if`、`for`、`try/except`、`list comprehension`）
- [x] A5.4 使用 `monaco.languages.registerCompletionItemProvider()` 注册 Snippet Provider

### A6. Search/Replace
- [x] A6.1 启用 Monaco 内置 Find Widget（`find.addExtraKeybinding` 确保 Ctrl/Cmd+F 可用）
- [x] A6.2 添加全局 Search/Replace 面板按钮（在 Header 工具栏中）

### A7. 多文件 Tab 编辑器
- [x] A7.1 创建 `EditorTabBar.tsx` 组件，显示当前打开的模块文件 Tab 列表，支持关闭（×按钮）和切换
- [x] A7.2 在 Zustand editor-store 中新增 `openTabs: string[]`（moduleId 列表）和 `activeTab: string | null` 状态
- [x] A7.3 实现 Tab 切换逻辑：切换时更换 Monaco Model（`editor.setModel()`），保留每个 Model 的 undo 栈和光标位置
- [x] A7.4 实现双击模块节点时打开新 Tab（而非替换当前编辑器内容）
- [x] A7.5 Tab 上显示模块名称和语言色标，未保存修改时显示圆点标记
- [x] A7.6 限制最大 Tab 数量（如 10 个），超出时 LRU 淘汰

### A8. Phase A 验证
- [x] A8.1 验证自定义主题在 Go/TypeScript/Python 三种语言下语法高亮正确
- [x] A8.2 验证 Diff Editor 正确显示 AI 生成前后差异
- [x] A8.3 验证多 Tab 切换时代码不丢失、undo 栈独立、自动保存正常
- [x] A8.4 验证 Minimap、Search/Replace、Snippets 功能正常
- [x] A8.5 验证 `npm run build` 无 TypeScript 错误

---

## Phase B: LSP 语言服务集成（第 3-6 周）

### B1. 依赖安装与项目配置
- [x] B1.1 安装前端依赖：`monaco-languageclient`、`vscode-languageserver-protocol`
- [x] B1.2 验证 `monaco-languageclient` 版本与 `@monaco-editor/react` 版本兼容性
- [x] B1.3 配置 Vite 处理 `vscode-languageserver-protocol` 的 Node.js polyfill（如需要）

### B2. 后端 LSP Proxy 基础设施
- [x] B2.1 创建 `backend/internal/lsp/` 目录结构：`proxy.go`、`manager.go`、`transport.go`
- [x] B2.2 实现 `LanguageServerManager`：管理 LS 进程生命周期（启动、健康检查、重启、停止）
- [x] B2.3 实现 stdio transport：通过 `exec.Command` 启动 LS 进程，stdin/stdout 作为 JSON-RPC 通道
- [x] B2.4 实现 WebSocket 端点 `/lsp/:language`：升级 HTTP 连接为 WebSocket，双向转发 JSON-RPC 消息
- [x] B2.5 实现 LSP 消息拦截器：在 Proxy 层拦截特定 LSP 请求（如 `textDocument/publishDiagnostics`），添加自定义处理
- [x] B2.6 在 `cmd/server/main.go` 中注册 LSP WebSocket 路由

### B3. 前端 LSP Client
- [x] B3.1 创建 `frontend/src/components/editor/lsp/` 目录：`LSPClient.ts`、`LSPConnection.ts`
- [x] B3.2 实现 `LSPConnection`：WebSocket 连接管理（连接、重连、断开、心跳检测）
- [x] B3.3 实现 `LSPClient`：封装 `monaco-languageclient`，将 Monaco Editor 事件映射为 LSP 请求
- [x] B3.4 创建 `LSPProvider.tsx` 组件：管理 LSP Client 生命周期，随 Monaco Editor 初始化/销毁
- [x] B3.5 将 LSPProvider 集成到 ModuleFullscreenView，仅在需要时激活

### B4. Virtual FileSystem Provider
- [x] B4.1 实现 VFS 层：当 Monaco 打开一个模块文件时，通过 `textDocument/didOpen` 将代码内容推送给 LS
- [x] B4.2 实现 `textDocument/didChange`：代码编辑时增量推送变更（而非全量替换）
- [x] B4.3 实现 `textDocument/didClose`：Tab 关闭时通知 LS 释放资源
- [x] B4.4 定义虚拟 URI scheme：`aicreator://module/{moduleId}/{filename}`，让 LS 能识别文档
- [x] B4.5 为 LS 提供工作区配置（`workspace/didChangeConfiguration`）：Go 的 `GOPATH`、TypeScript 的 `compilerOptions`、Python 的 `pythonPath`

### B5. Go 语言支持（gopls）
- [x] B5.1 后端实现 gopls 进程管理：`gopls` 安装检测、版本验证、进程启动
- [x] B5.2 配置 gopls 初始化参数：`rootURI`（指向 `.aicreator-workspace/`）、`capabilities`
- [x] B5.3 为 Go 模块生成临时 `go.mod` 文件到工作区目录（让 gopls 能解析依赖）
- [ ] B5.4 验证 Go 语言 LSP 功能：自动补全、诊断、悬停、跳转定义、重命名

### B6. TypeScript 语言支持（typescript-language-server）
- [x] B6.1 后端实现 typescript-language-server 进程管理
- [x] B6.2 配置 TS LS 初始化参数：`compilerOptions`（target: ES2022, module: ESNext 等）
- [x] B6.3 为 TypeScript 模块生成临时 `tsconfig.json` 到工作区目录
- [ ] B6.4 验证 TypeScript LSP 功能：自动补全、类型诊断、悬停、跳转定义、重命名

### B7. Python 语言支持（pylsp）
- [x] B7.1 后端实现 pylsp 进程管理
- [x] B7.2 配置 pylsp 初始化参数：Python 路径、插件配置
- [ ] B7.3 验证 Python LSP 功能：自动补全、诊断、悬停、跳转定义

### B8. AI 生成 → LSP 同步
- [x] B8.1 AI 代码生成完成后（SSE 流结束），自动触发 `textDocument/didChange` 将新代码推送给 LS
- [x] B8.2 LS 返回的 `textDocument/publishDiagnostics` 结果显示在 Monaco 编辑器中（红色/黄色波浪线）
- [x] B8.3 在 InspectorPanel 的 ContextTab 中显示 LSP 诊断结果摘要（错误数、警告数）

### B9. Phase B 验证
- [ ] B9.1 验证 Go 语言 LSP 在 Mac 上正常工作（gopls 启动、补全、诊断、悬停）
- [ ] B9.2 验证 TypeScript LSP 在 Mac 上正常工作（tsserver 启动、类型检查、补全）
- [ ] B9.3 验证 Python LSP 在 Mac 上正常工作（pylsp 启动、补全、诊断）
- [ ] B9.4 验证 AI 生成代码后 LSP 诊断自动更新
- [ ] B9.5 验证 WebSocket 断连后自动重连、LS 进程自动恢复
- [ ] B9.6 验证多 Tab 编辑时每个 Tab 的 LSP 功能独立正确
- [x] B9.7 验证 `npm run build` 无 TypeScript 错误，后端 `go build` 无错误
- [x] B9.8 验证 Vite 开发模式下 WebSocket 代理正确配置

---

## Phase D: DAP 调试能力（第 7-11 周）

### D1. DAP 协议基础设施
- [x] D1.1 安装前端依赖：`@vscode/debugprotocol`（DAP 类型定义）— 使用内联类型定义替代
- [x] D1.2 创建 `backend/internal/dap/` 目录结构：`proxy.go`、`session.go`、`mapper.go`
- [x] D1.3 定义 DAP 消息类型（Go 后端）：基于 DAP Specification 实现 JSON-RPC 消息编解码

### D2. 后端 DAP Proxy
- [x] D2.1 实现 `DebugSessionManager`：管理调试会话（创建、列表、销毁），每个模块一个会话
- [x] D2.2 实现 WebSocket 端点 `/dap/session`：前端通过 WebSocket 发送 DAP 请求
- [x] D2.3 实现 Debug Adapter 进程管理：按语言选择对应的 DA（delve/node/debugpy），启动并连接
- [x] D2.4 实现 DAP 消息转发：WebSocket ↔ stdio/socket 双向转发 DAP JSON-RPC 消息
- [x] D2.5 在 `cmd/server/main.go` 中注册 DAP WebSocket 路由

### D3. 断点行号映射器
- [x] D3.1 分析现有 harness 模板（`backend/internal/runtime/` 中的 Go/TS/Python 模板），记录每种模板的头部行数
- [x] D3.2 实现 `LineMapper`：给定用户代码行号，计算 harness 包裹后的实际行号（`actualLine = userLine + headerLines`）
- [x] D3.3 实现反向映射：DA 报告的栈帧行号映射回用户代码行号（`userLine = actualLine - headerLines`）
- [x] D3.4 在 DAP Proxy 中拦截 `setBreakpoints` 请求，应用正向映射后再转发给 DA
- [x] D3.5 在 DAP Proxy 中拦截 `stackTrace` 响应，应用反向映射后再返回给前端

### D4. 可调试运行时模式
- [x] D4.1 扩展 `backend/internal/runtime/runner.go`：新增 `DebugRun()` 方法，启动模块时附加调试器而非直接 exec
- [x] D4.2 Go 调试模式：使用 `dlv dap --listen=:<port>` 启动，连接 delve DAP server
- [x] D4.3 TypeScript 调试模式：使用 `node --inspect=0.0.0.0:<port>` 启动，通过 Chrome DevTools Protocol 适配
- [x] D4.4 Python 调试模式：使用 `python3 -m debugpy --listen 0.0.0.0:<port>` 启动
- [x] D4.5 确保调试端口动态分配，避免冲突

### D5. 前端 Debug Panel UI
- [x] D5.1 创建 `frontend/src/components/debug/` 目录结构
- [x] D5.2 创建 `debug-store.ts`（Zustand Store）：管理调试状态（断点列表、变量、调用栈、执行状态、当前会话）
- [x] D5.3 实现 `DebugPanel.tsx`：主容器组件，包含子面板的 Tab 切换
- [x] D5.4 实现 `BreakpointPanel.tsx`：断点列表（文件名:行号、条件、启用/禁用切换、删除断点）
- [x] D5.5 实现 `VariablesPanel.tsx`：变量树视图（按 Scope 分组：Local、Global、Closure），支持展开嵌套对象
- [x] D5.6 实现 `CallStackPanel.tsx`：调用栈列表（函数名、文件、行号），点击跳转到对应代码行
- [x] D5.7 实现 `WatchPanel.tsx`：Watch 表达式输入和求值结果显示
- [x] D5.8 实现执行控制工具栏：Continue、Step Over、Step Into、Step Out、Stop、Restart 按钮
- [x] D5.9 将 DebugPanel 集成到 ModuleFullscreenView 布局中（替换或扩展 Inspector Panel）

### D6. Monaco 断点装饰
- [x] D6.1 实现 gutter 断点标记：在 Monaco Editor 行号左侧显示红色圆点（点击设置/取消断点）
- [x] D6.2 实现当前执行行高亮：调试暂停时高亮当前执行行（黄色背景）
- [x] D6.3 实现断点条件编辑：右键断点 → 编辑条件（条件断点、命中计数、日志点）
- [x] D6.4 断点变更同步到 debug-store 和后端 DAP Proxy

### D7. Pipeline 调试模式
- [x] D7.1 在 Pipeline 执行器中增加调试模式选项（`debug: true`）
- [x] D7.2 Pipeline 调试模式下，按拓扑排序逐模块执行，每个模块执行前暂停等待用户确认
- [x] D7.3 模块执行完成后显示执行结果和变量快照，用户可选择继续或中止
- [x] D7.4 在 NodeEditor 的 Pipeline 控制面板中添加"Debug Pipeline"按钮

### D8. Phase D 验证
- [ ] D8.1 验证 Go 模块断点调试在 Mac 上正常工作（delve 启动、断点命中、变量查看、单步执行）
- [ ] D8.2 验证 TypeScript 模块断点调试在 Mac 上正常工作
- [ ] D8.3 验证 Python 模块断点调试在 Mac 上正常工作
- [x] D8.4 验证断点行号映射正确（用户设置的行号与实际执行行号一致）
- [x] D8.5 验证 Debug Panel 所有子面板功能（变量展开、调用栈跳转、Watch 表达式）
- [x] D8.6 验证 Pipeline 调试模式逐模块执行正常
- [x] D8.7 验证调试会话清理（停止后端口释放、进程退出、状态重置）
- [x] D8.8 验证 `npm run build` 无 TypeScript 错误，后端 `go build` 无错误

---

## 跨阶段任务

### X1. Mac 环境准备
- [x] X1.1 编写 Mac 环境初始化脚本：检测并安装 gopls、typescript-language-server、pylsp、delve、debugpy
- [x] X1.2 编写环境检测文档：各工具的安装命令和版本要求

### X2. 集成测试
- [x] X2.1 编写 LSP Proxy 集成测试：模拟 LS 进程，验证消息转发正确性
- [x] X2.2 编写 DAP Proxy 集成测试：模拟 DA 进程，验证断点映射和消息转发
- [x] X2.3 编写 VFS 单元测试：验证代码推送和变更增量更新

### X3. 文档
- [x] X3.1 更新 README.md 添加 VSCode 融合架构说明
- [x] X3.2 编写开发指南：LSP/DAP 调试、新增语言支持步骤

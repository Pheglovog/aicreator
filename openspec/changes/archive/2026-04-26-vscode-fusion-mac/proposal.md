## Why

AICreator 当前的 Monaco Editor 仅用于基础语法高亮和文本编辑，缺失 IDE 级核心能力（智能补全、类型诊断、断点调试）。研究文档（`docs/`）已确认通过 VSCode 生态的独立 npm 包（Monaco + LSP + DAP），可以渐进式地将 AICreator 从"可视化编排 + 基础编辑器"升级为"AI-Native 专业 IDE"，无需克隆或修改 VSCode 源码。

目标平台：macOS（Mac-first，后续扩展 Windows/Linux）。

## What Changes

### 阶段一：Monaco Editor 深度增强（1-2 周）
- **Monaco 高级 API 启用**: Minimap、自定义 Dark-Orange 主题、Diff Editor（AI 生成前后对比）、代码片段（Go/TS/Python）、Search/Replace
- **多文件 Tab 编辑器**: 在 ModuleFullscreenView 中支持多模块文件同时打开，Tab 切换

### 阶段二：LSP 语言服务集成（2-4 周）
- **后端 LSP Proxy 服务**: Go 后端新增 LSP 进程管理模块，统一管理语言服务器（gopls、typescript-language-server、pylsp）的启动/重启/停止生命周期
- **前端 LSP Client**: 通过 `monaco-languageclient` 桥接 Monaco Editor 与后端 LSP Proxy（WebSocket 通信）
- **Virtual FileSystem**: 将 SQLite 中的模块代码通过 `textDocument/didOpen`/`didChange` 推送给语言服务器，无需磁盘文件
- **三语言支持**: Go（gopls）→ TypeScript（typescript-language-server）→ Python（pylsp）
- **AI 生成同步**: AI 生成的代码变更自动触发 LSP 重新诊断

### 阶段三：DAP 调试能力（3-5 周）
- **后端 DAP Proxy**: 管理各语言 Debug Adapter（delve、node --inspect、debugpy），转发 DAP 消息
- **断点行号映射**: 解决 harness 模板包裹后的行号偏移问题
- **前端 Debug Panel**: 断点列表、变量监视、调用栈、Watch 表达式、执行控制（Continue/StepOver/StepIn/Stop）
- **Monaco 断点装饰**: gutter 区域显示断点标记，点击设置/取消断点
- **Pipeline 调试模式**: 管道执行时支持逐模块调试

## Capabilities

### New Capabilities
- `monaco-enhancement`: Monaco Editor 高级功能启用（主题、Diff、Minimap、Snippets、Search、多 Tab）
- `lsp-integration`: LSP 语言服务集成（IntelliSense、诊断、跳转定义、重命名、悬停、签名帮助）
- `backend-lsp-proxy`: 后端 LSP 进程代理服务（生命周期管理、WebSocket 桥接）
- `virtual-filesystem`: 虚拟文件系统（SQLite → LSP 的代码推送适配）
- `dap-debugging`: DAP 调试能力集成（断点、变量、调用栈、执行控制）
- `debug-panel-ui`: 调试面板 UI 组件

### Modified Capabilities
- `module-fullscreen`: ModuleFullscreenView 扩展，集成多 Tab 编辑、LSP 诊断装饰、断点标记
- `module-runtime`: 运行时扩展支持可调试模式（delve/node --inspect/debugpy）

## Impact

- **前端新增依赖**: `monaco-languageclient`、`vscode-languageserver-protocol`、`@vscode/debugprotocol`
- **后端新增模块**: `internal/lsp/`（LSP Proxy）、`internal/dap/`（DAP Proxy）
- **前端修改**: `ModuleFullscreenView.tsx`（主要改动点）、新增 `components/debug/` 目录
- **后端修改**: `cmd/server/main.go`（新路由）、`internal/runtime/`（可调试模式）
- **API 新增**: WebSocket 端点 `/lsp/:language`、`/dap/session`
- **Mac 系统依赖**: gopls、typescript-language-server、pylsp（Delve 已包含在 gopls）、debugpy
- ** Stores**: 可能需要新增 `debug-store.ts` 管理调试状态

# LSP 语言服务集成

## 概述

通过 `monaco-languageclient` 桥接 Monaco Editor 与 LSP 语言服务器，获得 VSCode 级别的智能编程体验。LSP 进程由 Go 后端统一管理，前端通过 WebSocket 通信。

## 功能规格

### LSP 能力矩阵

| LSP 能力 | Go (gopls) | TypeScript (tsserver) | Python (pylsp) | 优先级 |
|----------|------------|----------------------|----------------|--------|
| 自动补全 (completion) | ✅ | ✅ | ✅ | P0 |
| 诊断 (diagnostics) | ✅ | ✅ | ✅ | P0 |
| 悬停 (hover) | ✅ | ✅ | ✅ | P0 |
| 签名帮助 (signatureHelp) | ✅ | ✅ | ✅ | P1 |
| 跳转定义 (definition) | ✅ | ✅ | ✅ | P1 |
| 查找引用 (references) | ✅ | ✅ | ⚠️ | P2 |
| 重命名 (rename) | ✅ | ✅ | ⚠️ | P2 |
| 代码操作 (codeAction) | ✅ | ✅ | ⚠️ | P3 |
| 文档格式化 (formatting) | ✅ | ✅ | ✅ | P3 |

### 前端 LSP Client

- 使用 `monaco-languageclient` 将 Monaco Editor 事件映射为 LSP 请求
- WebSocket 连接管理：自动重连（指数退避，最多 5 次）、心跳检测（30s 间隔）
- 连接状态指示器：编辑器右下角显示 LSP 状态（Connected/Indexing/Error）
- LSP 初始化延迟提示：首次打开模块时显示"Loading language server..."进度

### AI 生成与 LSP 协同

- AI 代码生成过程中暂停 LSP 诊断推送（避免大量临时错误干扰）
- 生成完成后触发完整 `textDocument/didChange`
- LSP 诊断结果在 ContextTab 中显示摘要：错误数（红色）、警告数（黄色）
- 用户可选择查看详细诊断列表，点击跳转到对应代码行

## 通信协议

### WebSocket 端点

```
ws://localhost:8080/api/v1/lsp/:language

language: go | typescript | python
```

### 消息格式

标准 JSON-RPC 2.0，与 LSP Specification 一致。后端 Proxy 透明转发，仅拦截以下消息：

| 方向 | 消息 | 处理 |
|------|------|------|
| Client → Server | `initialize` | 注入 workspace 配置 |
| Client → Server | `textDocument/didOpen` | 从 SQLite 加载代码（如未推送） |
| Server → Client | `textDocument/publishDiagnostics` | 转发到前端 |
| Client → Server | `textDocument/didChange` | 更新 SQLite 中的代码缓存 |

### 连接生命周期

1. 前端打开模块 → 建立 WebSocket 连接（按语言复用连接）
2. 发送 `initialize` → 等待 LS 就绪
3. 发送 `textDocument/didOpen` → 推送模块代码
4. 编辑时发送 `textDocument/didChange`（增量）
5. 关闭模块时发送 `textDocument/didClose`
6. 页面离开时断开 WebSocket → 后端保持 LS 进程（热启动）

## 涉及文件

| 文件 | 变更 |
|------|------|
| `frontend/src/components/editor/lsp/LSPConnection.ts` | 新建 |
| `frontend/src/components/editor/lsp/LSPClient.ts` | 新建 |
| `frontend/src/components/editor/lsp/LSPProvider.tsx` | 新建 |
| `frontend/src/components/editor/ModuleFullscreenView.tsx` | 修改（集成 LSP） |
| `backend/internal/lsp/proxy.go` | 新建 |
| `backend/internal/lsp/manager.go` | 新建 |
| `backend/internal/lsp/transport.go` | 新建 |
| `backend/cmd/server/main.go` | 修改（注册路由） |

## 验收标准

- [ ] Go 模块编辑时出现 gopls 提供的自动补全和类型诊断
- [ ] TypeScript 模块编辑时出现 tsserver 提供的类型检查和补全
- [ ] Python 模块编辑时出现 pylsp 提供的补全和诊断
- [ ] 悬停显示类型签名和文档字符串
- [ ] AI 生成代码后诊断自动更新
- [ ] WebSocket 断连后 5 秒内自动重连
- [ ] LSP 状态指示器正确显示连接状态
- [ ] LS 进程异常退出后后端自动重启

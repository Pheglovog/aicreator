# 虚拟文件系统

## 概述

LSP 语言服务器需要访问文件系统来提供智能功能。由于 AICreator 的模块代码存储在 SQLite 数据库中（而非磁盘文件），需要实现虚拟文件系统层，将数据库中的代码通过 LSP 协议推送给语言服务器。

## 设计

### URI Scheme

定义 AICreator 专用 URI scheme：

```
aicreator://module/{moduleId}/{filename}

示例：
aicreator://module/abc123/main.go
aicreator://module/def456/index.ts
aicreator://module/ghi789/process.py
```

文件名根据模块语言自动生成：
- Go: `{moduleName}.go`（小写）
- TypeScript: `{moduleName}.ts`
- Python: `{moduleName}.py`

### 文档同步流程

```
1. 用户打开模块 Tab
   → LSP Client 发送 textDocument/didOpen
   → LSP Proxy 收到后从 SQLite 加载代码内容
   → 推送给 LS

2. 用户编辑代码
   → Monaco onChange → LSP Client 发送 textDocument/didChange（增量）
   → LSP Proxy 转发给 LS
   → LS 返回 textDocument/publishDiagnostics

3. AI 生成代码完成
   → 后端更新 SQLite
   → LSP Proxy 发送 textDocument/didChange（全量替换）
   → LS 重新分析

4. 用户关闭模块 Tab
   → LSP Client 发送 textDocument/didClose
   → LS 释放文档资源
```

### 增量变更格式

使用 LSP 标准 `TextDocumentContentChangeEvent`：

```json
{
  "range": {
    "start": { "line": 5, "character": 0 },
    "end": { "line": 5, "character": 20 }
  },
  "text": "new content"
}
```

### 工作区配置

为了让 LS 能正确分析代码，需要提供工作区级别的配置：

**Go (gopls)**:
- 生成临时 `go.mod` 文件到 `.aicreator-workspace/` 目录
- `rootURI` 指向工作区目录
- 提供 `buildFlags`、`env` 配置

**TypeScript (tsserver)**:
- 生成临时 `tsconfig.json` 到工作区目录
- 配置 `compilerOptions.target: "ES2022"`, `module: "ESNext"`
- 提供 `typeAcquisition.enabled: true`

**Python (pylsp)**:
- 配置 `pythonPath`
- 提供 `plugins.jedi.enabled: true`
- 设置 `configurationSources: ["pycodestyle"]`

### 辅助文件缓存

部分 LS 需要访问依赖文件（如 `go.sum`、`package.json`）：
- 首次打开项目时，将 `constitution` 中的技术栈配置生成为对应的配置文件
- 配置文件缓存到 `.aicreator-workspace/` 目录
- 模块代码变更时不影响配置文件

## 涉及文件

| 文件 | 说明 |
|------|------|
| `backend/internal/lsp/vfs.go` | VFS 层实现（代码推送、URI 映射） |
| `backend/internal/lsp/workspace.go` | 工作区配置生成 |
| `frontend/src/components/editor/lsp/LSPClient.ts` | VFS 前端触发（didOpen/didChange/didClose） |

## 验收标准

- [ ] 打开模块 Tab 时 LS 收到正确的 `textDocument/didOpen`（含完整代码）
- [ ] 编辑代码时 LS 收到增量变更（而非全量替换）
- [ ] AI 生成后 LS 收到更新并重新诊断
- [ ] 关闭 Tab 时 LS 收到 `textDocument/didClose`
- [ ] Go 模块打开时 gopls 收到有效的 `go.mod` 配置
- [ ] TypeScript 模块打开时 tsserver 收到有效的 `tsconfig.json`
- [ ] 多模块同时打开时各模块文档独立管理

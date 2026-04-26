# 后端 LSP Proxy 服务

## 概述

Go 后端新增 LSP Proxy 模块，统一管理语言服务器进程的生命周期，通过 WebSocket 桥接前端 Monaco Editor 与本地 LS 进程。

## 架构

```
Frontend (WebSocket) ←→ LSP Proxy (Go) ←→ stdio ←→ Language Server (Process)
```

## 接口规格

### WebSocket 端点

```
GET /api/v1/lsp/:language → Upgrade to WebSocket

language: "go" | "typescript" | "python"
```

### REST 管理端点

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/v1/lsp/status` | GET | 返回所有 LS 进程状态 |
| `/api/v1/lsp/:language/restart` | POST | 重启指定语言的 LS |
| `/api/v1/lsp/:language/stop` | POST | 停止指定语言的 LS |

### LS 进程管理

```go
type LanguageServerManager struct {
    processes map[string]*LSProcess  // key: language
    mu        sync.RWMutex
}

type LSProcess struct {
    Language    string
    Cmd         *exec.Cmd
    Stdin       io.WriteCloser
    Stdout      io.ReadCloser
    Status      LSStatus     // Starting | Running | Stopped | Error
    Connections int           // 活跃 WebSocket 连接数
    LastActive  time.Time
    Restarts    int
}
```

### 进程启动配置

| 语言 | 命令 | 参数 | 环境变量 |
|------|------|------|----------|
| Go | `gopls` | `serve` | `GOFLAGS`, `GOPATH` |
| TypeScript | `typescript-language-server` | `--stdio` | `NODE_PATH` |
| Python | `pylsp` | | `PYTHONPATH`, `VIRTUAL_ENV` |

### 健康检查

- 每 30 秒发送 `window/logMessage` ping
- 连续 3 次无响应视为进程死亡，自动重启
- 重启间隔：1s → 2s → 4s → 8s → 16s（指数退避，上限 5 次/10分钟）

### 资源回收

- 无活跃 WebSocket 连接超过 5 分钟 → 发送 `shutdown` → `exit` 优雅关闭
- 进程占用内存超过 500MB → 发出告警，考虑重启
- 服务关闭时（SIGTERM）→ 优雅关闭所有 LS 进程

## 涉及文件

| 文件 | 说明 |
|------|------|
| `backend/internal/lsp/manager.go` | LS 进程生命周期管理 |
| `backend/internal/lsp/proxy.go` | WebSocket ↔ stdio 消息转发 |
| `backend/internal/lsp/transport.go` | stdio JSON-RPC 编解码 |
| `backend/internal/lsp/config.go` | 各语言 LS 配置 |
| `backend/cmd/server/main.go` | 路由注册 |

## 验收标准

- [ ] gopls/tsserver/pylsp 可通过管理端点启动/停止/重启
- [ ] WebSocket 连接建立后 LS 进程自动启动
- [ ] LS 进程崩溃后 10 秒内自动恢复
- [ ] 无活跃连接 5 分钟后 LS 进程自动关闭
- [ ] `/api/v1/lsp/status` 正确返回各 LS 状态
- [ ] 多个 WebSocket 连接可复用同一 LS 进程
- [ ] 服务关闭时所有 LS 进程优雅退出

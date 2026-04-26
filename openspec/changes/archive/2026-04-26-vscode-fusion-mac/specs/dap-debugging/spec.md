# DAP 调试能力集成

## 概述

引入 Debug Adapter Protocol (DAP)，让用户可以在 AICreator 内部对 AI 生成的模块代码进行断点调试。DAP Proxy 运行在 Go 后端，管理各语言的 Debug Adapter 进程。

## 架构

```
Frontend (WebSocket/DAP) ←→ DAP Proxy (Go) ←→ stdio/socket ←→ Debug Adapter (Process)
                                                                       ↕
                                                                  被调试程序 (harness + 模块代码)
```

## 接口规格

### WebSocket 端点

```
GET /api/v1/dap/session → Upgrade to WebSocket
```

标准 DAP JSON-RPC over WebSocket。

### REST 管理端点

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/v1/dap/sessions` | GET | 列出所有活跃调试会话 |
| `/api/v1/dap/sessions/:id` | DELETE | 终止调试会话 |

### 断点行号映射

模块代码被 harness 模板包裹后执行。映射规则：

```
实际行号 = 用户代码行号 + harness 头部行数
```

每种语言的 harness 模板头部行数不同，需在模板中标记：

```go
// --- HARNESS_HEADER_END ---  ← 此行之后的行号与用户代码 1:1 对应
```

DAP Proxy 在转发 `setBreakpoints` 请求时：
1. 读取 harness 模板，计算 `headerLines`
2. 将用户设置的每个断点行号加上 `headerLines`
3. 转发映射后的请求给 Debug Adapter

DAP Proxy 在返回 `stackTrace` 响应时：
1. 将每个栈帧的行号减去 `headerLines`
2. 过滤掉 harness 自身的栈帧（文件路径匹配）
3. 返回映射后的响应给前端

### 各语言 Debug Adapter

| 语言 | Debug Adapter | 启动方式 | Mac 备注 |
|------|---------------|----------|----------|
| Go | Delve (dlv) | `dlv dap --listen=:<port> --accept-multiclient` | Go 1.21+ 内置 DAP 支持，无需 sudo |
| TypeScript | Node.js Inspector | `node --inspect=0.0.0.0:<port> harness.ts` | 使用 `inspector` 模块适配为 DAP |
| Python | debugpy | `python3 -m debugpy --listen 0.0.0.0:<port> --wait-for-client harness.py` | 需要 `pip install debugpy` |

### 可调试运行时模式

扩展现有 `runtime/` 模块，新增 `DebugRun()` 方法：

```go
type DebugConfig struct {
    ModuleID    string
    Language    string
    Breakpoints []Breakpoint  // 用户设置的断点
    StopOnEntry bool          // 是否在入口处暂停
    Input       json.RawMessage // 模块输入
}

type DebugRunResult struct {
    SessionID   string
    Status      string  // "running" | "stopped" | "completed" | "error"
    Output      json.RawMessage
}
```

## 涉及文件

| 文件 | 说明 |
|------|------|
| `backend/internal/dap/proxy.go` | DAP Proxy 核心 |
| `backend/internal/dap/session.go` | 调试会话管理 |
| `backend/internal/dap/mapper.go` | 断点行号映射 |
| `backend/internal/dap/adapters.go` | 各语言 DA 配置 |
| `backend/internal/runtime/debug_runner.go` | 可调试运行模式 |
| `backend/cmd/server/main.go` | 路由注册 |

## 验收标准

- [ ] Go 模块可通过 Delve 设置断点并命中
- [ ] TypeScript 模块可通过 Node Inspector 设置断点并命中
- [ ] Python 模块可通过 debugpy 设置断点并命中
- [ ] 用户设置的断点行号正确映射到 harness 中的实际行号
- [ ] 调用栈中的行号正确映射回用户代码行号
- [ ] harness 自身栈帧被过滤掉
- [ ] 调试会话结束后端口释放、进程退出
- [ ] 多个模块可同时调试（不同端口）

## ADDED Requirements

### Requirement: Debug session 空闲超时清理
系统 SHALL 定期检查所有活跃的 debug session，终止并清理空闲时间超过 30 分钟的 session。

#### Scenario: session 空闲超过 30 分钟
- **WHEN** 某个 debug session 的 `LastActive` 时间距今超过 30 分钟
- **THEN** 系统 SHALL 停止该 session 的 debug adapter 进程，关闭连接，从 session map 中移除

#### Scenario: session 正在使用
- **WHEN** 某个 debug session 最近有 DAP 消息通信（`LastActive` 在 30 分钟内）
- **THEN** 该 session SHALL 保持活跃，不被清理

### Requirement: Debug session 最大数量限制
系统 SHALL 限制同时存在的活跃 debug session 数量不超过 20 个。当达到上限时，最旧的 session SHALL 被自动清理。

#### Scenario: 创建第 21 个 session
- **WHEN** 已有 20 个活跃 debug session，用户尝试创建新的 session
- **THEN** 系统 SHALL 先清理最早创建的 session，再创建新 session

### Requirement: 周期性健康检查
`DebugSessionManager` SHALL 启动后台 goroutine，每 5 分钟执行一次 session 清理检查。

#### Scenario: 服务启动后健康检查运行
- **WHEN** `DebugSessionManager` 初始化完成
- **THEN** 后台清理 goroutine SHALL 自动启动

#### Scenario: 服务关闭时停止健康检查
- **WHEN** `DebugSessionManager` 的 `Shutdown` 被调用
- **THEN** 后台清理 goroutine SHALL 优雅停止

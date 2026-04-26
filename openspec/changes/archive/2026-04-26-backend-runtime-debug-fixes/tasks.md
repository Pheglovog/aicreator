## 1. Python Harness 修复

- [x] 1.1 修改 `runners.go` 的 `pyTemplate`：将 `process()` 调用改为 `Process()`
- [x] 1.2 修改 `pyTemplate`：在 `try` 块前预初始化 `invoke = None`，在 `except` 块中用 `invoke.get("id", "") if invoke else ""` 安全获取 ID
- [x] 1.3 确认 `generator.go` 中 AI 生成 Python 代码时使用 `Process` 函数名

## 2. DAP 行偏移量修复

- [x] 2.1 修改 `session.go` 的 `getLineOffset`：Go 偏移量从 7 改为 9
- [x] 2.2 修改 `session.go` 的 `getLineOffset`：Python 偏移量从 2 改为 3
- [x] 2.3 在 `getLineOffset` 函数上方添加注释说明各语言偏移量的计算方式

## 3. SSE 解析器修复

- [x] 3.1 修改 `generator.go` 的 `SSEScanner.Scan`：将 `s.data = strings.TrimPrefix(...)` 改为追加模式（先检查 `s.data != ""` 则追加 `\n`，再追加新内容）

## 4. Debug Session 生命周期管理

- [x] 4.1 在 `DebugSessionManager` 中添加 `startCleanupLoop` 方法：每 5 分钟检查一次，清理空闲超 30 分钟的 session
- [x] 4.2 添加 `cleanupStaleSessions` 方法：遍历 sessions map，移除 `time.Since(LastActive) > 30*time.Minute` 的 session
- [x] 4.3 在 `CreateSession` 中添加最大数量检查：超过 20 个时先清理最旧的 session
- [x] 4.4 在 `Shutdown` 方法中停止清理 goroutine（通过 context cancel）
- [x] 4.5 确保所有 DAP 通信方法（`SendDAPRequest`、`proxy`）更新 `LastActive` 时间戳

## 5. 验证

- [x] 5.1 运行 `go build ./...` 确保编译通过
- [x] 5.2 验证 Python harness：发送无效 JSON 输入，确认返回错误结果而非崩溃
- [x] 5.3 验证 Python harness：发送有效 invoke，确认调用 `Process()` 成功
- [x] 5.4 验证行偏移量：在三种语言中设置断点，确认映射到正确行
- [x] 5.5 验证 SSE 解析：发送多行 data 事件，确认正确拼接

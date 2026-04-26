## Why

后端运行时和调试系统存在多个关键缺陷：Python harness 在 JSON 解析失败时会因 `NameError` 崩溃（`invoke` 变量未定义）；三种语言的入口函数命名不一致（Python 用 `process` 而 Go/TS 用 `Process`）；DAP 调试的行偏移量不准确导致断点指向错误行；SSE 解析器只保留最后一行 `data:` 丢失多行事件数据；debug session 无过期机制导致内存泄漏。这些问题直接影响 AI 模块编程能力的正确性和调试体验。

## What Changes

- **修复 Python harness 崩溃**：在 `except` 块中安全处理 `invoke` 未定义的情况
- **统一入口函数命名**：将 Python harness 中的 `process()` 改为 `Process()`，与 Go/TypeScript 保持一致
- **修复 DAP 行偏移量**：Go 偏移量从 7 改为 9，Python 从 2 改为 3
- **修复 SSE 多行 data 解析**：按 SSE 规范用换行符拼接多行 `data:` 内容
- **添加 debug session 过期清理**：定期清理空闲超时的 debug session，防止内存泄漏

## Capabilities

### New Capabilities

- `debug-session-lifecycle`: debug session 的生命周期管理，包括空闲超时和最大数量限制

### Modified Capabilities

- `module-runtime`: 修复 Python harness 崩溃、统一入口函数命名
- `dap-debugging`: 修复行偏移量、添加 session 过期清理
- `ai-generation`: 修复 SSE 多行 data 解析器

## Impact

- **Go 文件**：`internal/runtime/runners.go`（模板修改）、`internal/dap/session.go`（偏移量 + 过期清理）、`internal/ai/generator.go`（SSE 解析）
- **无 API 契约变更**，无前端变更，无数据库变更
- **行为变更**：Python 生成的模块代码入口函数从 `process` 改为 `Process`

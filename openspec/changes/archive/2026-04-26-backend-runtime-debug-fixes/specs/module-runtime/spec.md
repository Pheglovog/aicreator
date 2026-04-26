## MODIFIED Requirements

### Requirement: Python harness 异常处理
Python harness 的 `except` 块 SHALL 安全处理 `invoke` 变量可能未定义的情况，使用条件判断或预初始化避免 `NameError`。

#### Scenario: JSON 解析失败导致 invoke 未定义
- **WHEN** 用户代码执行中 `json.loads(line)` 抛出异常，`invoke` 变量未被赋值
- **THEN** `except` 块 SHALL 正确输出 `{"type": "result", "id": "", "success": false, "errorOutput": "..."}` 而非因 `NameError` 崩溃

#### Scenario: process 函数内部抛出异常
- **WHEN** `Process()` 函数执行时抛出运行时异常
- **THEN** `except` 块 SHALL 正确输出包含 `invoke["id"]` 的错误结果

## ADDED Requirements

### Requirement: 统一入口函数命名为 Process
所有三种语言的 harness 模板 SHALL 使用 `Process` 作为用户代码的入口函数名。Python 模板中的 `process()` SHALL 改为 `Process()`。

#### Scenario: Python 模板调用用户入口函数
- **WHEN** Python harness 接收到合法的 invoke 消息
- **THEN** SHALL 调用 `Process(invoke.get("input", {}))`（PascalCase）

#### Scenario: AI 生成 Python 模块代码
- **WHEN** AI 代码生成器为 Python 语言生成模块代码
- **THEN** 生成的代码 SHALL 定义 `def Process(input):` 函数（PascalCase）

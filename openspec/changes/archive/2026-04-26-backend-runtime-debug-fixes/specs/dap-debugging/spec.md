## MODIFIED Requirements

### Requirement: DAP 行偏移量准确性
`getLineOffset` 函数 SHALL 返回每种语言 harness 模板中 `%s` 占位符之前的准确行数，确保断点和堆栈跟踪的行号映射正确。

#### Scenario: Go 模板行偏移
- **WHEN** 调试 Go 语言模块
- **THEN** `getLineOffset("go")` SHALL 返回 9（package main + blank + import 开括号 + 4 个 import + import 闭括号 + blank = 9 行）

#### Scenario: TypeScript 模板行偏移
- **WHEN** 调试 TypeScript 语言模块
- **THEN** `getLineOffset("typescript")` SHALL 返回 2（import readline + blank = 2 行）

#### Scenario: Python 模板行偏移
- **WHEN** 调试 Python 语言模块
- **THEN** `getLineOffset("python")` SHALL 返回 3（import sys + import json + blank = 3 行）

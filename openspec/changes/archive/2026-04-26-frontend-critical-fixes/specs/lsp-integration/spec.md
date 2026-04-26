## MODIFIED Requirements

### Requirement: StatusBar 诊断汇总显示
StatusBar SHALL 显示当前项目所有模块的诊断汇总信息（错误数、警告数），而非永远显示 "No issues"。系统 SHALL 使用 `getGlobalSummary()` 方法聚合所有模块的诊断数据。

#### Scenario: 多个模块存在诊断信息
- **WHEN** 模块 A 有 2 个错误和 1 个警告，模块 B 有 1 个错误
- **THEN** StatusBar SHALL 显示 "3 Errors, 1 Warning"

#### Scenario: 所有模块无诊断信息
- **WHEN** 所有模块都没有 LSP 诊断信息
- **THEN** StatusBar SHALL 显示 "No issues"

#### Scenario: LSP 服务未连接
- **WHEN** LSP 服务未启动或连接断开
- **THEN** StatusBar SHALL 显示 "LSP 未连接" 或等效提示

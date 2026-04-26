## Context

AICreator 后端使用 Go 实现，模块运行时通过 `BaseRunner` 将用户代码包裹在语言特定的 harness 模板中执行。三种语言（Go、TypeScript、Python）各有独立的模板函数。DAP 调试通过 `DebugSessionManager` 管理会话，使用行偏移量将用户代码行号映射到 harness 包裹后的实际行号。AI 代码生成使用 SSE 流式传输，由 `SSEScanner` 解析。

关键约束：
- harness 模板使用 `fmt.Sprintf` 的 `%s` 占位符插入用户代码
- DAP 行偏移量是硬编码常量，需要精确匹配模板
- Python 运行时是解释执行，`NameError` 会导致进程退出
- SSEScanner 遵循 SSE 规范，多行 `data:` 应用 `\n` 拼接

## Goals / Non-Goals

**Goals:**
- 修复运行时崩溃和逻辑错误，确保模块执行和调试可靠工作
- 统一三种语言的入口函数命名约定
- 防止 debug session 内存泄漏
- 修复 SSE 解析器符合规范

**Non-Goals:**
- 不重构 harness 模板架构
- 不添加新的调试功能
- 不修改前端调试面板
- 不处理 Gemini API key 安全问题（属于独立变更）

## Decisions

### D1: 统一使用 PascalCase `Process` 作为入口函数

**选择**：将 Python harness 中的 `process()` 改为 `Process()`

**理由**：Go 和 TypeScript 模板都使用 `Process()`。Python 虽然惯例用 snake_case，但这是由 AI 生成的入口函数，保持跨语言一致性更重要。AI 生成器 (`generator.go`) 已经默认生成 `Process` 函数签名。

**影响**：已存在的 Python 模块如果使用 `process` 入口需手动更新为 `Process`。

### D2: 行偏移量从模板动态计算而非硬编码

**选择**：添加辅助函数计算模板中 `%s` 之前的行数

**理由**：硬编码偏移量在模板修改后容易忘记更新。通过 `strings.Count(template[:idx], "\n")` 动态计算可避免此问题。但考虑到模板变更频率低，保持硬编码但修正数值更简单。

**最终决定**：直接修正硬编码值为准确数值（Go: 9, Python: 3），并添加注释说明如何验证。

### D3: Debug session 过期使用后台 goroutine

**选择**：参考 `LanguageServerManager.healthCheck` 模式，添加周期性清理 goroutine

**参数**：
- 空闲超时：30 分钟
- 最大 session 数：20
- 检查间隔：5 分钟

**理由**：Debug adapter 进程是外部进程（如 `dlv`），不及时清理会持续占用系统资源。30 分钟空闲超时对调试场景足够宽裕。

## Risks / Trade-offs

- **Python 入口函数重命名** → 现有 Python 模块可能使用 `process` 入口，运行时会报错。缓解：AI 生成器已使用 `Process`，手动编写的 Python 模块需用户自行更新
- **行偏移量修正** → 如果模板被修改，偏移量需要同步更新。缓解：在代码中添加明确的计数注释
- **Session 清理误杀** → 30 分钟超时可能中断长时间调试。缓解：`LastActive` 在每次通信时更新，正常使用不会触发

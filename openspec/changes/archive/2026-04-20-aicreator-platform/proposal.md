## Why

当前AI编程工具（Cursor、GitHub Copilot等）主要辅助编写代码，但编程的本质是**定义数据流**——确定每个模块的输入输出，然后将它们连接起来。现有工具缺少一种以模块为中心、从输入输出定义出发的可视化编程范式。AICreator旨在填补这一空白：用户只需声明模块的输入输出schema，AI负责生成实现代码，用户通过可视化节点图组装应用，并通过测试用例验证每个模块的正确性。

## What Changes

- 新增项目管理系统，每个项目包含Constitution文档（目标、约束、技术要求、架构决策），所有AI生成都引用Constitution
- 新增模块系统：支持Go/TypeScript/Python，每个模块定义inputSchema、outputSchema，AI根据Constitution+用户prompt+上下文生成代码
- 新增可视化节点编辑器：类ComfyUI/蓝图的拖拽连线界面，每个节点动态渲染schema handles
- 新增模块间连接管理：带schema兼容性校验、字段映射、环路检测
- 新增AI代码生成系统：四层Prompt架构（System→Constitution→模块上下文→用户prompt），SSE流式返回
- 新增测试系统：AI生成+手动创建测试用例，多语言原生test runner执行
- 新增模块运行时：JSON-over-stdio协议，支持多语言模块的统一执行和流水线编排
- 新增运行监控：每个模块的执行时间、内存占用，热力图叠加在节点编辑器上

## Capabilities

### New Capabilities
- `project-management`: 项目CRUD、Constitution文档管理（版本化）
- `module-system`: 模块定义、schema管理、代码存储、生成上下文
- `connection-management`: 模块间数据流连接、schema兼容性校验、环路检测
- `ai-generation`: Genkit Go集成、四层Prompt、SSE流式代码/测试生成
- `module-runtime`: 多语言模块执行（JSON-over-stdio）、流水线编排（拓扑排序）
- `testing`: 测试用例管理、多语言test runner、测试结果记录
- `monitoring`: 执行指标采集、热力图、时间序列、瓶颈检测
- `visual-editor`: ReactFlow节点编辑器、自定义ModuleNode、拖拽连线、监控叠加层

### Modified Capabilities

## Impact

- **后端**: 新Go项目（Genkit Go 1.0 + sqlc + SQLite），所有API端点
- **前端**: 新React项目（ReactFlow + Zustand + Monaco Editor）
- **API**: OpenAPI 3.0 spec定义所有端点，通过oapi-codegen和openapi-typescript生成前后端代码
- **依赖**: Genkit Go、sqlc、ReactFlow、Zustand、Monaco Editor、Recharts
- **基础设施**: SQLite（MVP），PostgreSQL（生产）

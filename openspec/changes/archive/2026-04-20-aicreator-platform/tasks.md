## 1. 项目初始化与基础设施

- [x] 1.1 创建Go后端项目结构 (go mod init, 目录: cmd/server, internal/{config,handler,service,ai,runtime,db,model,templates}, api)
- [x] 1.2 编写OpenAPI 3.0 spec (api/openapi.yaml): 所有数据模型(schemas)和API端点(paths)
- [x] 1.3 安装oapi-codegen, 配置生成参数, 生成Go类型和路由骨架
- [x] 1.4 配置sqlc: sqlc.yaml, 编写数据库表定义(migrations), 编写SQL查询(queries/*.sql)
- [x] 1.5 生成sqlc Go代码(models.go, db.go, *.sql.go)
- [x] 1.6 初始化React前端 (Vite + React + TypeScript), 安装依赖: @xyflow/react, zustand, @monaco-editor/react, recharts, ky
- [x] 1.7 配置openapi-typescript, 从openapi.yaml生成前端TS类型
- [x] 1.8 编写Go后端入口 cmd/server/main.go: HTTP服务启动, CORS, 路由注册, DB初始化
- [x] 1.9 编写配置管理 internal/config/config.go: DB路径, AI模型配置, 端口

## 2. 项目管理 + Constitution

- [x] 2.1 实现Project CRUD service (internal/service/project.go): Create, List, Get, Update, Delete
- [x] 2.2 实现Project HTTP handlers (internal/handler/project.go): POST/GET/PATCH/DELETE /api/v1/projects
- [x] 2.3 实现Constitution service: GetByProjectID, Upsert (version自增)
- [x] 2.4 实现Constitution HTTP handlers: GET/PUT /api/v1/projects/:id/constitution
- [x] 2.5 实现级联删除: 删除项目时清理所有modules, connections, tests, metrics
- [x] 2.6 前端: 项目列表页, 创建项目对话框, Constitution编辑器(Markdown编辑)

## 3. 模块系统

- [x] 3.1 实现Module CRUD service: Create, List, Get, Update, Delete
- [x] 3.2 实现Module HTTP handlers: POST/GET/PATCH/DELETE /api/v1/projects/:id/modules
- [x] 3.3 JSON Schema验证: 验证inputSchema/outputSchema结构合法
- [x] 3.4 实现codeVersion自增: 更新implementationCode时自动+1
- [x] 3.5 实现GenerationContext存储和查询
- [x] 3.6 前端: 模块检查器面板骨架, 6个Tab布局

## 4. 连接管理

- [x] 4.1 实现Connection CRUD service: Create, List, Delete
- [x] 4.2 实现Connection HTTP handlers: POST/GET/DELETE /api/v1/projects/:id/connections
- [x] 4.3 实现Schema兼容性校验: 类型匹配(string→string, integer→number), 字段超集检查
- [x] 4.4 实现环路检测: 拒绝创建循环依赖的连接
- [x] 4.5 前端: 连接创建的schema校验集成

## 5. 可视化节点编辑器 (前端核心)

- [x] 5.1 搭建NodeEditor主组件: ReactFlow canvas, ZoomControls, MiniMap, Background
- [x] 5.2 实现自定义ModuleNode组件: 语言badge, 名称, 描述, 动态handles(from schema)
- [x] 5.3 实现handle连接逻辑: 拖拽创建连接, schema校验
- [x] 5.4 实现自定义DataFlowEdge: 显示连接的类型信息
- [x] 5.5 实现editor-store (Zustand): nodes, edges, selectedNodeId, CRUD actions
- [x] 5.6 实现节点拖拽位置更新: 同步positionX/positionY到后端
- [x] 5.7 实现dagre自动布局: Auto Arrange按钮

## 6. AI代码生成 (Genkit Go)

- [x] 6.1 初始化Genkit实例: internal/ai/genkit.go, 配置AI provider (Google AI)
- [x] 6.2 实现PromptBuilder: internal/ai/prompt_builder.go, 四层Prompt组装
- [x] 6.3 实现GenerateCodeFlow: Genkit DefineFlow, 结构化输出(GenerateData[T])
- [x] 6.4 实现GenerateTestsFlow: 根据inputSchema/outputSchema生成测试用例
- [x] 6.5 实现GenerateSchemaFlow: 根据描述建议JSON Schema
- [x] 6.6 实现SSE handler: internal/handler/ai.go, HTTP Flush流式推送
- [x] 6.7 前端: AI生成面板, prompt输入框, SSE流式显示代码

## 7. 模块运行时

- [x] 7.1 定义ModuleRunner接口: internal/runtime/runner.go (Run, RunTests方法)
- [x] 7.2 实现JSON-over-stdio协议: protocol.go, 消息序列化/反序列化
- [x] 7.3 实现Go Runner: harness模板, go run执行, go test -json解析
- [x] 7.4 实现TypeScript Runner: harness模板, npx tsx执行, vitest解析
- [x] 7.5 实现Python Runner: harness模板, python3执行, pytest --json-report解析
- [x] 7.6 实现RunnerFactory: 按语言选择runner
- [x] 7.7 实现沙箱: 超时(context.WithTimeout 30s), 输出大小限制
- [x] 7.8 实现Pipeline执行: 拓扑排序, 顺序执行, 输出传递
- [x] 7.9 实现Runtime HTTP handlers: POST run-module, run-tests, run-pipeline

## 8. 测试系统

- [x] 8.1 实现TestCase CRUD service: Create, List, Get, Delete
- [x] 8.2 实现运行测试逻辑: 执行所有test cases, 对比actual vs expected
- [x] 8.3 实现TestRunResult记录: status, actualOutput, executionTimeMs, memoryUsageKb
- [x] 8.4 实现模块testStatus自动更新: untested→passing/failing/error
- [x] 8.5 前端: 测试Tab - 测试用例列表, 运行按钮, pass/fail指示器, actual vs expected diff

## 9. 运行监控

- [x] 9.1 实现指标采集: 每次模块执行记录executionTimeMs, memoryUsageKb
- [x] 9.2 实现Metrics service: Summary(avg/p95/max), TimeSeries, HeatMap
- [x] 9.3 实现Metrics HTTP handlers: GET summary, history, heatmap
- [x] 9.4 前端: Metrics热力图叠加 - 节点颜色渐变(绿→红)
- [x] 9.5 前端: Metrics Tab - Recharts时间序列图表(执行时间+内存)
- [x] 9.6 前端: 节点badge显示平均执行时间
- [x] 9.7 实现瓶颈检测API

## 10. 模块检查器面板完善

- [x] 10.1 Code Tab: Monaco编辑器集成, 语法高亮(Go/TS/Python), 保存功能
- [x] 10.2 Schema Tab: 可视化字段编辑器(名称/类型/描述/required), 添加/删除字段
- [x] 10.3 IO Tab: 交互式输入表单, 运行模块, 显示输出
- [x] 10.4 Context Tab: 生成上下文只读展示(prompt, 设计决策, 引用模块, constitution版本)
- [x] 10.5 实现inspector-store (Zustand): activeTab, codeState, testResults, generationStream

## 11. 集成测试与部署

- [x] 11.1 端到端测试: 创建项目→定义模块→连线→AI生成→运行测试→查看结果
- [x] 11.2 Go后端单元测试: services, handlers, runtime runners
- [x] 11.3 前端组件测试: ModuleNode, 编辑器交互
- [x] 11.4 配置Vite proxy: 前端开发时代理API请求到Go后端
- [x] 11.5 编写README: 项目介绍, 开发环境设置, 运行方式

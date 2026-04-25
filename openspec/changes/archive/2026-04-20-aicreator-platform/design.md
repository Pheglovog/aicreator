## Context

AICreator是一个全新的AI模块化编程平台。当前没有已有代码，从零开始构建。平台的核心是让用户通过定义模块的输入输出schema来可视化地组装应用，AI负责生成实现代码。

**技术栈已确定**：
- 后端：Go + Genkit Go 1.0 + sqlc + SQLite
- 前端：React + ReactFlow + Zustand + Monaco Editor
- 前后端连接：OpenAPI 3.0 spec，通过oapi-codegen生成Go代码，openapi-typescript生成TS类型

## Goals / Non-Goals

**Goals:**
- 用户能创建项目并编写Constitution文档
- 用户能定义模块（名称、语言、inputSchema、outputSchema）
- 可视化节点编辑器展示模块和数据流连接
- AI根据Constitution+上下文生成代码和测试用例
- 多语言模块执行（Go/TS/Python），通过JSON-over-stdio协议
- 流水线执行（拓扑排序）
- 运行监控（执行时间、内存、热力图）
- SDD开发方式：OpenAPI spec驱动，自动生成前后端类型

**Non-Goals:**
- 用户认证和多租户（MVP阶段不需要）
- 实时协作编辑（后续版本）
- Docker沙箱隔离（MVP用进程级限制）
- 模块市场/共享库（后续版本）
- CI/CD集成（后续版本）

## Decisions

### 1. Go标准库 vs Web框架

**决策**: 使用Go标准库 `net/http` + 手动路由，不引入Gin/Echo等框架。

**理由**: 我们的API端点数量有限（~15个），标准库完全够用。减少依赖，Genkit Go自身也用标准库。MVP阶段无需中间件生态。

**备选方案**: Gin（社区大，但引入不必要的依赖），Echo（类似问题）。

### 2. sqlc vs GORM vs 原生database/sql

**决策**: 使用sqlc，通过SQL文件生成类型安全的Go代码。

**理由**: 编译时类型安全，无反射开销，SQL即文档。完美契合SDD理念——先定义schema（SQL），再生成代码。

**备选方案**: GORM（ORM抽象层太重），原生database/sql（太多手写扫描代码）。

### 3. 模块间通信：JSON-over-stdio vs gRPC vs HTTP

**决策**: JSON-over-stdin/stdout协议。

**理由**: 最简单的跨语言通信方式。每个模块作为子进程，stdin输入JSON，stdout返回JSON。Go的`os/exec`天然支持。类似MCP/LSP协议模式。

**备选方案**: gRPC（需要protobuf和额外编译步骤，过重），HTTP（需要端口管理，每个模块一个端口不实际）。

### 4. 前端状态管理：Zustand vs Redux vs Jotai

**决策**: Zustand。

**理由**: 轻量、无boilerplate、TypeScript友好、适合中等复杂度应用。ReactFlow自身也推荐Zustand。

### 5. AI代码生成架构：四层Prompt

**决策**: System Prompt → Constitution → 模块上下文 → 用户Prompt。

**理由**: 层次化prompt确保AI生成始终符合项目目标（Constitution），同时能感知上下游模块（模块上下文）。Genkit Go的`GenerateData[T]`提供结构化输出保证。

### 6. 前后端类型同步

**决策**: OpenAPI 3.0 spec → oapi-codegen（Go） + openapi-typescript（TS）。

**理由**: 单一数据源（OpenAPI spec），前后端类型始终一致。变更spec后重新生成即可。

### 7. SSE vs WebSocket for 流式AI生成

**决策**: SSE (Server-Sent Events)。

**理由**: AI生成是单向推送（服务器→客户端），不需要双向通信。SSE更简单，HTTP原生支持，Go用`http.Flusher`实现。

**备选方案**: WebSocket（双向能力不需要，增加复杂度）。

## Risks / Trade-offs

- **[AI生成代码不符合schema]** → Genkit `GenerateData[T]` 强制结构化输出；生成后额外验证步骤；失败自动重试一次
- **[模块执行挂起或无限循环]** → `context.WithTimeout` 30秒硬超时；`cmd.Process.Kill()` 终止子进程
- **[大项目超出AI上下文窗口]** → 默认只包含直接上游模块；用户手动选择额外引用；Constitution摘要而非全文
- **[OpenAPI spec维护成本]** → spec作为SDD单一数据源，变更时重新生成代码，成本低
- **[ReactFlow性能瓶颈（200+节点）]** → ReactFlow内置虚拟化；MVP阶段不超过50节点；后续可加subflow分组
- **[多语言模块执行安全]** → MVP用超时+输出大小限制；生产环境切换到Docker沙箱

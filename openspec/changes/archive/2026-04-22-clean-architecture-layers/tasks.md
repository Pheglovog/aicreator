## 1. 数据模型与API基础

- [x] 1.1 更新OpenAPI spec: 新增Layer枚举类型(controller/usecase/domain/infra)，Module schema新增layer字段(默认domain)
- [x] 1.2 更新OpenAPI spec: 新增LayerConstraints schema和端点 GET/PUT /api/v1/projects/:id/layers/:layer/constraints
- [x] 1.3 更新OpenAPI spec: Connection创建端点新增layer依赖方向校验逻辑
- [x] 1.4 重新生成前后端类型: oapi-codegen(Go) + openapi-typescript(TS)
- [x] 1.5 编写layer_constraints表SQL migration: project_id, layer_name, requirements, version, timestamps
- [x] 1.6 编写sqlc查询: GetLayerConstraints, UpsertLayerConstraints, 层级相关的Module查询

- [x] 2.1 实现LayerConstraints service: GetByProjectLayer, Upsert方法，version自增
- [x] 2.2 实现LayerConstraints HTTP handlers: GET/PUT /api/v1/projects/:id/layers/:layer/constraints
- [x] 2.3 实现层级优先级映射: controller(1) > usecase(2) > domain(3) > infra(4)
- [x] 2.4 实现依赖方向校验: 创建连接时检查source.layer优先级 < target.layer优先级，同层拒绝
- [x] 2.5 修改Module CRUD: Create时接受layer字段(默认domain)，Update时校验连接兼容性，List支持layer过滤
- [x] 2.6 实现数据迁移逻辑: 现有无layer的模块默认归入domain层

## 3. 三级上下文系统

- [x] 3.1 定义三级上下文组装接口: ProjectContext、LayerContext、ModuleContext
- [x] 3.2 实现项目级上下文组装: Constitution + 基础设施配置(日志/追踪/监控)
- [x] 3.3 实现层级上下文组装: 获取模块所在层的constraints
- [x] 3.4 实现模块级上下文组装: 项目级 + 层级 + 模块自身(schema/描述)，排除其他模块信息和层数量
- [x] 3.5 修改PromptBuilder: 集成三级上下文模型，替换原有四层Prompt中的模块上下文层

## 4. AI生成集成

- [x] 4.1 修改GenerateCodeFlow: 在Prompt中使用新的三级上下文模型
- [x] 4.2 修改GenerateTestsFlow: Prompt中纳入层级约束
- [x] 4.3 更新GenerationContext持久化: 新增layerName和layerConstraintsVersion字段
- [x] 4.4 验证AI生成结果不包含跨层信息泄露

## 5. 前端主题更新

- [x] 5.1 创建主题配置文件: 定义dark-orange主题色值(#0A0A0A, #141414, #1A1A1A, #C5890F等)
- [x] 5.2 更新App.tsx侧边栏: 应用新配色方案
- [x] 5.3 更新ModuleNode组件样式: 深色卡片(#1A1A1A)，橙色选中态(#C5890F)
- [x] 5.4 更新ModuleInspector面板: 深色背景，橙色活跃标签
- [x] 5.5 更新全局样式(index.css): 覆盖所有组件为新配色
- [x] 5.6 更新所有按钮、输入框、下拉框样式为暗色主题

## 6. 前端泳道布局

- [x] 6.1 实现SwimlaneLayout组件: 四个水平泳道区域(Controller/Usecase/Domain/Infra)
- [x] 6.2 实现泳道标签渲染: 左侧显示层级名称，使用橙色(#C5890F)
- [x] 6.3 实现泳道背景色区分: 每层使用不同透明度的橙色渐变
- [x] 6.4 实现模块自动归位到对应泳道: 根据模块layer字段定位节点
- [x] 6.5 实现泳道折叠/展开功能: 折叠时显示层级名和模块数量
- [x] 6.6 实现跨泳道连接截断显示: 折叠泳道时连接在边界处截断

## 7. 前端层级交互

- [x] 7.1 实现拖拽模块切换泳道: 拖拽节点到不同泳道时更新layer字段
- [x] 7.2 实现拖拽时的依赖方向校验: 检查现有连接是否违反新的层级规则
- [x] 7.3 实现违规连接提示对话框: 列出冲突连接，提供删除或取消选项
- [x] 7.4 实现层约束编辑面板: 从泳道标签或工具栏打开，编辑和保存约束
- [x] 7.5 实现模块创建时层级选择: 新增Module对话框中加入layer下拉选项

## 8. 连接管理更新

- [x] 8.1 前端连接拖拽校验: 拖拽时实时检查层级方向，视觉反馈拒绝
- [x] 8.2 同层连接拒绝UI: 显示错误提示"同层模块间不能直接连接"
- [x] 8.3 反向连接拒绝UI: 显示错误提示并说明正确的依赖方向

## 9. 测试与集成

- [x] 9.1 后端单元测试: LayerConstraints service CRUD
- [x] 9.2 后端单元测试: 依赖方向校验逻辑(正向/反向/同层)
- [x] 9.3 后端单元测试: 三级上下文组装(验证隔离性)
- [x] 9.4 前端组件测试: SwimlaneLayout渲染
- [x] 9.5 前端组件测试: 层级拖拽交互
- [x] 9.6 端到端测试: 创建项目→设置层约束→创建各层模块→验证连接方向→AI生成→验证上下文隔离

## Why

当前AICreator的模块系统是扁平化的——所有模块处于同一层级，用户无法按架构分层组织代码。实际软件工程中，整洁架构（Clean Architecture）将代码分为controller、usecase、domain、infra四层，确保关注点分离、依赖方向单一、每层可独立演化。AICreator需要原生支持这种分层模型，让AI生成代码时也遵循架构约束。

## What Changes

- 新增四层架构模型：Controller层（入站适配器）、Usecase层（应用业务规则）、Domain层（核心业务实体）、Infra层（出站适配器）
- 新增层级规则引擎：每层可独立定义约束要求，该层所有模块必须遵守；上层只能调用下层，禁止反向依赖
- 新增三级上下文系统：项目级（全局基础设施，如日志、链路追踪）、层级（层内模块融合/屏蔽）、模块级（仅项目要求+层级要求+自身功能上下文）
- 修改模块系统：模块归属到具体层级，模块上下文按三级模型组装
- 修改AI生成Prompt：根据模块所在层级和层级约束生成更精准的代码
- 修改前端节点编辑器：按层级分组可视化展示模块，支持层级折叠/展开
- **配色更新**：采用黑色+橙色主题（橙色 #C5890F），替代当前蓝灰色主题

## Capabilities

### New Capabilities
- `architecture-layers`: 四层架构定义、层级约束管理、依赖方向校验
- `context-hierarchy`: 三级上下文系统（项目级/层级/模块级）、上下文组装与隔离
- `layer-visual-grouping`: 前端按层级分组显示模块节点、层级折叠/展开、层级色彩区分

### Modified Capabilities
- `module-system`: 模块新增layer归属字段，模块上下文按三级模型组装
- `ai-generation`: Prompt组装纳入层级约束和三级上下文模型
- `visual-editor`: 节点编辑器支持层级分组展示，配色更新为黑色+橙色主题

## Impact

- **后端**: 新增layer相关数据表和API端点；修改模块CRUD支持layer字段；修改AI Prompt构建逻辑
- **前端**: 节点编辑器重构支持层级分组；全局主题更新为黑色+橙色(#C5890F)；模块创建流程增加层级选择
- **API**: OpenAPI spec新增Layer相关端点，Module schema新增layer字段
- **数据迁移**: 现有模块默认归入Domain层

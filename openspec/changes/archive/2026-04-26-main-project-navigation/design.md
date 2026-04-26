## Context

当前项目创建后，用户进入的是 NodeEditor（四层 ReactFlow 平铺视图），由 LayerPanel 组件堆叠四层画布。之前的 frontend-page-redesign 尝试将其改为卡片式 MainProjectView 但因对齐问题被回退。

现有架构：
- `ProjectShell.tsx` 根据 `viewMode`（overview/layer/module）切换三个视图
- `editor-store.ts` 管理导航状态（viewMode、focusedLayer、focusedModuleId、navigationStack）
- 后端 API 已完备：listModules、getModule、listConnections、updateModule 等
- `ModuleFullscreenView` 和 `LayerDetailView` 已是功能完善的数据驱动组件

目标：用 MainProjectView 替换 NodeEditor 作为 overview 视图，新增 code 视图模式，实现清晰的层级导航。

## Goals / Non-Goals

**Goals:**
- 实现三路导航：MainProjectView → LayerEditor / ModuleEditor / CodeEditor
- MainProjectView 从 editor-store 数据驱动，展示真实模块和层级信息
- 复用现有后端 API 和 editor-store 的导航机制
- 保持 LayerDetailView 和 ModuleFullscreenView 现有功能不变

**Non-Goals:**
- 不重新设计 LayerDetailView 或 ModuleFullscreenView 的内部实现
- 不新增后端 API（尽量复用现有接口）
- 不实现文件树的完整虚拟文件系统（后续迭代）
- 不实现 CodeEditor 的 Monaco 编辑器集成（本迭代仅做基础代码展示）

## Decisions

### 1. 视图路由策略：扩展 editor-store ViewMode

在现有 `ViewMode = 'overview' | 'layer' | 'module'` 基础上新增 `'code'`。

**理由**: 复用现有 navigationStack/exitView 机制，不需要新的路由系统。ProjectShell 根据 viewMode 分发到对应页面组件。

**备选方案**: 使用 react-router 做页面级路由。不采用因为当前导航是单页应用内的状态切换，不需要 URL 路由。

### 2. MainProjectView 数据来源：复用 editor-store nodes/edges

MainProjectView 从 `useEditorStore` 的 nodes 按 layer 分组，生成层级卡片和模块列表。

**理由**: 数据已在 loadProject 时加载，无需额外 API 调用。layer 和 module 信息直接从 ModuleData.layer 字段获取。

### 3. CodeEditor 数据：复用 module.implementationCode

CodeEditor 展示选中模块的 `implementationCode` 字段，通过 `getModule` API 获取最新内容。

**理由**: 现有 ModuleData 已有 `implementationCode` 字段，后端 `getModule` 和 `updateModule` API 已支持。无需新增接口。

### 4. MainProjectView 布局结构

三栏布局：左侧文件树（180px）+ 中间层级卡片区（flex）+ 右侧属性面板（320px）。

**理由**: 与原设计稿一致，保持视觉连贯性。层级卡片从上到下展示四层（controller → usecase → domain → infra），每张卡片展示该层的模块列表。

### 5. 导航入口设计

- **层级卡片点击** → 调用 `enterLayerView(layer)` 进入 LayerDetailView
- **模块标签点击** → 调用 `enterModuleView(moduleId)` 进入 ModuleFullscreenView
- **文件树文件点击** → 设置 `focusedModuleId` 并切换 viewMode 到 `'code'`

## Risks / Trade-offs

- **[代码编辑器功能有限]** → 本迭代仅展示 implementationCode，不做 Monaco 集成。后续通过 virtual-filesystem spec 完善
- **[文件树为简化版]** → 文件树仅展示模块列表，不实现真实文件系统遍历。后续通过 virtual-filesystem spec 完善
- **[层级卡片可能模块过多]** → 卡片内模块列表限制显示数量，超出显示 "+N more"

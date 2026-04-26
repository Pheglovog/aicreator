## ADDED Requirements

### Requirement: Overview 页面集成 ReactFlow 画布
MainProjectView SHALL 嵌入 NodeEditor 组件作为核心画布，展示项目的 4 层架构（Controller、UseCase、Domain、Infra），每层为一个 LayerPanel（可折叠的 ReactFlow 画布），使用 `editor-store` 的真实节点和边数据。

#### Scenario: 加载项目后显示 Overview
- **WHEN** 用户进入 ProjectShell 且 viewMode 为 'overview'
- **THEN** MainProjectView SHALL 渲染 NodeEditor 组件
- **AND** NodeEditor SHALL 显示 4 个 LayerPanel，每个包含对应层的 ReactFlow 画布
- **AND** 画布中的节点数据 SHALL 来自 `editor-store.nodes`
- **AND** 边数据 SHALL 来自 `editor-store.edges`

#### Scenario: 节点选择联动
- **WHEN** 用户在 overview 画布中点击一个模块节点
- **THEN** `editor-store.selectNode()` SHALL 被调用
- **AND** 右侧 Properties 面板 SHALL 显示选中模块的详情（名称、语言、层、Schema 概要）

### Requirement: Explorer 侧栏
MainProjectView 左侧 SHALL 显示 Explorer 侧栏，按层分组列出所有模块文件，支持点击跳转到模块视图。

#### Scenario: Explorer 显示模块列表
- **WHEN** overview 页面渲染
- **THEN** Explorer 侧栏 SHALL 按 4 层分组显示模块列表
- **AND** 每个模块项显示语言色标、模块名称
- **AND** 数据 SHALL 从 `editor-store.nodes` 按 layer 属性分组生成

#### Scenario: Explorer 点击跳转模块
- **WHEN** 用户在 Explorer 中点击 "UserController" 模块
- **THEN** SHALL 调用 `editor-store.enterModuleView(moduleId)`
- **AND** viewMode SHALL 变为 'module'
- **AND** ModuleFullscreenView SHALL 打开该模块

### Requirement: Layer 卡片点击钻取
MainProjectView 的 LayerPanel header 区域点击 SHALL 触发 `editor-store.enterLayerView(layer)`，切换到 LayerDetailView 单层视图。

#### Scenario: 点击 Layer header 进入层视图
- **WHEN** 用户点击 Controller 层的 header 区域
- **THEN** SHALL 调用 `editor-store.enterLayerView('controller')`
- **AND** viewMode SHALL 变为 'layer'
- **AND** LayerDetailView SHALL 显示仅 controller 层的节点和边

### Requirement: Properties 面板
MainProjectView 右侧 SHALL 显示 Properties 面板，展示当前选中节点或层的详情。无选中项时显示空状态提示。

#### Scenario: 选中节点显示详情
- **WHEN** 用户选中一个模块节点
- **THEN** Properties 面板 SHALL 显示模块名称、语言、层、描述、inputSchema/outputSchema 概要
- **AND** 提供 "Edit Module" 按钮跳转到 ModuleFullscreenView

#### Scenario: 无选中项
- **WHEN** 无节点被选中
- **THEN** Properties 面板 SHALL 显示 "选择一个模块或层查看详情" 空状态提示

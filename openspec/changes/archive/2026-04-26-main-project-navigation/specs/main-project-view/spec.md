## ADDED Requirements

### Requirement: 项目总览页面数据驱动渲染
系统 SHALL 在 `overview` 视图模式下渲染 MainProjectView 组件，数据来自 editor-store 的 nodes/edges。页面 SHALL 显示项目名称、四层架构卡片和模块信息。

#### Scenario: 打开项目后展示 MainProjectView
- **WHEN** 用户创建或选择一个项目
- **THEN** 系统 SHALL 加载项目模块和连接数据到 editor-store
- **AND** 渲染 MainProjectView 作为 overview 视图
- **AND** 页面 header 显示当前项目名称

#### Scenario: 层级卡片从后端数据生成
- **WHEN** editor-store 中 nodes 数据加载完成
- **THEN** MainProjectView 按 layer 字段分组生成四张层级卡片
- **AND** 每张卡片标题为层名（Controller / Domain / Usecase / Infra）
- **AND** 每张卡片显示该层的模块数量和模块名称列表

#### Scenario: 空项目展示
- **WHEN** 项目没有任何模块
- **THEN** 四张层级卡片仍正常渲染
- **AND** 每张卡片内显示空状态提示"暂无模块"

### Requirement: MainProjectView 三栏布局
系统 SHALL 使用三栏布局：左侧文件树面板（180px）、中间层级卡片区（flex-1）、右侧属性面板（320px）。

#### Scenario: 三栏正常渲染
- **WHEN** MainProjectView 渲染
- **THEN** 左侧面板宽度为 180px，显示按层级分组的模块文件列表
- **AND** 中间区域自适应宽度，展示四张层级卡片垂直堆叠
- **AND** 右侧面板宽度为 320px，显示选中元素的属性信息

#### Scenario: 右侧属性面板显示选中信息
- **WHEN** 用户点击某张层级卡片
- **THEN** 右侧属性面板显示该层的详细信息（层名、模块数量、描述）
- **WHEN** 用户未选中任何元素
- **THEN** 右侧属性面板显示"选择层级或模块查看详情"提示

### Requirement: 层级卡片点击进入 LayerEditor
系统 SHALL 支持点击层级卡片主体区域进入对应层的 LayerDetailView。

#### Scenario: 点击层级卡片进入层级编辑器
- **WHEN** 用户点击某张层级卡片（如 Controller Layer）
- **THEN** 系统 SHALL 调用 `enterLayerView(layer)` 切换到 layer 视图模式
- **AND** LayerDetailView 渲染该层的 ReactFlow 画布
- **AND** 面包屑导航更新为 "Overview / Controller"

### Requirement: 模块标签点击进入 ModuleEditor
系统 SHALL 支持点击层级卡片内的模块标签进入 ModuleFullscreenView。

#### Scenario: 点击模块进入模块编辑器
- **WHEN** 用户点击层级卡片中的某个模块标签（如 "user_handler.go"）
- **THEN** 系统 SHALL 调用 `enterModuleView(moduleId)` 切换到 module 视图模式
- **AND** ModuleFullscreenView 渲染该模块的代码编辑器和检查器面板
- **AND** 面包屑导航更新为 "Overview / <层名> / <模块名>"

### Requirement: 文件树点击进入 CodeEditor
系统 SHALL 支持点击左侧文件树中的模块文件进入 CodeEditor 视图。

#### Scenario: 点击文件树模块进入代码编辑器
- **WHEN** 用户点击左侧文件树中的某个模块文件
- **THEN** 系统 SHALL 将 viewMode 切换为 `'code'`
- **AND** focusedModuleId 设置为该模块的 ID
- **AND** CodeEditor 组件渲染该模块的代码内容

### Requirement: 返回 MainProjectView
系统 SHALL 支持从任何子视图返回 MainProjectView。

#### Scenario: 从层级/模块/代码视图返回
- **WHEN** 用户在 layer/module/code 视图中点击面包屑的 "Overview" 或返回按钮
- **THEN** 系统 SHALL 调用 `exitView()` 返回 overview 视图模式
- **AND** MainProjectView 重新渲染，保持之前的选中状态

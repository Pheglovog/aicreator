## ADDED Requirements

### Requirement: viewMode 驱动的页面路由
系统 SHALL 通过 `editor-store.viewMode` 驱动项目内的页面切换。当 viewMode 变化时，App.tsx SHALL 自动渲染对应的页面组件。映射关系：overview → NodeEditor、layer → LayerDetailView、module → ModuleFullscreenView。

#### Scenario: viewMode 变化触发页面切换
- **WHEN** `editor-store.viewMode` 从 'overview' 变为 'layer'
- **THEN** App.tsx SHALL 卸载 NodeEditor 组件
- **AND** App.tsx SHALL 挂载 LayerDetailView 组件
- **AND** LayerDetailView SHALL 显示 `editor-store.focusedLayer` 对应的层数据

#### Scenario: viewMode 变为 module
- **WHEN** `editor-store.viewMode` 变为 'module'
- **THEN** App.tsx SHALL 挂载 ModuleFullscreenView
- **AND** ModuleFullscreenView SHALL 加载 `editor-store.focusedModuleId` 对应的模块

### Requirement: Welcome 与 Project 视图切换
系统 SHALL 根据是否存在已选项目来切换 WelcomePage 和 ProjectShell。当无项目选中时显示 WelcomePage，当选中项目后切换到 ProjectShell。

#### Scenario: 首次加载无项目
- **WHEN** 应用启动且 `project-store.currentProject` 为 null
- **THEN** App.tsx SHALL 渲染 WelcomePage
- **AND** ProjectShell SHALL 不被渲染

#### Scenario: 从 Welcome 进入项目
- **WHEN** 用户在 WelcomePage 选择或创建一个项目
- **THEN** `project-store.selectProject()` 和 `editor-store.loadProject()` SHALL 被调用
- **AND** App.tsx SHALL 切换到 ProjectShell 渲染
- **AND** ProjectShell SHALL 以 overview viewMode 开始

#### Scenario: 从 Project 返回 Welcome
- **WHEN** 用户在 ProjectShell 中点击返回/关闭项目
- **THEN** `editor-store.exitView()` SHALL 重置 viewMode 为 'overview'
- **AND** App.tsx SHALL 切换回 WelcomePage 渲染

### Requirement: ProjectShell 布局
系统 SHALL 提供 ProjectShell 组件作为项目内所有页面的统一容器，包含全局 Header、主内容区（viewMode 切换）和全局 StatusBar。

#### Scenario: ProjectShell 渲染结构
- **WHEN** ProjectShell 被挂载
- **THEN** SHALL 渲染顶部 Header（项目名、导航面包屑）
- **AND** 中间主内容区根据 viewMode 渲染对应组件
- **AND** 底部 StatusBar 显示全局状态信息

#### Scenario: Header 面包屑导航
- **WHEN** viewMode 为 'layer'
- **THEN** Header SHALL 显示面包屑 "项目名 > {focusedLayer 层名}"
- **WHEN** viewMode 为 'module'
- **THEN** Header SHALL 显示面包屑 "项目名 > {层名} > {模块名}"

### Requirement: 组件卸载时的资源清理
系统 SHALL 在 viewMode 切换时正确卸载前一个视图的组件，确保 Monaco Editor、LSP WebSocket 连接、DAP 调试会话等资源被正确释放。

#### Scenario: 从 module 视图切换离开
- **WHEN** viewMode 从 'module' 变为 'overview' 或 'layer'
- **THEN** ModuleFullscreenView SHALL 被卸载
- **AND** LSPProvider SHALL 关闭 WebSocket 连接
- **AND** Monaco Editor 实例 SHALL 被销毁
- **AND** DAP 调试会话 SHALL 保持运行（如果正在调试中）或被清理（如果处于 idle 状态）

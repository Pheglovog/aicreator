## Why

之前的 frontend-page-redesign 对齐存在问题，已回退 pages 目录。当前创建项目后进入的是基于 ReactFlow 的 NodeEditor 四层平铺视图，用户需要更清晰的层级导航体验：从 MainProjectView（四层架构总览）出发，点击层级进入 LayerEditor，点击模块进入 ModuleEditor，点击左侧文件进入 CodeEditor。所有页面需要接入现有后端 API 展示真实数据，而非静态 mockup。

## What Changes

- 用 MainProjectView 替换当前 NodeEditor 作为 `overview` 视图模式的主页面，展示四层架构卡片式布局
- MainProjectView 左侧文件树点击 → 进入 CodeEditor（新增 `code` 视图模式），复用现有 module API + virtual-filesystem API
- MainProjectView 中间层级卡片点击（如 Controller 层）→ 进入 LayerDetailView（复用现有 `layer` 视图模式 + ReactFlow 画布）
- MainProjectView/Module 列表中点击模块 → 进入 ModuleFullscreenView（复用现有 `module` 视图模式）
- 重构 ProjectShell 的视图路由逻辑，新增 `code` 视图模式
- 所有页面从 editor-store 的 nodes/edges 数据驱动，不再使用硬编码 mockup 数据
- MainProjectView 右侧属性面板根据选中元素显示对应信息

## Capabilities

### New Capabilities
- `main-project-view`: 项目总览页面，四层架构卡片布局，左侧文件树，右侧属性面板，数据来自后端 API
- `code-editor-view`: 代码编辑器视图，从文件树进入，展示模块的 implementationCode，支持 AI 代码生成

### Modified Capabilities
- `four-layer-layout`: 从 ReactFlow 平铺改为 MainProjectView 卡片式布局，层级卡片可点击进入 LayerEditor
- `layer-drill-down`: 导航入口从 LayerPanel header 改为 MainProjectView 的层级卡片，保持原有 ReactFlow 画布不变
- `module-fullscreen`: 导航入口从双击 NodeEditor 中的节点改为 MainProjectView/层级卡片中的模块标签点击

## Impact

- **前端**: `ProjectShell.tsx`（视图路由）、`editor-store.ts`（新增 code 视图模式）、`MainProjectView.tsx`（重写为数据驱动）、`CodeEditor.tsx`（接入 API）、`LayerEditor.tsx`（可能调整入口）
- **后端**: 尽量复用现有接口（listModules、getModule、listConnections 等），无需新增 API
- **依赖**: 无新依赖，复用现有 ReactFlow、zustand、api client

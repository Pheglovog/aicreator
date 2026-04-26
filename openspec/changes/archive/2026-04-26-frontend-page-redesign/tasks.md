## 1. 设计系统与基础设施

- [x] 1.1 在 `index.css` 的 `@theme` 中添加页面级布局 CSS 变量：`--header-height`(48px)、`--sidebar-width`(200px)、`--inspector-width`(380px)、`--statusbar-height`(24px)
- [x] 1.2 创建 `StatusBar.tsx` 全局样式组件，使用三区域 flex 布局（左/中/右），`bg-surface-sidebar` 背景，等宽字体 11px

## 2. ProjectShell 容器

- [x] 2.1 创建 `ProjectShell` 组件，包含 Header（项目名 + 面包屑导航）、主内容区（viewMode 切换）、底部 StatusBar
- [x] 2.2 Header 面包屑根据 `editor-store.viewMode` 和 `focusedLayer`/`focusedModuleId` 动态生成路径（项目名 > 层名 > 模块名）
- [x] 2.3 主内容区使用 `flex-1 overflow-hidden` 确保子组件（NodeEditor/LayerDetailView/ModuleFullscreenView）正确填充

## 3. App.tsx 路由重构

- [x] 3.1 重构 `App.tsx`，将 `useState<Page>` 替换为 `project-store.currentProject` 驱动的两级路由：无项目 → WelcomePage，有项目 → ProjectShell
- [x] 3.2 ProjectShell 内部根据 `editor-store.viewMode` 切换渲染：overview → NodeEditor、layer → LayerDetailView、module → ModuleFullscreenView
- [x] 3.3 确保删除旧的 5 页面 tab 导航栏和 `useState` 切换逻辑
- [x] 3.4 验证 viewMode 切换时前一个组件正确卸载（Monaco/LSP WebSocket 资源释放）

## 4. WelcomePage 功能集成

- [x] 4.1 重写 `WelcomePage.tsx`，挂载时调用 `project-store.loadProjects()` 加载项目列表
- [x] 4.2 渲染项目列表，每项显示项目名称、语言 Badge（从 defaultLanguage 读取）、相对时间格式的更新时间
- [x] 4.3 实现 "New Project" 按钮：弹出对话框（项目名 + 语言选择），调用 `project-store.createProject()`，成功后自动 selectProject 并导航到 ProjectShell
- [x] 4.4 实现项目列表项点击：调用 `project-store.selectProject()` + `editor-store.loadProject()`，导航到 ProjectShell
- [x] 4.5 实现空项目列表状态和加载中状态

## 5. MainProjectView 功能集成

- [x] 5.1 重写 `MainProjectView.tsx` 为薄包裹器，嵌入 `NodeEditor` 组件作为核心画布区域
- [x] 5.2 左侧 Explorer 侧栏：从 `editor-store.nodes` 按 layer 分组生成模块列表，显示语言色标和模块名
- [x] 5.3 Explorer 模块点击调用 `editor-store.enterModuleView(moduleId)`，viewMode 切换到 module
- [x] 5.4 右侧 Properties 面板：无选中时显示空状态提示，选中节点时显示模块详情（名称、语言、层、Schema 概要）+ "Edit Module" 按钮
- [x] 5.5 LayerPanel header 点击调用 `editor-store.enterLayerView(layer)`，viewMode 切换到 layer

## 6. LayerEditor 功能集成

- [x] 6.1 重写 `LayerEditor.tsx` 为薄包裹器，嵌入 `LayerDetailView` 组件，填充 ProjectShell 主内容区
- [x] 6.2 左侧层列表侧栏高亮 `editor-store.focusedLayer`，点击切换层
- [x] 6.3 确认 back 按钮调用 `editor-store.exitView()` 返回 overview

## 7. ModuleEditor 功能集成

- [x] 7.1 重写 `ModuleEditor.tsx` 为薄包裹器，嵌入 `ModuleFullscreenView` 组件，填充 ProjectShell 主内容区
- [x] 7.2 确认 back 按钮调用 `editor-store.exitView()` 返回上一个视图
- [x] 7.3 确认 Monaco/LSP/DAP 在页面级 mount/unmount 时生命周期正确（WebSocket 连接/断开、Editor 实例创建/销毁）
- [x] 7.4 删除 `CodeEditor.tsx`（其功能完全被 ModuleFullscreenView 覆盖）

## 8. StatusBar 全局化

- [x] 8.1 StatusBar 左侧显示当前项目名（从 `project-store.currentProject.name`）和 viewMode 标签
- [x] 8.2 StatusBar 中间显示 LSP 诊断摘要（错误/警告计数，从 `lsp-diagnostics-store.getSummary()` 读取）
- [x] 8.3 StatusBar 右侧显示调试状态（从 `debug-store.executionState` 读取）和快捷键提示

## 9. 验证

- [x] 9.1 验证 Welcome → Project → Overview → Layer → Module → 返回 的完整导航流
- [x] 9.2 验证所有页面数据来自真实 store（无硬编码数据残留）
- [x] 9.3 验证 ReactFlow 画布在 Tailwind flex 布局容器中正确渲染（尺寸、缩放、拖拽）
- [x] 9.4 验证 Monaco Editor 在页面级视图中正确加载/自适应/卸载
- [x] 9.5 验证 LSP WebSocket 在 module 视图进入时连接、离开时断开
- [x] 9.6 验证 Debug Panel 在页面级视图中功能完整
- [x] 9.7 验证 `npm run build` 无 TypeScript 错误
- [x] 9.8 整体 UI 视觉检查：深色主题一致性、页面过渡无闪烁、布局无溢出

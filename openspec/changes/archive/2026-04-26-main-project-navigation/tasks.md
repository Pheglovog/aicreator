## 1. Store 层扩展

- [x] 1.1 在 editor-store.ts 中扩展 ViewMode 类型，新增 `'code'` 视图模式
- [x] 1.2 在 editor-store.ts 中新增 `enterCodeView(moduleId: string)` action，设置 viewMode='code'、focusedModuleId，并更新 navigationStack
- [x] 1.3 在 editor-store.ts 中更新 `exitView()` 逻辑，确保从 code 视图能正确返回 overview

## 2. MainProjectView 重写

- [x] 2.1 重写 `MainProjectView.tsx`，从 editor-store 读取 nodes 并按 layer 分组生成数据
- [x] 2.2 实现左侧文件树面板，按层级分组展示所有模块文件，点击触发 `enterCodeView(moduleId)`
- [x] 2.3 实现中间层级卡片区，四张卡片垂直堆叠，每张卡片显示层名、描述、模块标签列表
- [x] 2.4 实现层级卡片点击交互，点击卡片主体触发 `enterLayerView(layer)`
- [x] 2.5 实现模块标签点击交互，点击卡片内模块标签触发 `enterModuleView(moduleId)`，阻止事件冒泡到卡片
- [x] 2.6 实现右侧属性面板，根据选中状态显示层级信息或空状态提示
- [x] 2.7 处理空项目状态，四张卡片正常渲染并显示"暂无模块"提示
- [x] 2.8 处理模块超限显示，卡片内模块超过5个时显示 "+N more"

## 3. CodeEditor 视图实现

- [x] 3.1 重写 `CodeEditor.tsx`，从 editor-store 读取 focusedModuleId 对应的 implementationCode
- [x] 3.2 实现左侧文件树面板（复用 MainProjectView 相同的文件树组件）
- [x] 3.3 实现中间代码展示区域，以等宽字体展示 implementationCode 内容
- [x] 3.4 实现多标签页支持，复用 editor-store 的 openTabs/activeTab 机制
- [x] 3.5 实现标签页关闭逻辑，所有标签关闭时返回 MainProjectView
- [x] 3.6 处理 implementationCode 为空的空状态提示

## 4. ProjectShell 视图路由更新

- [x] 4.1 更新 `ProjectShell.tsx`，将 overview 视图从 `NodeEditor` 替换为 `MainProjectView`
- [x] 4.2 在 ProjectShell 中新增 `code` 视图模式的路由分支，渲染 `CodeEditor` 组件
- [x] 4.3 更新面包屑导航逻辑，支持 code 视图模式的路径显示
- [x] 4.4 确保 layer/module 视图的面包屑"Overview"链接正确返回 MainProjectView

## 5. 集成验证

- [x] 5.1 验证从 WelcomePage 创建/选择项目后正确进入 MainProjectView
- [x] 5.2 验证 MainProjectView 数据正确展示（层级卡片、模块列表来自后端 API）
- [x] 5.3 验证点击层级卡片 → LayerDetailView → 返回 MainProjectView 的完整导航流程
- [x] 5.4 验证点击模块标签 → ModuleFullscreenView → 返回 MainProjectView 的完整导航流程
- [x] 5.5 验证点击文件树 → CodeEditor → 返回 MainProjectView 的完整导航流程
- [x] 5.6 验证 CodeEditor 多标签页切换和关闭功能

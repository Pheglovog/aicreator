## Why

前端存在两套并行 UI：`pages/` 中的 5 个静态 mockup 页面（硬编码数据，无 store 绑定）和 `components/editor/` 中已完整实现的 VSCode 融合功能组件（Monaco 多 Tab、LSP、DAP 调试、AI 生成）。两套 UI 未连通——功能组件树未被任何页面路由引用。需要将功能组件树接入页面路由，替换静态 mockup，形成 AI-Native 编排 + IDE 的一体化体验。

## What Changes

- **WelcomePage 替换**: 从静态 mockup 升级为功能组件，集成 `project-store`（项目列表、创建、打开），启动时自动加载项目
- **MainProjectView 替换**: 从硬编码 layer cards 升级为集成 `editor-store` + ReactFlow 画布的项目主视图，展示真实节点/边/层数据，支持节点选择、连线、层钻取
- **CodeEditor/ModuleEditor 合并**: 两个静态 mockup 合并为一个功能组件，直接复用 `ModuleFullscreenView`（已集成 Monaco 多 Tab、LSP 诊断、AI 生成、Diff 查看器、Debug Panel、Inspector 6-Tab）
- **LayerEditor 替换**: 从硬编码模块卡片升级为集成 `LayerDetailView` 的单层 ReactFlow 画布视图，支持节点拖拽、连线验证、模块钻取
- **App.tsx 路由重构**: 从 `useState<Page>` 简单切换升级为与 `editor-store.viewMode` 联动的状态路由，支持 overview → layer → module 三级视图切换
- **StatusBar 全局化**: 在所有页面底部显示，展示当前项目状态、LSP 诊断摘要、调试状态

## Capabilities

### New Capabilities

- `page-routing`: 页面路由状态管理，editor-store viewMode 与页面组件的映射联动，支持 overview/layer/module 三级视图切换和浏览器前进/后退
- `welcome-integration`: WelcomePage 功能集成，项目列表加载/创建/打开的真实数据流
- `project-overview-page`: 项目主视图页面，将 ReactFlow 画布（NodeEditor + LayerPanel）包裹在 Tailwind 设计布局中，集成 Explorer 侧栏 + Properties 面板

### Modified Capabilities

- `module-fullscreen`: 从独立组件升级为页面级视图，需适配页面路由切换时的生命周期管理（打开/关闭/返回），确保 Monaco/LSP/DAP 状态正确清理
- `layer-drill-down`: LayerDetailView 从组件升级为页面级视图，集成页面布局（侧栏 + AI 面板占位）
- `design-system`: 页面级布局 token 补充（页面容器、全局 Header/Footer、侧栏宽度规范）
- `external-editor`: "Open in VSCode" 按钮在页面级视图中的集成位置和行为调整

## Impact

- **前端页面**: `pages/` 目录下 5 个文件全部重写（CodeEditor 和 ModuleEditor 合并）
- **App.tsx**: 路由逻辑完全重构，与 editor-store viewMode 联动
- **组件**: `components/editor/` 下功能组件不变，仅通过页面组件包裹和布局适配
- **Stores**: 不修改 store 接口，仅被新页面消费
- **API 层**: 无变更
- **依赖**: 无新增依赖
- **StatusBar**: 从仅 welcome 页显示变为全局显示

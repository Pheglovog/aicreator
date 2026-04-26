## Context

当前前端存在两套并行的 UI 系统：

1. **静态 mockup 页面**（`pages/` 目录，5 个文件）：基于 Tailwind CSS 的视觉设计稿，所有数据硬编码，无 store 绑定，无交互逻辑。通过 `App.tsx` 的 `useState<Page>` 简单切换显示。
2. **功能组件树**（`components/editor/` 目录）：已完整实现的 VSCode 融合功能，包括 NodeEditor（ReactFlow 画布）、LayerDetailView（单层视图）、ModuleFullscreenView（Monaco 多 Tab + LSP + DAP + AI 生成 + Diff + Inspector 6-Tab）。

两套系统未连通。功能组件树拥有全部真实交互能力（编辑、调试、AI 生成、LSP 诊断），但未被任何页面路由引用。

**已有 stores**：`project-store`（项目 CRUD）、`editor-store`（节点/边/视图/多Tab）、`inspector-store`（Tab/生成流）、`debug-store`（断点/变量/调用栈）、`lsp-diagnostics-store`（诊断结果）、`settings-store`（AI 配置）。

**已有 API**：28 个端点，覆盖项目/模块/连接/测试/运行时/指标/AI 生成。

## Goals / Non-Goals

**Goals:**
- 将功能组件树接入页面路由，替换所有静态 mockup
- App.tsx 路由与 `editor-store.viewMode`（overview/layer/module）联动
- WelcomePage 集成真实项目数据流
- MainProjectView 使用 ReactFlow 画布展示真实节点/边数据
- ModuleFullscreenView 作为页面级视图，保留全部 IDE 能力（Monaco/LSP/DAP/AI）
- LayerDetailView 作为页面级视图，保留全部画布能力
- CodeEditor 和 ModuleEditor 两个 mockup 合并，统一由 ModuleFullscreenView 承载
- StatusBar 全局化，展示项目状态和 LSP/调试摘要

**Non-Goals:**
- 不引入 React Router（项目规模不需要，viewMode 已够用）
- 不修改任何 store 接口
- 不修改 API 层
- 不新增前端依赖
- 不修改 `components/editor/` 下的功能组件内部逻辑（仅通过页面组件包裹）
- 不实现 AI 聊天的后端交互（UI 占位保留）

## Decisions

### 1. 页面与功能组件的集成策略：包裹器模式

**决定**：每个页面组件作为薄包裹器（thin wrapper），将功能组件嵌入 Tailwind 布局容器。

**理由**：
- `ModuleFullscreenView` 已有完整的内部布局（Header + TabBar + Monaco + Inspector），不需要重写
- `NodeEditor` 已根据 viewMode 切换 LayerPanel/LayerDetailView/ModuleFullscreenView
- 包裹器只负责页面级布局（全局 Header、侧栏、StatusBar）和 store 数据绑定
- 改动最小，风险最低，保留所有已有功能

**替代方案**：将功能组件拆散重组到页面中 → 工作量巨大，破坏已有逻辑

### 2. App.tsx 路由：viewMode 驱动

**决定**：
```
App.tsx
├── welcome（无项目时）→ WelcomePage
└── project（有项目时）→ ProjectShell
    ├── Header（项目名、导航、Settings）
    ├── <viewMode 切换>
    │   ├── overview → NodeEditor（4个 LayerPanel）
    │   ├── layer    → LayerDetailView（单层画布）
    │   └── module   → ModuleFullscreenView（IDE）
    └── StatusBar（全局底部）
```

**理由**：
- `editor-store.viewMode` 已管理三级视图切换，直接映射即可
- 不需要 React Router——页面状态完全由 store 驱动
- WelcomePage 作为独立路由（无项目上下文），项目视图作为另一路由

**替代方案**：React Router → 过度工程化，增加复杂度

### 3. 页面映射与组件复用

**决定**：
| 页面 | 组件来源 | 布局包裹 |
|------|---------|---------|
| WelcomePage | 新写（project-store 绑定） | 全屏，无 Header/StatusBar |
| MainProjectView | NodeEditor | ProjectShell + Explorer 侧栏 + Properties 面板 |
| LayerEditor | LayerDetailView | ProjectShell + 层列表侧栏 |
| ModuleEditor | ModuleFullscreenView | ProjectShell（全屏 IDE） |

**CodeEditor.tsx 和 ModuleEditor.tsx 合并**：CodeEditor 的 mockup 内容（假文件树、假代码）被 ModuleFullscreenView 完全覆盖。删除 CodeEditor.tsx，ModuleEditor.tsx 变为 ModuleFullscreenView 的薄包裹器。

### 4. 样式策略

**决定**：页面包裹器使用 Tailwind CSS，嵌入的功能组件保留自身样式。通过 `index.css` 中的 `@theme` token 统一色彩。

**理由**：
- 功能组件已有完整样式（Monaco 自定义主题、ReactFlow 样式覆盖、Debug CSS 类）
- 页面级布局（Header、侧栏、StatusBar）使用 Tailwind 与现有 mockup 风格一致
- 不需要改造功能组件的样式系统

### 5. StatusBar 全局化

**决定**：StatusBar 组件在 ProjectShell 中渲染（所有项目页面共享），显示：
- 左侧：当前项目名、viewMode 标签
- 中间：LSP 诊断摘要（错误/警告计数，从 `lsp-diagnostics-store` 读取）
- 右侧：调试状态（从 `debug-store.executionState` 读取）、快捷键提示

**理由**：VSCode 风格的全局状态栏，是 IDE 体验的标准组件

## Risks / Trade-offs

- **[包裹器 vs 融合]** 包裹器模式可能导致双层布局嵌套（页面布局 + 组件内部布局）→ 需确保功能组件能正确填充父容器（`flex-1` + `overflow-hidden`）
- **[ReactFlow 尺寸]** ReactFlow 需要固定尺寸容器 → 页面包裹器必须确保画布容器在 mount 时已有明确尺寸
- **[Monaco 生命周期]** ModuleFullscreenView 包含 Monaco + LSP + DAP 复杂状态 → viewMode 切换时需正确卸载，避免 WebSocket 泄漏
- **[状态一致性]** 页面切换与 store viewMode 必须双向同步 → App.tsx 需同时监听 viewMode 变化和用户导航操作

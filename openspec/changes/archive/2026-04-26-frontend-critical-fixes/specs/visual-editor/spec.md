## MODIFIED Requirements

### Requirement: autoLayout 仅在首次访问时执行
LayerDetailView 的自动布局 SHALL 仅在该层首次被查看时执行。系统 SHALL 通过 `layerLayoutDone: Set<string>` 记录已执行过自动布局的层名称，后续挂载时跳过自动布局。

#### Scenario: 首次进入某层视图
- **WHEN** 用户首次进入 "Processing" 层视图
- **THEN** 执行自动布局，并将 "Processing" 添加到 `layerLayoutDone` 集合

#### Scenario: 从模块视图返回已访问过的层
- **WHEN** 用户从模块视图返回到之前已访问过的层视图
- **THEN** 跳过自动布局，保留用户手动调整或上次布局的位置

## REMOVED Requirements

### Requirement: MainProjectView 页面组件
**Reason**: 该组件从未被 App.tsx 或任何路由引用，是死代码。ProjectShell 已承担其所有功能。
**Migration**: 无需迁移，直接删除 frontend/src/pages/MainProjectView.tsx

### Requirement: ModuleEditor 页面组件
**Reason**: 该组件仅包装了 ModuleFullscreenView 且从未被路由引用。ProjectShell 直接使用 ModuleFullscreenView。
**Migration**: 无需迁移，直接删除 frontend/src/pages/ModuleEditor.tsx

### Requirement: LayerEditor 页面组件
**Reason**: 该组件添加了重复的侧边栏且从未被路由引用。ProjectShell 和 LayerDetailView 已承担其功能。
**Migration**: 无需迁移，直接删除 frontend/src/pages/LayerEditor.tsx

## Why

前端存在多个关键缺陷严重影响用户体验：诊断面板永远显示"No issues"导致开发者无法发现代码错误、项目打开后无法返回首页、导航栈只有一层深度导致状态不一致、关键操作缺少错误处理会在 API 失败时显示空白页面。此外还有三个未使用的死代码页面组件和多个次要 UI 问题需要清理。

## What Changes

- **修复 StatusBar 诊断显示**：`getSummary()` 缺少必需的 `moduleId` 参数，传入当前聚焦模块 ID 或添加全局汇总方法
- **添加关闭/切换项目功能**：在 ProjectShell 头部添加返回首页按钮，清除 `currentProject` 状态
- **修复 exitView 导航栈**：使用数组栈替代单一 `previousViewMode`，正确处理 `overview → layer → module` 多层返回
- **添加错误处理**：为 `loadProject`、`handleOpenProject`、`updateNodePosition` 等关键操作添加 try/catch 和用户可见的错误提示
- **移除死代码页面**：删除 `MainProjectView.tsx`、`ModuleEditor.tsx`、`LayerEditor.tsx` 三个从未被路由引用的组件
- **修复 layerAccent 未使用**：将 ModuleInspector 中计算但未使用的 `layerAccent` 变量应用到标签栏高亮颜色
- **修复空状态引导**：ModuleFullscreenView 在无模块选中时显示占位提示而非空白

## Capabilities

### New Capabilities

- `navigation-stack`: 统一的视图导航栈管理，支持多层返回和状态一致性

### Modified Capabilities

- `project-management`: 添加关闭项目/切换项目的能力
- `module-fullscreen`: 修复代码同步逻辑、添加空状态引导、修复 auto-save 定时器泄漏
- `lsp-integration`: 修复 StatusBar 诊断汇总调用缺少模块 ID 的问题
- `visual-editor`: 移除死代码页面组件，修复 autoLayout 每次挂载重置用户布局的问题

## Impact

- **前端页面组件**：StatusBar.tsx、ProjectShell.tsx、WelcomePage.tsx、ModuleFullscreenView.tsx、ModuleInspector.tsx
- **前端 Store**：editor-store.ts、project-store.ts、lsp-diagnostics-store.ts
- **删除文件**：MainProjectView.tsx、ModuleEditor.tsx、LayerEditor.tsx
- **API 层**：client.ts 错误处理增强
- **无后端变更**，无 API 契约变更，无破坏性改动

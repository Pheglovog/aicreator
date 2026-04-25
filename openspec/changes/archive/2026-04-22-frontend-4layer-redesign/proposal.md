## Why

当前 AICreator 前端页面存在两个核心问题：**视觉体验差**（inline style 散落、无设计系统、配色单调）和**架构表达弱**（四层分层虽然已实现，但 swimlane 可视化不够直观，用户难以快速理解 controller → usecase → domain → infra 的层次关系）。需要将页面重构为类似设计图中清晰的**四层卡片式布局**，提升美观度与结构化程度。

## What Changes

- **重构主布局**：从当前三栏（侧边栏-画布-检查器）改为以**四层架构为核心**的视觉布局，每层（controller/usecase/domain/infra）以独立色块区域呈现，层内展示模块卡片
- **建立设计系统**：提取散落的 inline style 为共享组件库（Button、Card、Modal、Badge 等），引入 CSS 变量统一设计令牌
- **增强层级可视化**：为每层使用独立背景色（蓝/紫/绿/橙），添加层标签、图标和折叠功能，使架构一目了然
- **优化模块节点样式**：重新设计 ModuleNode 卡片，采用图中的「上方图标区 + 下方橙色标签」形态
- **改进 Inspector 面板**：保留右侧详情面板但优化其与四层视图的协调性
- **新增共享组件目录**：填充 `components/layout/`、`components/common/` 等空目录

## Capabilities

### New Capabilities
- `four-layer-layout`: 四层架构核心布局组件，包含层容器、层标签、模块卡片网格及层间连接可视化
- `design-system`: 统一设计系统，包含颜色令牌、间距规范、Typography、共享 UI 组件（Button/Input/Card/Modal/Badge）
- `module-card-redesign`: 模块卡片重构，匹配设计图中的双区域结构（内容区 + 底部标签栏）

### Modified Capabilities
（无现有 spec 文件需要修改）

## Impact

- **受影响文件**：
  - `frontend/src/App.tsx` — 主布局重构
  - `frontend/src/theme.ts` — 扩展颜色体系（四层层色）
  - `frontend/src/components/editor/NodeEditor.tsx` — 画布/层容器重写
  - `frontend/src/components/editor/ModuleNode.tsx` — 模块卡片重设计
  - `frontend/src/components/module-inspector/ModuleInspector.tsx` — 面板样式调整
  - `frontend/src/index.css` — 全局样式更新
- **新增文件**：`components/layout/` 目录下的布局组件、`components/common/` 下的共享组件
- **依赖变更**：无需新增外部依赖，基于现有 React + ReactFlow 重构
- **API 无影响**：纯前端 UI 重构，不涉及 API 层改动

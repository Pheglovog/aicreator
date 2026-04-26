## Context

项目有 4 个主要页面，设计稿在 `design/前端页面.pen` 中定义。当前实现与设计稿存在差距，需要对齐。

当前页面状态：
- **Main Project View** (`qZKsF`): 侧边栏使用 FileTree 组件按层级分组模块，设计稿要求 FILES/CONSTITUTION/SKILLS/DEPS 四个分区
- **Code Editor** (`elRjp`): 基本结构正确（180px 左侧 + 中间代码 + 320px 右侧 AI），需要微调样式对齐
- **Layer Editor** (`OkR2z`): 已重写为卡片布局，需要验证与设计完全一致
- **Module Editor** (`4B8Pt`): 当前为轻量详情页，设计稿要求为代码编辑器视图（280px 文件 + 840px 代码 + 320px Inspector）

## Goals / Non-Goals

**Goals:**
- 严格按照 `.pen` 设计稿实现 4 个页面的布局和样式
- 侧边栏分区、卡片样式、间距、字体大小与设计稿一致
- 导航流程：MainProjectView → CodeEditor（文件）/ LayerEditor（层级）/ ModuleEditor（模块）

**Non-Goals:**
- AI 聊天功能实现（仅 UI 骨架）
- Templates 功能实现（仅 UI 展示）
- 不修改后端 API

## Decisions

1. **Main Project View 侧边栏重构**: 替换 FileTree 为新的 SidebarPanel 组件，包含 FILES/CONSTITUTION/SKILLS/DEPS 四个分区
2. **Module Editor 改为代码编辑器视图**: 使用 Monaco Editor，左侧显示模块相关文件，右侧显示 Inspector 标签（Intro/Schema/Metrics/Dependencies）
3. **Layer Editor 卡片布局**: 保持当前重写版本，验证与设计稿一致性
4. **复用现有组件**: SchemaTab、TestsTab 等 Inspector 组件在 Module Editor 右侧复用
5. **CSS 变量对齐**: 使用 index.css 中定义的 design tokens（$surface-sidebar, $foreground-secondary 等）

## Risks / Trade-offs

- Module Editor 与 Code Editor 功能重叠（都有代码编辑器），但定位不同：Module Editor 面向单个模块，Code Editor 面向通用编辑
- 侧边栏重构可能影响其他页面的 FileTree 组件，需要确保 FileTree 仍可独立使用

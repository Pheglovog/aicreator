## Why

当前前端页面与 `design/前端页面.pen` 中的设计稿存在较大差距。Main Project View 的侧边栏分区不正确，Layer Editor 之前使用 ReactFlow 画布而非卡片布局，Module Editor 缺少代码编辑功能，Code Editor 的布局与设计不一致。需要严格按照设计稿对齐所有页面。

## What Changes

- **Main Project View**: 重写左侧边栏，按 FILES / CONSTITUTION / SKILLS / DEPS 分区展示模块，而非仅按层级分组
- **Layer Editor**: 已从 ReactFlow 画布改为卡片网格布局，需进一步对齐设计稿细节（左侧 LAYERS+TEMPLATES 列表、中间模块卡片、右侧 AI 聊天）
- **Module Editor**: 从简单的详情页改为包含代码编辑器的完整编辑视图（左 280px 文件列表 + 中间 840px 代码编辑 + 右 320px Inspector 标签页）
- **Code Editor**: 对齐设计稿（左 180px Explorer + 中间 940px 代码 + 右 320px AI Chat）
- **导航流程**: MainProjectView → 点击文件 → CodeEditor，点击层级 → LayerEditor，点击模块 → ModuleEditor

## Capabilities

### New Capabilities
- `module-editor-page`: 模块编辑器页面，包含模块文件列表、代码编辑器和 Inspector 标签页
- `main-project-sidebar`: Main Project View 侧边栏的 FILES/CONSTITUTION/SKILLS/DEPS 分区结构

### Modified Capabilities
<!-- 无现有 spec 需要修改 -->

## Impact

- 前端页面组件：MainProjectView、LayerDetailView、ModuleEditor、CodeEditor
- 侧边栏组件 FileTree 需要重构
- editor-store 可能需要新增状态字段
- 不涉及后端 API 变更，复用现有接口

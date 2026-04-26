## Main Project Sidebar

### 概述
Main Project View 的左侧边栏，按 FILES / CONSTITUTION / SKILLS / DEPS 四个分区组织模块。

### 布局要求
- **宽度**: 180px
- **背景**: `$surface-sidebar`
- **分区结构**:

#### Header
- 高度 48px，显示 "EXPLORER" 标题
- 左侧有箭头图标，右侧有操作按钮

#### FILES 分区
- 标题: "FILES" (11px, font-weight 600, Geist 字体)
- 每个文件项: 高 36px，左侧颜色指示 (16x16 圆角矩形)，文件名 (13px)，右侧状态点
- 按层级颜色区分文件

#### CONSTITUTION 分区
- 标题: "CONSTITUTION" (同上样式)
- 展示架构规则或约定文件

#### SKILLS 分区
- 标题: "SKILLS" (同上样式)
- 展示 AI 技能列表

#### DEPS 分区
- 标题: "DEPS" (同上样式)
- 展示依赖关系

### 交互
- 点击文件项 → 进入 Code Editor
- 各分区可折叠/展开（可选）

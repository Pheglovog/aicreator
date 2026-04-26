## ADDED Requirements

### Requirement: 项目三点菜单
每个项目列表项右侧 SHALL 显示「⋮」按钮，点击后弹出包含「Delete」选项的菜单。

#### Scenario: 打开项目操作菜单
- **WHEN** 用户点击项目名称右侧的三点按钮
- **THEN** 显示下拉菜单，包含 Delete 选项
- **AND** 点击其他区域时菜单自动关闭

#### Scenario: 删除项目
- **WHEN** 用户在菜单中点击 Delete
- **THEN** 弹出确认对话框（"确定删除项目 X?"）
- **AND** 确认后调用 deleteProject API
- **AND** 成功后从列表移除该项目
- **AND** 如果是当前选中项目，清空画布和检查器面板

### Requirement: 创建项目输入框自动收起
创建项目成功后，输入框 SHALL 立即隐藏并清空内容。

#### Scenario: 创建项目后输入框消失
- **WHEN** 用户输入项目名并确认创建（回车或点击）
- **THEN** 创建完成后 `showNewProject` 设为 false
- **AND** 输入框内容被清空

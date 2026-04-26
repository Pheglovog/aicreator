## MODIFIED Requirements

### Requirement: 关闭项目
系统 SHALL 提供关闭当前项目并返回欢迎页的能力。用户在 ProjectShell 顶栏 SHALL 看到应用标识按钮，点击后清除 `currentProject` 状态并导航回 WelcomePage。

#### Scenario: 点击应用标识返回欢迎页
- **WHEN** 用户在 ProjectShell 中点击顶栏左侧的应用名称/图标
- **THEN** `currentProject` SHALL 被设为 `null`，视图切换到 WelcomePage，`editor-store` 的所有项目相关状态被重置

#### Scenario: 关闭项目时保存提示
- **WHEN** 用户点击关闭项目按钮，且存在未保存的脏标签页
- **THEN** 系统 SHALL 显示确认对话框提示用户有未保存的更改

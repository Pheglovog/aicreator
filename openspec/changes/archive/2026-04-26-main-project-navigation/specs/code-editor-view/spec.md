## ADDED Requirements

### Requirement: 代码编辑器视图
系统 SHALL 提供 `code` 视图模式，当用户从文件树点击模块时进入。视图 SHALL 展示模块的 implementationCode，支持基础代码浏览。

#### Scenario: 进入代码编辑器视图
- **WHEN** 用户从 MainProjectView 左侧文件树点击某个模块文件
- **THEN** 系统 SHALL 切换 viewMode 为 `'code'`
- **AND** 渲染 CodeEditor 组件
- **AND** 从 editor-store 读取该模块的 implementationCode 并展示

#### Scenario: 代码内容展示
- **WHEN** CodeEditor 渲染某个模块
- **THEN** 左侧面板显示当前项目的文件树（与 MainProjectView 相同）
- **AND** 中间区域以等宽字体展示该模块的代码内容
- **AND** 右侧面板显示 AI Agent 聊天面板（复用现有 AI 聊天功能）

#### Scenario: 代码内容为空
- **WHEN** 模块的 implementationCode 为空或未设置
- **THEN** 代码区域显示空状态提示"此模块暂无代码，可通过 AI 生成"

### Requirement: 代码编辑器标签页
系统 SHALL 在代码编辑器中支持多标签页切换，复用 editor-store 的 openTabs/activeTab 机制。

#### Scenario: 打开多个模块标签
- **WHEN** 用户在文件树中连续点击多个模块
- **THEN** 系统为每个模块创建一个标签页
- **AND** 当前活跃标签高亮显示
- **AND** 点击标签可切换到对应模块的代码

#### Scenario: 关闭标签页
- **WHEN** 用户点击标签页的关闭按钮
- **THEN** 系统移除该标签
- **AND** 如果关闭的是活跃标签，切换到相邻标签
- **AND** 如果所有标签都关闭，返回 MainProjectView

### Requirement: 代码视图导航
系统 SHALL 在面包屑导航中正确显示代码视图的层级路径。

#### Scenario: 代码视图面包屑
- **WHEN** 用户处于 code 视图模式
- **THEN** 面包屑显示 "Overview / <模块名>"
- **AND** 点击 "Overview" 返回 MainProjectView

## ADDED Requirements

### Requirement: 项目列表加载
WelcomePage SHALL 在组件挂载时调用 `project-store.loadProjects()`，加载用户的所有项目并渲染为列表。列表项 SHALL 显示项目名称、默认语言 Badge、更新时间。

#### Scenario: 首次加载显示项目列表
- **WHEN** WelcomePage 组件挂载
- **THEN** SHALL 调用 `project-store.loadProjects()`
- **AND** 渲染项目列表，每项显示项目名称、语言 Badge、最后更新时间
- **AND** 更新时间 SHALL 使用相对时间格式（如 "2 小时前"）

#### Scenario: 无项目时的空状态
- **WHEN** 项目列表加载完成且为空
- **THEN** SHALL 显示空状态提示 "还没有项目，点击下方创建第一个"
- **AND** 显示创建项目的引导按钮

#### Scenario: 加载中状态
- **WHEN** 项目列表正在加载
- **THEN** SHALL 显示加载指示器

### Requirement: 创建新项目
WelcomePage SHALL 提供 "New Project" 按钮，点击后弹出对话框输入项目名称和默认语言，调用 `project-store.createProject()` 创建项目。

#### Scenario: 创建项目成功
- **WHEN** 用户输入项目名称 "my-project"、选择语言 "Go"、点击确认
- **THEN** SHALL 调用 `project-store.createProject({ name: "my-project", defaultLanguage: "go" })`
- **AND** 创建成功后 SHALL 自动调用 `project-store.selectProject()` 选中新建项目
- **AND** SHALL 触发导航到 ProjectShell（overview viewMode）

#### Scenario: 创建项目失败
- **WHEN** createProject API 返回错误
- **THEN** SHALL 在对话框中显示错误消息
- **AND** 对话框 SHALL 保持打开，允许用户修改后重试

### Requirement: 打开已有项目
WelcomePage SHALL 支持点击项目列表项打开项目，调用 `project-store.selectProject()` 和 `editor-store.loadProject()` 加载项目数据。

#### Scenario: 点击项目打开
- **WHEN** 用户点击项目列表中的 "clean-arch-project" 项
- **THEN** SHALL 调用 `project-store.selectProject("clean-arch-project")`
- **AND** SHALL 调用 `editor-store.loadProject(projectId)` 加载节点、边、层数据
- **AND** SHALL 触发导航到 ProjectShell（overview viewMode）

#### Scenario: "Open Project" 按钮行为
- **WHEN** 用户点击 WelcomePage 的 "Open Project" 按钮
- **THEN** SHALL 弹出文件选择对话框或项目列表弹窗
- **AND** 选择后执行与点击列表项相同的流程

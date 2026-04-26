## ADDED Requirements

### Requirement: 导航栈管理
系统 SHALL 使用 `navigationStack: ViewMode[]` 数组管理视图导航历史，替代单一 `previousViewMode` 变量。每次进入新视图时将当前视图压入栈中。

#### Scenario: 从 overview 进入 layer 再进入 module
- **WHEN** 用户依次执行：overview → 点击某层进入 layer 视图 → 点击某模块进入 module 视图
- **THEN** `navigationStack` 为 `['overview', 'layer']`，当前 `viewMode` 为 `'module'`

#### Scenario: 从 module 逐层返回
- **WHEN** 用户在 module 视图连续点击返回按钮两次
- **THEN** 第一次返回到 layer 视图（`navigationStack` 为 `['overview']`），第二次返回到 overview 视图（`navigationStack` 为 `[]`）

#### Scenario: 从 overview 直接进入 module
- **WHEN** 用户从 overview 视图直接双击某模块进入 module 视图
- **THEN** `navigationStack` 为 `['overview']`，返回时直接回到 overview 并清除 `focusedLayer`

### Requirement: 返回按钮行为
系统 SHALL 在 ProjectShell 中提供返回按钮，点击时弹出导航栈顶部的视图模式并恢复到该视图，同时清理不再需要的聚焦状态。

#### Scenario: 返回到 overview 时清理状态
- **WHEN** 导航栈弹出后 `viewMode` 变为 `overview`
- **THEN** `focusedLayer` SHALL 被设为 `null`，`focusedModuleId` SHALL 被设为 `null`

#### Scenario: 导航栈为空时返回
- **WHEN** 用户在 overview 视图点击返回按钮且 `navigationStack` 为空
- **THEN** 返回按钮 SHALL 被禁用或不显示

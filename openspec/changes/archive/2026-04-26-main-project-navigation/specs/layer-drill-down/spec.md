## MODIFIED Requirements

### Requirement: Layer drill-down navigation
系统 SHALL 允许用户从 MainProjectView 的层级卡片点击进入该层的全屏 ReactFlow 画布视图。导航入口为层级卡片的主体区域点击。系统 SHALL 显示返回按钮回到 MainProjectView。

#### Scenario: 从 MainProjectView 进入层级详情
- **WHEN** 用户点击 MainProjectView 中的某张层级卡片（如 Controller Layer 卡片）
- **THEN** 系统 SHALL 调用 `enterLayerView(layer)` 从 overview 切换到 layer 视图模式
- **AND** LayerDetailView 渲染该层的全屏 ReactFlow 画布
- **AND** 画布仅显示该层的模块节点
- **AND** 面包屑导航显示 "Overview / <层名>"

#### Scenario: Add module from layer detail view
- **WHEN** the user clicks the "+ Module" button in the layer detail view header
- **THEN** the system SHALL create a new module in the focused layer at the viewport center
- **AND** the new module SHALL appear on the canvas
- **AND** the module SHALL be auto-selected

#### Scenario: Exit layer detail view
- **WHEN** 用户点击层级详情视图中的返回按钮或面包屑中的 "Overview"
- **THEN** 系统 SHALL 调用 `exitView()` 返回 MainProjectView（overview 视图模式）
- **AND** MainProjectView 保持之前的状态重新渲染

## ADDED Requirements

### Requirement: 缩放控件可用
ReactFlow Controls 组件（放大、缩小、适应视图） SHALL 可见且功能正常。

#### Scenario: 缩放控件可见
- **WHEN** 画布渲染完成
- **THEN** 左下角显示缩放控件（+ / - / fit 图标）
- **AND** 控件 z-index 高于 swimlane 背景（z-index > 0）

#### Scenario: 放大缩小正常工作
- **WHEN** 用户点击 + 或 - 按钮
- **THEN** 画布按比例缩放
- **AND** 节点和连线随缩放正确显示

#### Scenario: FitView 正常工作
- **WHEN** 用户点击 fit 按钮
- **THEN** 画布自动调整使所有节点在可视区域内居中

## MODIFIED Requirements

### Requirement: 四层架构可视化布局
系统 SHALL 在 MainProjectView 中间区域以**垂直堆叠卡片**形式展示四层架构（controller / usecase / domain / infra），每张卡片使用对应层的识别色渐变背景。卡片数据 SHALL 从 editor-store 的 nodes 按 layer 字段分组生成。

#### Scenario: 展示四层卡片
- **WHEN** 用户打开一个已选中的项目进入 MainProjectView
- **THEN** 中间区域显示 4 张垂直堆叠的层级卡片，从上到下依次为 controller → usecase → domain → infra
- **AND** 每张卡片标题显示层名称（如 "Controller Layer"）
- **AND** 每张卡片右侧显示该层模块数量
- **AND** 每张卡片内以标签形式展示该层所有模块名称
- **AND** 所有数据来自 editor-store 的 nodes，非硬编码

#### Scenario: 层颜色区分
- **WHEN** 四层卡片渲染完成
- **THEN** controller 层使用蓝色系渐变背景
- **AND** usecase 层使用绿色系渐变背景
- **AND** domain 层使用紫色系渐变背景
- **AND** infra 层使用橙色系渐变背景

#### Scenario: 模块数量超限显示
- **WHEN** 某层模块数量超过卡片可显示的上限（5个）
- **THEN** 卡片内仅显示前 5 个模块标签
- **AND** 末尾显示 "+N more" 提示剩余数量

### Requirement: 层容器组件 (LayerContainer)
系统 SHALL 在层级卡片中使用对应层的颜色主题，每张卡片可点击进入层级编辑器。卡片内的模块标签可点击进入模块编辑器。

#### Scenario: 渲染数据驱动的层级卡片
- **WHEN** 层级卡片接收 editor-store 中对应 layer 的 nodes 数据
- **THEN** 渲染卡片标题（层名）和描述（层职责说明）
- **AND** 卡片内容区域显示该层所有模块的名称标签
- **AND** 卡片右侧统计区显示模块总数

#### Scenario: 空层展示
- **WHEN** 某一层没有任何模块节点
- **THEN** 该层卡片仍正常渲染（不隐藏）
- **AND** 卡片内容区域显示空状态提示（如 "此层暂无模块"）

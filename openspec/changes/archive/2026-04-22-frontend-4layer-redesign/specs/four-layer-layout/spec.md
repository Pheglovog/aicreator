## ADDED Requirements

### Requirement: 四层架构可视化布局
系统 SHALL 在主画布区域以**水平分层泳道**形式展示四层架构（controller / usecase / domain / infra），每层具有独立的背景色、边框色和层标签。

#### Scenario: 展示四层泳道
- **WHEN** 用户打开一个已选中的项目
- **THEN** 画布区域显示 4 个水平堆叠的层区域，从上到下依次为 controller → usecase → domain → infra
- **AND** 每层左侧显示层名称标签（如 "controller层"）
- **AND** 每层使用对应的识别色作为背景和边框

#### Scenario: 层颜色区分
- **WHEN** 四层布局渲染完成
- **THEN** controller 层使用蓝色系（--layer-controller-*）
- **AND** usecase 层使用紫色系（--layer-usecase-*）
- **AND** domain 层使用绿色系（--layer-domain-*）
- **AND** infra 层使用橙色系（--layer-infra-*）

### Requirement: 层容器组件 (LayerContainer)
系统 SHALL 提供 `LayerContainer` 共享组件，封装每层的视觉容器，包含层标题栏、折叠/展开控制和内容区域。

#### Scenario: 渲染带标题的层容器
- **WHEN** LayerContainer 接收 `layerName`（如 "controller"）和 `children`（模块节点列表）
- **THEN** 渲染一个带层名标题栏的区域容器
- **AND** 标题栏左侧显示层名（中文 + 英文标识）
- **AND** 标题栏右侧显示该层模块数量（如 "(3)"）
- **AND** 容器背景使用对应层的 CSS 变量颜色

#### Scenario: 折叠/展开层
- **WHEN** 用户点击层标题栏的折叠按钮
- **THEN** 该层内容区域收起，仅保留标题栏
- **AND** 再次点击可展开
- **AND** 折叠状态通过 Zustand editor-store 持久化

#### Scenario: 空层展示
- **WHEN** 某一层没有任何模块节点
- **THEN** 该层仍正常渲染（不隐藏）
- **AND** 内容区域显示空状态提示（如 "拖拽模块到此处" 或 "此层暂无模块"）

### Requirement: 层间连接规则可视化
系统 SHALL 在四层布局中清晰展示模块间的数据流连接，并强制执行单向依赖规则（上层可连向下层或同层，不可反向）。

#### Scenario: 合法跨层连线
- **WHEN** 用户从 controller 层的模块拖出连线到 usecase 或 domain 或 infra 层的模块
- **THEN** 连线成功创建，显示为贝塞尔曲线
- **AND** 连线标签显示字段映射关系

#### Scenario: 非法反向连线被阻止
- **WHEN** 用户尝试从 infra 层模块连线到 domain/usecase/controller 层模块
- **THEN** 连线被阻止
- **AND** 显示提示信息："不允许反向依赖：数据流应从 controller → infra 方向"

### Requirement: 主布局结构适配
系统 SHALL 调整 App.tsx 的三栏布局，使中间画布区域成为四层架构的核心展示区，侧边栏和检查器面板保持功能不变但样式与新设计协调。

#### Scenario: 三栏布局保持
- **WHEN** 应用加载
- **THEN** 左侧项目侧边栏（280px）、中间画布区（flex）、右侧检查器面板（380px，选中节点时显示）的三栏结构保持不变
- **AND** 中间画布区内展示四层泳道布局

#### Scenario: 检查器面板与四层视图协调
- **WHEN** 用户在四层视图中选中一个模块节点
- **THEN** 右侧检查器面板显示该模块详情
- **AND** 面板头部显示模块所属层的颜色标识

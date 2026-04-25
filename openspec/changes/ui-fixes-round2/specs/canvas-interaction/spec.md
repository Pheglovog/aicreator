## ADDED Requirements

### Requirement: 动态层高
每层 swimlane 高度 SHALL 根据该层内节点的位置动态计算，最小 200px。

#### Scenario: 层高随节点扩展
- **WHEN** 某层内有节点 y 坐标超过当前层高
- **THEN** 该层高度自动扩展为 max(200px, 最大节点Y + 节点高度 + padding)
- **AND** 下方的层位置相应下移

#### Scenario: 空层保持最小高度
- **WHEN** 某层没有任何节点
- **THEN** 该层保持 200px 最小高度

### Requirement: 画布快捷添加模块
工具栏 SHALL 提供「+ Module」按钮，点击后在画布可视区域中心创建新模块节点并自动选中。

#### Scenario: 工具栏快捷添加模块
- **WHEN** 用户点击工具栏的「+ Module」按钮
- **THEN** 在当前视口中心位置创建一个新模块节点
- **AND** 新节点自动被选中，Inspector 面板打开
- **AND** 新节点使用默认配置（Go 语言、domain 层）

### Requirement: 侧边栏创建模块修复
从侧边栏表单创建模块 SHALL 正常工作：创建后表单收起，模块出现在画布上。

#### Scenario: 侧边栏创建模块
- **WHEN** 用户填写模块名并点击 Create Module
- **THEN** 模块创建成功后 showAddModule 设为 false
- **AND** 表单输入被清空
- **AND** 新模块节点出现在画布上

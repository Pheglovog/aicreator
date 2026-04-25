## ADDED Requirements

### Requirement: 双区域模块卡片结构
系统 SHALL 将 ModuleNode 重构为**上下双区域卡片**结构——上部为主内容区（浅色背景），下部为功能标签栏（橙色/层色圆角标签），匹配目标设计图形态。

#### Scenario: 卡片基本结构
- **WHEN** ModuleNode 组件渲染一个模块
- **THEN** 卡片分为上下两个区域：
  - **上部内容区**：浅色/白色半透明背景，高度约 50px，显示模块图标/预览和名称
  - **下部标签区**：圆角矩形标签（高度约 24px），使用橙色（默认）或所在层的 accent 色，显示模块的功能描述文字
- **AND** 整体卡片宽度约 120px，圆角使用 `--radius-md`

#### Scenario: 上部内容区展示
- **WHEN** 上部内容区渲染
- **THEN** 顶部显示编程语言对应的图标或颜色条（复用现有语言色逻辑）
- **AND** 中央显示模块名称（截断过长文本）
- **AND** 背景色为 `rgba(255, 255, 255, 0.04)` 或类似浅色

#### Scenario: 下部标签区展示
- **WHEN** 下部标签区渲染
- **THEN** 显示模块的功能描述或名称（如 "增加积分"、"redis链接"）
- **AND** 标签背景使用 `#C5890F`（accent 橙色）或模块所在层的 accent 色
- **AND** 文字为深色或白色（确保对比度）
- **AND** 标签有轻微圆角（约 4px），左右有 padding

### Requirement: ReactFlow Handle 集成
系统 SHALL 在重构后的双区域卡片上正确放置 ReactFlow 输入/输出 Handle，确保连线功能不受影响。

#### Scenario: 输入 Handle 位置
- **WHEN** 模块卡片有输入 schema 定义
- **THEN** 输入 Handle 位于卡片左侧垂直居中位置
- **AND** Handle 样式为小圆点（直径 8px），颜色为层 accent 色

#### Scenario: 输出 Handle 位置
- **WHEN** 模块卡片有输出 schema 定义
- **THEN** 输出 Handle 位于卡片右侧垂直居中位置
- **AND** Handle 样式与输入 Handle 一致

#### Scenario: 多输入/输出 Handle
- **WHEN** 模块有多个输入或输出字段
- **THEN** Handle 沿卡片左/右边缘均匀分布
- **AND** 每个 Handle 可独立连线

### Requirement: 卡片交互状态
系统 SHALL 支持模块卡片的选中、悬停等交互状态，提供清晰的视觉反馈。

#### Scenario: 选中状态
- **WHEN** 用户点击模块卡片
- **THEN** 卡片显示选中高亮效果（发光边框或阴影）
- **AND** 高亮颜色使用所在层的 accent 色
- **AND** 触发右侧 Inspector 面板显示详情

#### Scenario: 悬停状态
- **WHEN** 鼠标悬停在模块卡片上（未点击）
- **THEN** 卡片边框微微提亮
- **AND** 显示简化的 tooltip（模块全名 + 层级）

#### Scenario: 测试状态指示
- **WHEN** 模块有关联的测试结果
- **THEN** 卡片右上角显示状态圆点：
  - 绿色 = 全部通过
  - 红色 = 存在失败
  - 灰色 = 未测试/无测试

### Requirement: 卡片尺寸与响应式行为
系统 SHALL 定义模块卡片的标准化尺寸，并在不同场景下表现一致。

#### Scenario: 标准尺寸
- **WHEN** 模块卡片在画布中渲染
- **THEN** 固定宽度 120px，最小高度 80px（上部 50px + 下部标签 24px + 间距）
- **AND** 上部内容区高度固定 50px
- **AND** 下部标签区高度固定 24px

#### Scenario: dagre 自动布局兼容
- **WHEN** 触发自动布局功能
- **THEN** 新卡片尺寸被 dagre 算法正确计算
- **AND** 节点间距合理（水平 60px，垂直 40px）
- **AND** 各层内节点对齐整齐

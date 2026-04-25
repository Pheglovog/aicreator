## ADDED Requirements

### Requirement: CSS 设计令牌 (Design Tokens)
系统 SHALL 通过 CSS 变量定义完整的设计令牌体系，包含颜色、间距、圆角、字体等规范，所有组件引用这些变量而非硬编码值。

#### Scenario: 颜色令牌可用
- **WHEN** 任何组件需要引用颜色
- **THEN** 可通过 `var(--color-xxx)` 引用以下变量：
  - 基础色：`--bg`, `--bg-panel`, `--bg-card`, `--border`, `--accent`, `--text-primary`, `--text-secondary`
  - 层色：`--layer-{controller,usecase,domain,infra}-{bg,border,accent}`
  - 语言色：`--lang-go`, `--lang-typescript`, `--lang-python` 等
  - 状态色：`--status-success`, `--status-error`, `--status-warning`, `--status-pending`

#### Scenario: 间距令牌可用
- **WHEN** 组件需要设置 margin/padding
- **THEN** 使用间距变量：`--space-xs`(4px), `--space-sm`(8px), `--space-md`(12px), `--space-lg`(16px), `--space-xl`(24px)

#### Scenario: 圆角令牌可用
- **WHEN** 组件需要设置 border-radius
- **THEN** 使用圆角变量：`--radius-sm`(4px), `--radius-md`(8px), `--radius-lg`(12px)

### Requirement: Badge 共享组件
系统 SHALL 提供 `Badge` 共享组件，用于显示语言类型、层级归属、运行状态等标签信息。

#### Scenario: 显示语言 Badge
- **WHEN** Badge 接收 `type="language"` 和 `value="Go"`
- **THEN** 渲染一个小型圆角标签，背景为 Go 对应的颜色（#00ADD8），文字为白色
- **AND** 字体大小 10px，内边距 2px 6px

#### Scenario: 显示层级 Badge
- **WHEN** Badge 接收 `type="layer"` 和 `value="controller"`
- **THEN** 渲染一个带对应层色的标签
- **AND** 文字为层名的中文或英文缩写

#### Scenario: 显示状态 Badge
- **WHEN** Badge 接收 `type="status"` 和 `value="passed"`
- **THEN** 渲染一个带颜色圆点（绿色）+ 文字的标签

### Requirement: ActionButton 共享组件
系统 SHALL 提供 `ActionButton` 共享组件，统一工具栏和操作按钮的样式与交互。

#### Scenario: 渲染标准操作按钮
- **WHEN** ActionButton 接收 `label`、`onClick`、可选 `icon` 和 `variant`
- **THEN** 渲染一个带边框的小型按钮
- **AND** 默认 variant 为 "outline"（透明背景 + 边框）
- **AND** variant 为 "primary" 时使用 accent 色背景
- **AND** hover 状态有微妙的背景变化

#### Scenario: 禁用状态
- **WHEN** ActionButton 的 `disabled` prop 为 true
- **THEN** 按钮呈现降低透明度的禁用样式
- **AND** 不响应点击事件

### Requirement: Panel 共享组件
系统 SHALL 提供 `Panel` 共享组件，用于 Inspector 面板、Modal 弹窗等面板容器的统一样式。

#### Scenario: 渲染标准面板
- **WHEN** Panel 接收 `title`、`children`、可选 `onClose` 和 `width`
- **THEN** 渲染一个带标题栏和内容区的面板容器
- **AND** 标题栏包含 title 文本和关闭按钮（如果提供 onClose）
- **AND** 面板使用 `--bg-panel` 背景，右侧/底部有边框
- **AND** 默认宽度 380px（可通过 width 覆盖）

### Requirement: 全局样式更新
系统 SHALL 更新 `index.css`，引入新的 CSS 变量定义，并为 ReactFlow 画布区域添加四层布局相关的全局样式覆盖。

#### Scenario: CSS 变量在 :root 中注册
- **WHEN** 页面加载
- **THEN** 所有设计令牌 CSS 变量在 `:root` 选择器中可用
- **AND** 变量值与 theme.ts 中的常量保持同步

#### Scenario: ReactFlow 样式适配
- **WHEN** ReactFlow 画布渲染
- **THEN** 画布背景使用 `--bg` 变量
- **AND** 网格线和辅助元素使用低对比度边框色
- **AND** 选中的节点高亮效果使用对应层的 accent 色

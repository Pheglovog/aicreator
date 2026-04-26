## ADDED Requirements

### Requirement: 页面级布局 Token
系统 SHALL 在 `index.css` 的 `@theme` 中补充页面级布局相关的 CSS 变量，用于 ProjectShell 的全局布局。

#### Scenario: 页面布局变量可用
- **WHEN** 组件需要设置页面级布局尺寸
- **THEN** 可通过 CSS 变量引用以下 token：
  - `--header-height`: 48px（全局 Header 高度）
  - `--sidebar-width`: 200px（Explorer/Properties 侧栏宽度）
  - `--inspector-width`: 380px（Inspector 面板宽度）
  - `--statusbar-height`: 24px（全局 StatusBar 高度）

### Requirement: StatusBar 样式
系统 SHALL 提供 StatusBar 的 CSS 样式，与 VSCode 底部状态栏风格一致。

#### Scenario: StatusBar 渲染样式
- **WHEN** StatusBar 组件渲染
- **THEN** SHALL 使用 `bg-surface-sidebar` 背景色
- **AND** 高度固定为 24px
- **AND** 左/中/右三区域使用 flex 布局
- **AND** 文字使用 `font-data`（等宽字体），大小 11px
- **AND** 区域间通过 `border-r border-border-primary` 分隔

## MODIFIED Requirements

### Requirement: CSS 设计令牌 (Design Tokens)
系统 SHALL 通过 CSS 变量定义完整的设计令牌体系，包含颜色、间距、圆角、字体等规范，所有组件引用这些变量而非硬编码值。新增页面级布局变量（Header 高度、侧栏宽度、Inspector 宽度、StatusBar 高度），确保页面容器和功能组件的尺寸统一。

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

#### Scenario: 页面级布局令牌可用
- **WHEN** 页面容器组件需要设置固定尺寸
- **THEN** 使用布局变量：`--header-height`(48px), `--sidebar-width`(200px), `--inspector-width`(380px), `--statusbar-height`(24px)

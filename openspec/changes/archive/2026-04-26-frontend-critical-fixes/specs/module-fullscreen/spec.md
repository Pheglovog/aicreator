## MODIFIED Requirements

### Requirement: 空状态引导
ModuleFullscreenView 在没有选中模块且没有打开标签页时 SHALL 显示占位提示界面，引导用户选择模块开始编辑，而非显示空白。

#### Scenario: 初始进入无模块选中
- **WHEN** 用户进入模块编辑视图但没有打开任何标签页
- **THEN** 显示居中的提示文案（如"选择一个模块开始编辑"）和引导图标

## ADDED Requirements

### Requirement: Auto-save 定时器清理
系统 SHALL 在 ModuleFullscreenView 组件卸载时清理所有未完成的 debounce 定时器，防止在已卸载组件上触发 API 调用和状态更新。

#### Scenario: 组件卸载时有未完成的 auto-save
- **WHEN** 用户在编辑代码后立即切换视图，导致 debounce 定时器仍在等待
- **THEN** 组件卸载时 SHALL 清除所有 debounce timeout，不触发 API 保存调用

### Requirement: 代码同步不覆盖已有条目
`codeMap` 的初始化逻辑 SHALL 仅在条目不存在时创建，不覆盖已有的条目（无论是否 dirty），避免 useEffect 重触发时用旧数据覆盖用户编辑。

#### Scenario: 外部更新到达时用户正在编辑
- **WHEN** AI 生成了新代码更新到 node.data.implementationCode，而用户已有未保存的编辑
- **THEN** 系统 SHALL 保留用户编辑的内容，不自动覆盖

### Requirement: layerAccent 应用到标签栏高亮
ModuleInspector 中计算的 `layerAccent`（基于当前层的主题色）SHALL 被应用到标签栏下划线颜色，而非使用固定的 `theme.accent`。

#### Scenario: 在不同层查看模块
- **WHEN** 用户在 Input 层查看某模块，然后切换到 Processing 层查看另一个模块
- **THEN** ModuleInspector 的标签栏下划线颜色 SHALL 分别使用 Input 层和 Processing 层对应的主题色

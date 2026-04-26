# Monaco Editor 深度增强

## 概述

在现有 `@monaco-editor/react` 基础上，逐步启用 Monaco 的高级 API，将编辑体验从基础语法高亮升级为专业编辑器。

## 功能规格

### 自定义主题 (aicreator-dark)

| Token | 颜色 | 说明 |
|-------|------|------|
| `editor.background` | `#0D0D0D` | 与 App 背景一致 |
| `editor.foreground` | `#E5E5E5` | 主文本色 |
| `editorLineNumber.foreground` | `#555555` | 行号 |
| `editor.selectionBackground` | `#E8720C33` | 选中背景（橙色半透明） |
| `editor.lineHighlightBackground` | `#1A1A1A` | 当前行高亮 |
| `editorCursor.foreground` | `#E8720C` | 光标颜色（橙色） |
| `editor.wordHighlightBackground` | `#E8720C22` | 相同词高亮 |
| `editor.findMatchBackground` | `#E8720C44` | 搜索匹配 |
| `editorOverviewRuler.border` | `#1E1E1E` | 滚动条边框 |

语法高亮 Token 颜色：
- 关键字: `#E8720C`（橙色，品牌色）
- 字符串: `#CE9178`（暖色）
- 注释: `#6A9955`（绿色）
- 数字: `#B5CEA8`（浅绿）
- 类型/接口: `#4EC9B0`（青色）
- 函数: `#DCDCAA`（黄色）
- 变量: `#9CDCFE`（浅蓝）

### Diff Editor

- 触发方式：ContextTab 中"Show Diff"按钮
- 布局：替换当前编辑器区域（全宽），顶部显示 Diff 工具栏
- original: AI 生成前的代码快照
- modified: AI 生成后的代码（或当前编辑器内容）
- 交互：支持 Accept/Reject 单个变更块
- 关闭后恢复原始编辑器视图

### 代码片段（Snippets）

每种语言提供 8-12 个常用代码片段，通过 `monaco.languages.registerCompletionItemProvider()` 注册。片段使用标准 LSP Snippet 语法（`${1:placeholder}`）。

### 多文件 Tab 编辑器

- Tab 栏位于编辑器区域顶部（Header 下方）
- 每个 Tab 显示：模块名 + 语言色标（4px 色条）+ 关闭按钮
- 修改未保存时 Tab 名旁显示圆点（•）
- 最大 10 个 Tab，LRU 淘汰策略
- 切换 Tab 时通过 `editor.setModel()` 切换 Model，保持各自 undo 栈
- 双击节点 → 新 Tab 打开（而非替换当前）
- Ctrl/Cmd+W 关闭当前 Tab

## 涉及文件

| 文件 | 变更 |
|------|------|
| `frontend/src/components/editor/monaco/MonacoProvider.tsx` | 新建 |
| `frontend/src/components/editor/monaco/theme.ts` | 新建（主题定义） |
| `frontend/src/components/editor/monaco/snippets.ts` | 新建（代码片段） |
| `frontend/src/components/editor/EditorTabBar.tsx` | 新建 |
| `frontend/src/components/editor/ModuleFullscreenView.tsx` | 修改（集成 MonacoProvider、Tab、Diff） |
| `frontend/src/stores/editor-store.ts` | 修改（新增 openTabs、activeTab） |

## 验收标准

- [ ] 自定义主题在 Go/TS/Python 语法高亮下正确显示
- [ ] Diff Editor 正确对比 AI 生成前后代码，支持 Accept/Reject
- [ ] Minimap 默认开启，颜色与主题一致
- [ ] 三种语言的 Snippets 可通过前缀触发补全
- [ ] 多 Tab 切换时代码、undo 栈、光标位置独立保留
- [ ] 自动保存在 Tab 切换后仍正常工作
- [ ] `npm run build` 零错误

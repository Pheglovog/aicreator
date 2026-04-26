# 调试面板 UI

## 概述

AICreator 前端新增调试面板，提供断点管理、变量监视、调用栈查看和执行控制等调试 UI。

## 布局

调试面板集成在 ModuleFullscreenView 中，有两种展示模式：

### 模式一：内嵌模式（默认）
调试面板替换 Inspector Panel 的位置，通过 Tab 切换（Inspector | Debug）

### 模式二：分屏模式（可选）
调试面板出现在编辑器下方（类似 VSCode 的底部面板），Inspector Panel 保持不变

## 组件规格

### Debug Toolbar（执行控制栏）

位于编辑器 Header 区域，包含：

| 按钮 | 图标 | 快捷键 | DAP 对应 |
|------|------|--------|----------|
| Continue/Resume | ▶ | F5 | `continue` |
| Step Over | ⤵ | F10 | `next` |
| Step Into | ⤓ | F11 | `stepIn` |
| Step Out | ⤴ | Shift+F11 | `stepOut` |
| Stop | ■ | Shift+F5 | `disconnect` |
| Restart | ↻ | Ctrl+Shift+F5 | `restart` |

状态指示：运行中（绿色圆点）/ 暂停中（黄色圆点）/ 已停止（灰色圆点）

### Breakpoint Panel（断点面板）

- 列表显示所有断点：模块名、行号、条件
- 每行包含：启用/禁用复选框、文件图标、`moduleName:lineNumber`、删除断点按钮
- 条件断点显示条件文本（灰色小字）
- 点击断点跳转到对应代码行
- 空状态：显示"Click gutter to add breakpoints"

### Variables Panel（变量面板）

- 按 Scope 分组折叠显示：
  - **Local**: 当前函数的局部变量
  - **Global**: 全局变量（默认折叠）
  - **Closure**: 闭包变量（如存在）
- 变量显示：`variableName = value (type)`
- 嵌套对象/数组可展开（树形结构）
- 值变更时高亮（黄色背景 1 秒后消退）
- 变量右键菜单：Copy Value、Add to Watch、Copy as Expression

### Call Stack Panel（调用栈面板）

- 列表显示调用栈帧（从新到旧）
- 每帧显示：`functionName` at `moduleName:lineNumber`
- 当前帧高亮（橙色背景）
- 点击帧跳转到对应代码行和变量上下文
- harness 相关帧灰显或标记为 `[harness]`

### Watch Panel（Watch 面板）

- 顶部输入框：输入表达式，回车添加到 Watch 列表
- 列表显示：`expression = evaluatedValue`
- 调试暂停时自动重新求值
- 表达式错误时显示红色错误信息
- 支持删除 Watch 条目

## Monaco Editor 集成

### Gutter 断点标记

- 行号左侧 gutter 区域显示断点标记
- 未设置断点：空白（鼠标悬停时显示半透明圆点）
- 已设置断点：红色实心圆点（●）
- 禁用断点：灰色空心圆点（○）
- 条件断点：红色圆点 + 小菱形标记
- 点击 gutter 切换断点（有断点取消，无断点设置）
- 右键 gutter → 菜单：Add Breakpoint / Add Conditional Breakpoint / Add Logpoint

### 当前执行行高亮

- 调试暂停时当前执行行背景为 `#E8720C22`（橙色半透明）
- 行号标记为橙色箭头（►）
- 非当前模块的断点位置显示灰色标记

## 状态管理 (debug-store)

```typescript
interface DebugState {
  sessionId: string | null;
  status: 'idle' | 'running' | 'paused' | 'stopped';
  breakpoints: Breakpoint[];
  variables: Variable[];
  callStack: StackFrame[];
  watches: WatchExpression[];
  activeFrameIndex: number;
  currentLine: { moduleId: string; lineNumber: number } | null;
}
```

## 涉及文件

| 文件 | 说明 |
|------|------|
| `frontend/src/stores/debug-store.ts` | 新建 |
| `frontend/src/components/debug/DebugPanel.tsx` | 新建 |
| `frontend/src/components/debug/BreakpointPanel.tsx` | 新建 |
| `frontend/src/components/debug/VariablesPanel.tsx` | 新建 |
| `frontend/src/components/debug/CallStackPanel.tsx` | 新建 |
| `frontend/src/components/debug/WatchPanel.tsx` | 新建 |
| `frontend/src/components/debug/DebugToolbar.tsx` | 新建 |
| `frontend/src/components/editor/ModuleFullscreenView.tsx` | 修改 |

## 验收标准

- [ ] 点击 gutter 可设置/取消断点，断点列表实时更新
- [ ] Continue/Step Over/Step Into/Step Out 按钮正确控制执行
- [ ] 变量面板显示当前作用域变量，嵌套对象可展开
- [ ] 调用栈面板显示调用链，点击跳转到对应代码
- [ ] Watch 表达式求值正确显示结果
- [ ] 调试暂停时当前执行行高亮（橙色背景 + 行号箭头）
- [ ] 变量值变更时黄色高亮
- [ ] 停止调试后所有 UI 状态正确重置
- [ ] 快捷键（F5/F10/F11/Shift+F11/Shift+F5）正确响应

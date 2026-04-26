## Context

上一轮重构将前端改为四层布局，但引入了几个回归问题。当前代码状态：
- 项目只有创建/选择能力，无删除入口
- `showNewProject` / `showAddModule` 状态在创建完成后未正确重置
- swimlane 固定 200px 高度，节点多时溢出不可见
- ReactFlow Controls 组件可能被 z-index 或样式覆盖遮挡

## Goals / Non-Goals

**Goals:**
- 项目可删除（三点菜单 → 确认 → 调 API → 移除）
- 创建项目/模块后表单立即收起
- 层高度动态适应内容（min 200px，按节点位置自动扩展）
- 画布可自由缩放平移，Controls 可见可用
- 支持在画布空白处双击/拖拽快速添加模块

**Non-Goals:**
- 不做右键上下文菜单（用三点按钮代替）
- 不改后端 API（deleteProject 应已存在）

## Decisions

### D1: 项目删除 — 三点菜单 vs 右键
**选择**: 三点「⋮」按钮弹出下拉菜单（Delete 选项），简单直观。

### D2: 动态层高实现方式
**选择**: 计算每层内节点的最大 y 坐标 + padding，动态设置 swimlane 高度。最小 200px，无上限。

### D3: 模块创建方式
**选择**: 保留侧边栏表单创建（修复 bug），同时在画布工具栏加「+ Module」快捷按钮，点击后在画布中心创建并选中。

### D4: 缩放控件修复
**选择**: 检查 Controls 的 zIndex 和 position，确保不被其他元素覆盖。

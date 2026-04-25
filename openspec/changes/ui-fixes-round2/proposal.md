## Why

四层架构重构后，用户反馈 4 个关键交互问题影响日常使用：项目无法删除、创建输入框不消失、画布缩放异常、模块创建体验差。需要快速修复这些可用性问题。

## What Changes

- **项目操作增强**：项目列表项添加「⋮」三点菜单，支持删除项目；修复创建后输入框不消失的 bug
- **画布自由缩放**：移除固定 swimlane 高度限制，层区域随内容动态扩展；确保 ReactFlow 缩放/平移控件正常工作
- **画布拖拽创建模块**：在画布上通过拖拽或点击添加模块，替代侧边栏表单式创建；模块创建后自动定位到可视区域
- **缩放控件修复**：修复 ReactFlow Controls（放大/缩小/fitView）功能

## Capabilities

### New Capabilities
- `project-actions`: 项目列表的三点菜单（删除）+ 创建流程修复
- `canvas-interaction`: 自由缩放/平移 + 动态层高 + 拖拽创建模块
- `viewport-controls`: ReactFlow 缩放控件修复

## Impact

- App.tsx — 项目菜单 + 创建逻辑
- NodeEditor.tsx — 拖拽创建 + 层动态高度 + 控件修复
- editor-store.ts — 删除项目方法
- project-store.ts — deleteProject API

## 1. 项目操作修复 (Project Actions)

- [x] 1.1 App.tsx — 项目列表项添加三点「⋮」菜单按钮，点击弹出 Delete 选项
- [x] 1.2 App.tsx — 实现删除项目逻辑：确认弹窗 → 调用 API → 从列表移除 → 清空当前选中
- [x] 1.3 App.tsx / project-store.ts — 添加 deleteProject 方法到 store 和 api client
- [x] 1.4 App.tsx — 修复创建项目后输入框不消失的 bug（确保 showNewProject = false + 清空输入 + try/catch）

## 2. 画布交互改进 (Canvas Interaction)

- [x] 2.1 NodeEditor.tsx — 移除固定 SWIMLANE_HEIGHT，改为根据节点位置动态计算每层高度（min 200px）
- [x] 2.2 NodeEditor.tsx — 工具栏添加「+ Module」快捷按钮，在视口中心创建新模块
- [x] 2.3 App.tsx — 修复侧边栏创建模块后表单不收起的 bug（showAddModule = false + 清空输入 + autoFocus）
- [x] 2.4 editor-store.ts — 添加 quickAddModule 方法（在指定位置创建默认模块并自动选中）

## 3. 视口控件修复 (Viewport Controls)

- [x] 3.1 NodeEditor.tsx — 修复 ReactFlow Controls 的 z-index (zIndex:10) + position: bottom-left + boxShadow 确保可见
- [x] 3.2 NodeEditor.tsx — 设置 minZoom=0.1, maxZoom=2，验证放大/缩小/fitView 功能正常工作

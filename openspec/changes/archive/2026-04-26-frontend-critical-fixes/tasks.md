## 1. Store 接口修复

- [ ] 1.1 在 `editor-store.ts` 的 `EditorState` 接口中添加 `quickAddModule` 方法声明
- [ ] 1.2 在 `editor-store.ts` 中将 `previousViewMode` 替换为 `navigationStack: ViewMode[]` 数组，更新 `enterView`/`exitView` 逻辑
- [ ] 1.3 在 `editor-store.ts` 中添加 `error: string | null` 状态字段和 `clearError` 方法
- [ ] 1.4 在 `editor-store.ts` 的 `loadProject` 中添加 try/catch 错误处理，失败时设置 error 状态
- [ ] 1.5 在 `editor-store.ts` 中添加 `layerLayoutDone: Set<string>` 状态，用于跟踪已执行自动布局的层

## 2. 诊断汇总修复

- [ ] 2.1 在 `lsp-diagnostics-store.ts` 中添加 `getGlobalSummary()` 方法，聚合所有模块的诊断信息
- [ ] 2.2 修改 `StatusBar.tsx` 使用 `getGlobalSummary()` 替代错误的 `getSummary()` 调用
- [ ] 2.3 在 StatusBar 中添加 LSP 未连接状态提示

## 3. 项目管理增强

- [ ] 3.1 在 `project-store.ts` 的 `ProjectState` 接口中添加 `deleteProject` 方法声明
- [ ] 3.2 在 `project-store.ts` 中添加 `closeProject` 方法，清除 `currentProject` 并重置 editor-store 状态
- [ ] 3.3 修改 `WelcomePage.tsx` 的 `handleOpenProject` 添加 try/catch 错误处理
- [ ] 3.4 在 `ProjectShell.tsx` 顶栏添加应用名称/图标按钮，点击调用 `closeProject`

## 4. 模块编辑器修复

- [ ] 4.1 修改 `ModuleFullscreenView.tsx` 的 `codeMap` 初始化逻辑，仅在不存在的 key 上创建条目
- [ ] 4.2 在 `ModuleFullscreenView.tsx` 添加 useEffect cleanup 清除所有 debounce 定时器
- [ ] 4.3 修改 `ModuleFullscreenView.tsx` 空状态返回：添加占位提示界面替代 `null`
- [ ] 4.4 修改 `ModuleInspector.tsx` 将 `layerAccent` 应用到标签栏下划线颜色
- [ ] 4.5 修改 `ModuleFullscreenView.tsx` 的 VS Code URI 打开方式，去掉 `_self` 参数

## 5. 视觉编辑器优化

- [ ] 5.1 修改 `LayerDetailView.tsx` 的 autoLayout useEffect，添加 `layerLayoutDone` 检查条件
- [ ] 5.2 为 `editor-store.ts` 的 `updateNodePosition` 添加 `.catch()` 错误处理

## 6. 死代码清理

- [ ] 6.1 删除 `frontend/src/pages/MainProjectView.tsx`
- [ ] 6.2 删除 `frontend/src/pages/ModuleEditor.tsx`
- [ ] 6.3 删除 `frontend/src/pages/LayerEditor.tsx`
- [ ] 6.4 检查这三个文件的 import 引用并清理所有相关导入

## 7. 验证

- [ ] 7.1 运行 TypeScript 编译检查，确保无类型错误
- [ ] 7.2 验证导航流程：overview → layer → module → 逐层返回
- [ ] 7.3 验证 StatusBar 诊断显示正确
- [ ] 7.4 验证项目关闭和切换功能
- [ ] 7.5 验证模块编辑器空状态显示占位提示

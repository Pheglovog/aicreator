## Context

AICreator 前端基于 React + Zustand + ReactFlow 构建，使用 ProjectShell 作为主入口，包含 WelcomePage（项目管理）和 ProjectShell（编辑器）两个顶级视图。当前导航依赖 `editor-store` 中的 `viewMode`/`previousViewMode` 状态对，仅支持一层回退。诊断功能通过 `lsp-diagnostics-store` 提供，StatusBar 组件消费其 `getSummary()` 方法。

关键约束：
- Zustand store 方法签名必须与接口声明一致
- ReactFlow 节点变更需要自定义 handler
- SSE 流式 AI 生成使用 fetch + ReadableStream，无 EventSource
- 项目状态由 `project-store` 管理，编辑器状态由 `editor-store` 管理

## Goals / Non-Goals

**Goals:**
- 修复所有导致功能不可用的 Critical/High 级别缺陷
- 提升导航一致性：多层视图间前进后退状态正确
- 添加项目关闭能力，消除"打开后无法返回"的死胡同
- 为关键异步操作添加错误处理和用户反馈
- 清理死代码，减少维护负担

**Non-Goals:**
- 不重构整体架构或状态管理模式
- 不修改后端 API 契约
- 不引入新的 UI 库或依赖
- 不修改 AI 生成流程本身
- 不处理 LOW 级别问题（CSS 双系统、watch ID 碰撞等）

## Decisions

### D1: 导航栈使用数组而非单一 previousViewMode

**选择**：在 `editor-store` 中用 `navigationStack: ViewMode[]` 替代 `previousViewMode: ViewMode`

**理由**：当前单变量方案在 `overview → layer → module` 路径下，从 module 返回 layer 后 `previousViewMode` 被设为 `overview`，再次返回虽然结果正确但逻辑脆弱。数组栈天然支持任意深度回退，且代码更清晰。

**替代方案**：保持单变量但清理附属状态——复杂度相当但可维护性更差。

### D2: 全局诊断汇总而非模块级汇总

**选择**：在 `lsp-diagnostics-store` 添加 `getGlobalSummary()` 方法，聚合所有模块的诊断信息

**理由**：StatusBar 显示的是项目整体状态，不绑定单个模块。添加新方法比修改 `getSummary` 签名更安全，不影响其他消费者。

### D3: 错误处理使用 store 级 error 状态 + toast 通知

**选择**：在 `editor-store` 和 `project-store` 添加 `error: string | null` 状态字段，组件层通过 toast 或 error banner 展示

**理由**：与现有架构一致（Zustand 管理状态），不引入额外依赖。用户可见的错误反馈比 console.error 更好。

### D4: 关闭项目通过 ProjectShell header 按钮

**选择**：在 ProjectShell 顶部栏左侧添加应用图标/名称，点击可返回 WelcomePage

**理由**：符合常见 IDE 布局习惯（类似 VS Code 的首页入口）。`currentProject` 设为 null 即可触发路由切换。

## Risks / Trade-offs

- **导航栈内存增长** → 栈深度通常不超过 3（overview/layer/module），无实际风险。可添加 maxDepth 保护
- **getGlobalSummary 性能** → 模块数量通常 < 50，遍历 Map 开销可忽略。若未来模块上千可加缓存
- **删除死代码文件** → 这三个文件从未被导入，删除无破坏性。但需确认 git 历史可追溯
- **autoLayout 首次标记** → 使用 `layerLayoutDone: Set<string>` 在 store 中记录已布局的层，仅首次自动布局

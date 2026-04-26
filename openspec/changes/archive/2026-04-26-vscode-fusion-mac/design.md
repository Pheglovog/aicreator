## Context

AICreator 是一个 AI 驱动的模块化编程平台，使用 React 19 + Vite 8 + Monaco Editor 作为前端技术栈，Go + SQLite 作为后端。当前 Monaco Editor 仅用于基础语法高亮（`ModuleFullscreenView.tsx` 中），通过 `@monaco-editor/react` 懒加载。

研究文档（`docs/` 目录 4 份报告）已完成详细分析：
- VSCode 采用严格 6 层分层架构，底层组件（editor/Monaco 层）天然独立
- 18 个独立 npm 包可被复用，39% 极易复用，28% 中等难度
- 推荐 A→B→D 渐进式策略，每阶段独立交付价值
- Mac 平台优先（node-pty、delve 等工具在 macOS 上支持最成熟）

当前架构关键触点：
- `@monaco-editor/react` 已安装，`useMonaco()` 可获取完整 Monaco API
- 后端 `file_handler.go` 已有工作区文件同步机制
- 后端 `runtime/` 已有子进程执行框架，可扩展为可调试模式
- `vscode://` URI Protocol 已在 ModuleFullscreenView 中实现

## Goals / Non-Goals

**Goals:**
- Phase A: 将 Monaco Editor 从基础编辑器升级为专业编辑体验（主题、Diff、Minimap、Snippets、多 Tab、Search）
- Phase B: 接入 LSP 获得 IDE 级智能（IntelliSense、诊断、跳转、重命名、悬停）
- Phase D: 引入 DAP 调试能力（断点、变量监视、调用栈、Pipeline 逐模块调试）
- 所有阶段保持 AICreator 核心价值不变（可视化编排 + AI 生成 + 运行时）
- Mac 平台优先，确保 gopls/tsserver/pylsp/delve/debugpy 正常工作
- 渐进式交付，每个阶段独立可验证

**Non-Goals:**
- 不实现 VSCode 扩展（Phase C，可作为后续工作）
- 不实现 Code Server/OpenVSCode Server 嵌入
- 不修改 VSCode 源码
- 不支持移动端
- 不在本阶段实现 Windows/Linux 特定适配（架构上预留即可）
- 不实现 Extension Host 或扩展市场
- 不实现 Git/SCM 集成
- 不实现终端集成（xterm.js，可作为后续工作）

## Decisions

### 1. LSP Server 部署方式：后端代理模式

**决定**: 在 Go 后端新增 LSP Proxy 模块，统一管理语言服务器进程，前端通过 WebSocket 通信。

**理由**:
- 与现有 Go 后端架构一致，无需引入新的进程管理机制
- 后端可统一管理 LS 生命周期（启动、健康检查、重启、资源回收）
- 前端通过 WebSocket 连接，与 SSE 流式生成模式相似，技术栈一致
- 用户无需自行安装语言服务器

**替代方案**:
- 客户端启动（WebAssembly/Service Worker）→ 性能差、复杂度高
- 用户自备 LS → 降低易用性

### 2. Virtual File System：内存 VFS + LSP 协议推送

**决定**: 不在磁盘创建临时文件，直接通过 LSP 的 `textDocument/didOpen`/`textDocument/didChange` 将 SQLite 中的模块代码推送给 LS。

**理由**:
- 无文件同步冲突
- 无临时文件清理问题
- LSP 协议原生支持虚拟文档
- 模块代码量小（单文件），内存开销可忽略

**替代方案**:
- 磁盘同步（写入 `.aicreator-workspace/`）→ 需处理同步冲突、性能较差
- 混合模式 → 增加复杂度，当前规模无必要

### 3. WebSocket 通信协议

**决定**: 前端通过 WebSocket 连接后端 LSP/DAP Proxy，后端通过 stdio/socket 连接实际的 LS/DA 进程。

**理由**:
- Monaco Editor 在浏览器中运行，无法直接与本地进程通信
- WebSocket 双向通信天然适配 JSON-RPC 协议（LSP 和 DAP 都基于 JSON-RPC）
- 后端作为中间代理可进行协议转换、权限控制、资源管理

### 4. 多文件 Tab 编辑策略

**决定**: 在 ModuleFullscreenView 左侧实现 Tab 栏，每个 Tab 对应一个模块的代码文件。切换 Tab 时切换 Monaco Model（而非销毁/重建 Editor 实例）。

**理由**:
- Monaco 原生支持多 Model 切换，无需销毁重建，性能最优
- 每个 Model 独立维护 undo 栈、光标位置、滚动位置
- 与 LSP 集成时，每个 Model 绑定独立的 Language Id 和 URI

### 5. DAP 断点行号映射

**决定**: 在后端 DAP Proxy 中实现行号映射器，记录 harness 模板的头部行数，自动偏移断点位置。

**理由**:
- 模块代码被 harness 模板包裹后执行，用户设置的断点行号需要映射
- 映射逻辑放在后端，前端无需感知 harness 细节
- 映射器可基于 harness 模板的结构化分析自动计算偏移量

### 6. Mac-first 平台策略

**决定**: 优先确保 macOS 上所有功能正常工作，架构上不引入 Mac 特定代码，但测试和验证以 Mac 为主。

**理由**:
- Mac 是主要开发平台
- gopls、tsserver、pylsp、delve、debugpy 在 macOS 上支持最成熟
- Go 的交叉编译特性和 Node.js 的跨平台性确保后续扩展成本低
- Windows/Linux 差异主要在进程管理细节，可在后续迭代中处理

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    AICreator Frontend (React)                │
│                                                              │
│  ModuleFullscreenView                                        │
│  ┌───────────────────────────────┐  ┌─────────────────────┐  │
│  │ Monaco Editor                  │  │ Inspector Panel     │  │
│  │  · 多 Tab（多 Model 切换）     │  │  · Schema/Tests/IO  │  │
│  │  · 自定义 Dark-Orange 主题     │  │  · Metrics/Context  │  │
│  │  · Diff Editor（AI 对比）      │  └─────────────────────┘  │
│  │  · LSP 装饰（诊断波浪线）      │                           │
│  │  · 断点标记（gutter）          │  ┌─────────────────────┐  │
│  │  · Minimap / Search           │  │ Debug Panel (新增)   │  │
│  └───────────┬───────────────────┘  │  · 断点列表          │  │
│              │                       │  · 变量监视          │  │
│  ┌───────────▼───────────────────┐  │  · 调用栈            │  │
│  │ LSP Client (monaco-langclient)│  │  · 执行控制          │  │
│  └───────────┬───────────────────┘  └──────────┬──────────┘  │
│              │ WebSocket                        │ WebSocket    │
└──────────────┼──────────────────────────────────┼─────────────┘
               │                                  │
┌──────────────▼──────────────────────────────────▼─────────────┐
│                     AICreator Backend (Go)                      │
│                                                                 │
│  ┌─────────────────────────┐  ┌──────────────────────────────┐ │
│  │ LSP Proxy (新增)         │  │ DAP Proxy (新增)              │ │
│  │  · 管理 LS 进程生命周期  │  │  · 管理 DA 进程生命周期       │ │
│  │  · WebSocket ↔ stdio    │  │  · WebSocket ↔ stdio/socket  │ │
│  │  · VFS 代码推送          │  │  · 断点行号映射              │ │
│  └──────────┬──────────────┘  └──────────┬───────────────────┘ │
│             │ stdio                       │ stdio/socket        │
│  ┌──────────▼──────────────┐  ┌──────────▼───────────────────┐ │
│  │ Language Servers         │  │ Debug Adapters               │ │
│  │  · gopls (Go)           │  │  · delve (Go)                │ │
│  │  · tsserver (TypeScript)│  │  · node --inspect (TS)       │ │
│  │  · pylsp (Python)       │  │  · debugpy (Python)          │ │
│  └─────────────────────────┘  └──────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

## Risks / Trade-offs

- **[LSP 进程管理]** 每种语言的 LS 进程需要独立管理，资源占用和崩溃恢复需考虑 → 采用后端统一管理 + 健康检查 + 自动重启
- **[VFS 局限]** 内存 VFS 意味着 LS 无法访问项目的其他文件（如 go.mod、tsconfig.json）→ 可通过 workspace configuration 补偿，或对关键配置文件使用磁盘缓存
- **[DAP 行号映射]** harness 模板变化会导致映射失效 → 映射器与模板版本绑定，模板变更时自动重新计算
- **[包体积]** LSP 相关新增依赖 ~5MB → Monaco 已在项目中，新增部分可接受
- **[AI 诊断冲突]** AI 生成代码时 LSP 诊断可能产生大量临时错误 → 生成期间暂停诊断推送，生成完成后触发一次完整诊断
- **[Mac 特定]** delve 在 Mac 上需要 sudo 或开发者模式 → 使用 `dlv dap` 模式（Go 1.21+ 默认支持），避免权限问题

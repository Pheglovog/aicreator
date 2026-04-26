## Why

AICreator 当前是一个 Web 应用（React + Go 后端），用户必须通过浏览器访问。但目标用户是开发者，他们需要一个**本地桌面 IDE**——具备原生窗口、文件系统访问、终端、macOS 原生集成等能力。研究文档（`docs/`）分析了 5 种融合方案，已实现 Phase A→B→D（Monaco 增强 + LSP + DAP）。现在需要进一步：将 AICreator 打包为独立桌面应用，并逐步融合 VSCode 能力，最终形成 AI-Native 本地 IDE。

**平台策略**: 当前优先 Mac 版本（macOS），后续再扩展 Windows/Linux。

## What Changes

- **Phase 1 — Electron 桌面壳**: 创建 Electron 主进程，将现有 React 前端加载到 BrowserWindow，Go 后端作为子进程启动，实现 macOS 原生菜单、Dock 图标、窗口管理
- **Phase 2 — 文件系统桥接**: 模块代码从纯 SQLite 存储升级为磁盘文件双向同步，支持外部编辑器修改后自动更新，文件变更监听（fsevents）
- **Phase 3 — 终端集成**: 集成 xterm.js + node-pty，在 AICreator 内嵌入终端面板，支持模块运行输出、Pipeline 执行日志、交互式 shell
- **Phase 4 — VSCode 扩展**: 开发 VSCode 扩展，将 AICreator 的可视化模块编辑器嵌入 VSCode Webview 面板，集成命令面板、侧边栏、文件系统 Provider
- **Phase 5 — Code-OSS Fork**: Fork VSCode 开源版本（Code-OSS），修改 workbench 添加 AICreator 原生面板，自定义构建流程产出 AICreator IDE 安装包

## Capabilities

### New Capabilities

- `electron-shell`: Electron 桌面应用壳，管理主进程/渲染进程生命周期，Go 后端子进程启停，窗口状态持久化，macOS 原生菜单和 Dock 集成
- `file-system-bridge`: 模块代码磁盘文件双向同步，文件变更监听（fsevents/FSWatch），冲突解决策略，工作区目录管理
- `integrated-terminal`: 基于 xterm.js + node-pty 的集成终端面板，支持多终端 Tab、模块运行输出、Pipeline 日志流、交互式 shell
- `vscode-extension`: VSCode 扩展，Webview 面板嵌入 AICreator React 应用，命令面板集成，侧边栏模块树，FileSystemProvider 桥接
- `code-oss-fork`: Fork Code-OSS 源码，自定义 workbench 布局集成 AICreator 面板，自定义品牌和构建流程

### Modified Capabilities

- `module-runtime`: 运行时从子进程 exec 升级为集成终端内的进程管理，支持交互式输入和长时间运行
- `ai-generation`: AI 生成结果同步写入磁盘文件（当前仅写入 DB），触发文件系统监听更新
- `lsp-proxy`: LSP 代理扩展为支持从磁盘文件直接启动（而非仅内存 VFS），兼容 VSCode 扩展场景
- `dap-debug`: DAP 调试从 WebSocket 代理扩展为支持 stdio 直连模式（VSCode 扩展场景）

## Impact

- **新增 `desktop/` 目录**: Electron 主进程代码、打包配置、macOS 资源文件
- **新增 `extension/` 目录**: VSCode 扩展项目（TypeScript + Webview）
- **新增 `fork/` 目录**: Code-OSS fork 定制脚本和补丁
- **后端 `internal/`**: 新增 `filesystem` 子包（文件同步）、`terminal` 子包（终端会话管理）
- **前端 `src/`**: 新增 `components/terminal/`（终端面板组件）、`stores/terminal-store.ts`
- **构建流程**: 新增 Electron 打包脚本（electron-builder）、VSCode 扩展打包（vsce）、Code-OSS 构建脚本
- **依赖**: electron、electron-builder、xterm、xterm-addon-fit、node-pty、@vscode/vsce、fsevents (macOS)

## Research References

- `docs/integration-proposals.md` — 5 种融合方案详细设计
- `docs/vscode-integration-report.md` — 综合可行性研究
- `docs/vscode-architecture-analysis.md` — VSCode 源码架构与可复用组件
- `docs/architecture-analysis.md` — AICreator 架构分析
- `vscode/` — VSCode 源码仓库（git@github.com:microsoft/vscode.git）

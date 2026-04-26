# VSCode 融合本地 IDE — 任务清单

> 平台: macOS 优先
> 研究基础: `docs/` 目录下的 4 份分析报告
> 前置条件: Phase A→B→D 已完成（Monaco 增强 + LSP + DAP）

---

## Phase 1: Electron 桌面壳（Mac）

### 1.1 项目初始化

- [ ] 创建 `desktop/` 目录，初始化 Electron 项目结构
  - `desktop/main.ts` — Electron 主进程入口
  - `desktop/preload.ts` — 预加载脚本（安全桥接）
  - `desktop/tsconfig.json` — TypeScript 配置
  - `desktop/package.json` — electron、electron-builder 依赖
- [ ] 配置 `electron-builder` macOS 打包
  - `desktop/electron-builder.yml` — macOS dmg/pkg 配置
  - 应用图标（`.icns` 格式）
  - `Info.plist` 自定义（应用名、版本、权限声明）
  - 代码签名占位（开发阶段跳过）

### 1.2 主进程与 Go 后端管理

- [ ] 实现 Go 后端子进程生命周期管理
  - 启动时 `child_process.spawn` 启动 Go server
  - 监听 stdout/stderr 输出
  - 等待 health check（`GET /api/v1/settings` 200）后再加载前端
  - 退出时优雅终止 Go 进程（SIGTERM → 3s 超时 → SIGKILL）
- [ ] 实现窗口状态持久化
  - 窗口位置、尺寸保存到 `electron-store`
  - 关闭时记住状态，启动时恢复
  - 支持 macOS 原生全屏

### 1.3 macOS 原生集成

- [ ] 实现应用菜单
  - AICreator 菜单：About、Preferences、Quit
  - File 菜单：New Project、Open Project、Save
  - Edit 菜单：Undo、Redo、Cut、Copy、Paste
  - View 菜单：Toggle Sidebar、Toggle Terminal、Zoom In/Out
  - Module 菜单：Generate Code、Run、Debug、AI Chat
  - Window 菜单：Minimize、Zoom、Close
- [ ] 实现 Dock 集成
  - 自定义 Dock 图标
  - 运行中 Pipeline 的 Dock 徽章（badge）
  - 最近打开项目列表（recent documents）

### 1.4 IPC 通信与安全

- [ ] 实现 preload → renderer 安全桥接
  - `window.aicreator` API 暴露：`getVersion()`、`openExternal()`、`showSaveDialog()`
  - 禁用 `nodeIntegration`，启用 `contextIsolation`
  - CSP 策略配置
- [ ] 实现渲染进程与主进程 IPC 通道
  - `backend:status` — Go 后端健康状态查询
  - `backend:restart` — 重启 Go 后端
  - `shell:openExternal` — 打开外部链接
  - `app:getVersion` — 获取应用版本
  - `dialog:save` / `dialog:open` — 原生文件对话框

### 1.5 开发与构建流程

- [ ] 配置开发模式双进程启动
  - `npm run dev` — 同时启动 Vite dev server + Electron（热重载）
  - `npm run dev:backend` — 仅启动 Go 后端
  - `npm run dev:electron` — 仅启动 Electron
- [ ] 配置生产构建流程
  - `npm run build:frontend` — Vite 构建到 `desktop/dist/`
  - `npm run build:backend` — Go 编译为 `aicreator-server` 二进制
  - `npm run build:mac` — electron-builder 打包为 `.dmg`
- [ ] 编写 Mac 开发环境设置文档
  - Xcode Command Line Tools 要求
  - Go 安装与版本要求
  - Node.js 版本要求
  - `npm run setup` 自动化脚本

---

## Phase 2: 文件系统桥接

### 2.1 磁盘文件同步引擎

- [ ] 实现模块代码 → 磁盘文件写入
  - `backend/internal/filesync/sync.go` — 文件同步引擎
  - 工作区目录结构：`~/.aicreator-workspace/<project>/<module>/<filename>`
  - 文件命名规则：`<module-name>.<ext>`（Go=.go, TS=.ts, Python=.py）
  - 写入时自动创建目录
- [ ] 实现磁盘文件 → 模块代码回读
  - 文件变更时解析并更新 SQLite 中的 `implementation_code`
  - 保留 DB 中的其他字段不变（schema、test_status 等）
  - 冲突检测：时间戳比较，last-write-wins 策略

### 2.2 文件变更监听

- [ ] 实现后端文件监听服务
  - `backend/internal/filesync/watcher.go` — 基于 `fsnotify` 的文件监听
  - 监听工作区目录的 `.go`、`.ts`、`.py` 文件变更
  - 变更事件 → 读取文件内容 → 更新 DB → 通知前端（WebSocket/SSE）
- [ ] 实现前端文件变更响应
  - 收到文件变更通知后刷新 Monaco Editor 内容
  - 处理并发编辑冲突（外部编辑器 vs Monaco 编辑）
  - 显示"文件已被外部修改"提示

### 2.3 工作区管理

- [ ] 实现工作区 API 端点
  - `POST /api/v1/workspace/sync` — 手动触发全量同步
  - `GET /api/v1/workspace/status` — 查看同步状态
  - `POST /api/v1/workspace/watch/start` — 启动文件监听
  - `POST /api/v1/workspace/watch/stop` — 停止文件监听
- [ ] 实现项目级工作区初始化
  - 创建项目时自动生成工作区目录和 `go.mod`/`tsconfig.json`/`requirements.txt`
  - 模块依赖图 → import 语句自动生成
  - 删除项目时清理工作区目录（可选）

---

## Phase 3: 终端集成

### 3.1 后端终端会话管理

- [ ] 实现终端会话管理器
  - `backend/internal/terminal/session.go` — 终端会话 CRUD
  - 每个会话绑定一个 PTY（伪终端）进程
  - 会话生命周期：创建 → 连接 → 断开 → 超时清理
  - 支持 bash/zsh shell 自动检测
- [ ] 实现终端 WebSocket 端点
  - `GET /api/v1/terminal/ws` — 终端 WebSocket 连接
  - 输入/输出双向流传输
  - 终端尺寸变更通知（resize 事件）

### 3.2 前端终端面板

- [ ] 集成 xterm.js 终端组件
  - `frontend/src/components/terminal/TerminalPanel.tsx` — 终端面板容器
  - xterm.js + xterm-addon-fit 自适应尺寸
  - 暗色主题匹配 AICreator 设计系统
  - 支持多终端 Tab（`+` 按钮新建）
- [ ] 创建终端状态管理
  - `frontend/src/stores/terminal-store.ts` — Zustand store
  - 管理 Tab 列表、活跃 Tab、连接状态
  - 终端输出日志缓存
- [ ] 实现终端交互功能
  - 复制/粘贴 支持
  - 字体大小调整
  - 清屏
  - 终端输出搜索（Ctrl+F）

### 3.3 模块运行与终端集成

- [ ] 模块运行输出重定向到终端
  - 运行模块时在终端中执行（替代当前的 JSON-over-stdio 静默执行）
  - 实时显示 stdout/stderr
  - 保留 JSON 结果解析用于 Inspector 展示
- [ ] Pipeline 执行可视化
  - Pipeline 运行时自动打开终端面板
  - 显示每个模块的执行日志（带颜色区分）
  - 支持中止运行中的 Pipeline

---

## Phase 4: VSCode 扩展

### 4.1 扩展项目初始化

- [ ] 创建 VSCode 扩展项目
  - `extension/` 目录，`yo code` 脚手架或手动创建
  - `extension/package.json` — 扩展清单（contributes、activationEvents）
  - `extension/tsconfig.json` — TypeScript 配置
  - `extension/.vscodeignore` — 打包排除
- [ ] 配置扩展清单
  - `activationEvents: ["onCommand:aicreator.open", "onView:aicreator-modules"]`
  - `contributes.commands` — 注册命令
  - `contributes.viewsContainers` — 侧边栏 AICreator 图标
  - `contributes.views` — 模块树视图
  - `contributes.menus` — 编辑器上下文菜单

### 4.2 AICreator Webview 面板

- [ ] 实现 Webview 面板
  - `extension/src/panels/AICreatorPanel.ts` — Webview 面板管理器
  - 加载 AICreator React 应用（打包后的 dist/）
  - Webview ↔ 扩展主机 消息桥接
  - 面板状态保持（切换 Tab 不丢失）
- [ ] 实现 React 应用 Webview 适配
  - 检测 `acquireVsCodeApi()` 环境
  - 替换 HTTP API 调用为 `postMessage` 通信
  - VSCode 主题适配（CSS 变量映射）
  - 移除浏览器特有 API 依赖（如 `window.open`）

### 4.3 文件系统与命令集成

- [ ] 实现 FileSystemProvider
  - `extension/src/providers/AICreatorFS.ts` — 自定义文件系统
  - URI scheme: `aicreator:///modules/<id>/<filename>`
  - 读写操作 → Go 后端 API 调用
  - 文件变更事件 → 更新模块代码
- [ ] 实现命令面板集成
  - `AICreator: Open Visual Editor` — 打开 Webview 面板
  - `AICreator: Generate Code` — 触发 AI 生成
  - `AICreator: Run Module` — 运行当前模块
  - `AICreator: Debug Module` — 启动 DAP 调试
  - `AICreator: Create Module` — 创建新模块
  - `AICreator: Show Pipeline` — 打开 Pipeline 视图

### 4.4 侧边栏与状态栏

- [ ] 实现模块树视图
  - `extension/src/providers/ModuleTreeProvider.ts` — TreeDataProvider
  - 四层架构分组：Controller → UseCase → Domain → Infra
  - 节点图标按语言区分（Go/TS/Python）
  - 点击节点 → 打开模块代码文件
  - 右键菜单：Generate、Run、Test、Delete
- [ ] 实现状态栏集成
  - AI 连接状态指示器
  - LSP 诊断摘要（错误/警告计数）
  - 当前活跃模块信息
  - Pipeline 执行状态

### 4.5 扩展打包与发布

- [ ] 配置扩展构建流程
  - `npm run compile` — TypeScript 编译
  - `npm run package` — vsce 打包为 `.vsix`
  - React 应用预构建集成到扩展资源
- [ ] 编写扩展使用文档
  - 安装说明（`.vsix` 手动安装）
  - 配置项说明（API URL、AI Backend 选择）
  - 功能演示截图/动图

---

## Phase 5: Code-OSS Fork（VSCode 源码定制）

### 5.1 Fork 环境搭建

- [ ] 建立 Code-OSS fork 管理流程
  - `fork/` 目录存放定制脚本和补丁
  - 上游同步脚本（定期 merge microsoft/vscode 更新）
  - 构建依赖安装文档（`fork/docs/build-setup.md`）
- [ ] 验证 Code-OSS 构建流程
  - macOS 构建环境配置（Node.js、Yarn、Python、JDK）
  - `yarn` 依赖安装
  - `yarn compile` 编译验证
  - `yarn electron` 启动验证

### 5.2 Workbench 定制

- [ ] 在 workbench 注册 AICreator 侧边栏面板
  - `src/vs/workbench/contrib/aicreator/` — 新增贡献点
  - 侧边栏图标注册（AICreator 品牌图标）
  - 面板容器定义（ViewContainer）
  - 注册到 activity bar
- [ ] 实现 AICreator WebView 面板嵌入
  - 复用 Phase 4 的 React 应用（通过 iframe/Webview 嵌入）
  - 与 workbench 的主题系统集成
  - 与 workbench 的命令系统集成
  - 与 workbench 的状态栏集成
- [ ] 实现模块可视化编辑器面板
  - 在 workbench 编辑区域添加 ReactFlow 画布视图
  - 注册自定义编辑器（`CustomEditorInput`）
  - 节点图 → 代码文件双向同步

### 5.3 AI 能力集成

- [ ] 在 workbench 命令面板中注册 AI 命令
  - `AI: Generate Module Code` — 触发 AI 生成
  - `AI: Generate Tests` — 触发测试生成
  - `AI: Explain Module` — AI 解释模块代码
  - `AI: Refactor Module` — AI 重构建议
- [ ] 实现 AI 生成结果面板
  - 内联 Diff 视图（对比生成前后代码）
  - Accept/Reject 操作按钮
  - 生成进度通知

### 5.4 品牌定制与构建

- [ ] 品牌替换
  - 应用名称：AICreator IDE
  - 图标替换（`.icns`、`.ico`、`.png`）
  - About 对话框自定义
  - 欢迎页面替换为 AICreator 引导页
  - 移除遥测和微软品牌（符合 MIT 许可要求）
- [ ] 配置自定义构建流程
  - `fork/scripts/build-mac.sh` — macOS 构建脚本
  - 产品配置：`product.json` 自定义（name、version、updateUrl）
  - DMG/PKG 打包配置
  - 自动更新服务器配置占位
- [ ] 端到端构建验证
  - 从源码构建完整 Mac 应用
  - 启动验证：所有 AICreator 面板可访问
  - 功能验证：AI 生成、模块运行、Pipeline 执行
  - 性能验证：启动时间 < 5s、编辑器响应流畅

---

## 跨阶段任务

### 测试与质量

- [ ] Phase 1 测试：Electron 主进程单元测试 + 应用启动集成测试
- [ ] Phase 2 测试：文件同步引擎单元测试 + 文件监听集成测试
- [ ] Phase 3 测试：终端会话管理测试 + WebSocket 通信测试
- [ ] Phase 4 测试：VSCode 扩展单元测试 + Webview 集成测试
- [ ] Phase 5 测试：Code-OSS 构建冒烟测试 + 端到端功能测试

### 文档

- [ ] 更新 README：项目新增的桌面应用/扩展/Fork 架构说明
- [ ] 架构文档更新：Electron 进程模型、文件同步流程、终端架构图
- [ ] 用户指南：Mac 桌面应用安装和使用指南
- [ ] 开发者指南：扩展开发和 Fork 定制流程

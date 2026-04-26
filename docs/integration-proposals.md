# VSCode 融合 AICreator 方案提案

> **报告日期**: 2026-04-26
> **相关文档**: [AICreator 架构分析](./architecture-analysis.md) | [VSCode 架构分析](./vscode-architecture-analysis.md)

---

## 一、融合目标

将 VSCode 的核心能力（编辑器智能、语言服务、调试能力）融入 AICreator 的 AI 驱动模块化编程平台中，使 AICreator 从"可视化编排 + 基础代码编辑"升级为"**AI 辅助的完整 IDE**"。

**不改变 AICreator 的核心价值主张**: 可视化模块编排 + AI 代码生成 + 多语言运行时。VSCode 能力作为增强层叠加。

---

## 二、五种融合方案

### 方案 A: Monaco Editor 深度增强（渐进式）

#### 描述

在现有 `@monaco-editor/react` 基础上，逐步启用 Monaco 的高级 API，无需引入新的架构依赖。

#### 架构

```
┌─────────────────────────────────────┐
│           AICreator Frontend         │
│                                      │
│  ModuleFullscreenView                │
│  ┌───────────────────────────────┐   │
│  │   Monaco Editor（现有）        │   │
│  │   + 自定义主题（Dark-Orange）  │   │
│  │   + Diff Editor（AI 生成对比） │   │
│  │   + Minimap                   │   │
│  │   + 代码片段/Snippets         │   │
│  │   + 多文件 Tab 编辑           │   │
│  └───────────────────────────────┘   │
│  ┌───────────────────────────────┐   │
│  │   Inspector Panel（不变）      │   │
│  └───────────────────────────────┘   │
└─────────────────────────────────────┘
```

#### 具体实施步骤

| 步骤 | 内容 | 工作量 | 收益 |
|------|------|--------|------|
| A1 | 启用 Minimap | 10 分钟 | 代码全局视图 |
| A2 | 注册自定义 Dark-Orange 主题 | 1 小时 | UI 一致性 |
| A3 | 接入 Diff Editor 对比 AI 生成前后差异 | 半天 | 变更审查 |
| A4 | 注册语言 Snippets（Go/TS/Python 常用模板） | 半天 | 编码效率 |
| A5 | 实现多文件 Tab 编辑（参考模块代码 + harness 模板） | 1-2 天 | 上下文感知 |
| A6 | 接入 Search/Replace（Monaco 内置） | 2 小时 | 代码导航 |

#### 优点
- **零风险**: 不改变现有架构，纯增量增强
- **即时见效**: 每步独立交付可见价值
- **无新依赖**: 仅使用已有 Monaco API
- **包体积可控**: Monaco 已在项目中

#### 缺点
- **天花板明显**: 无法获得 LSP 级别的智能提示
- **诊断能力有限**: 无法做类型检查、编译错误高亮
- **调试能力缺失**: 无法接入 DAP 调试

#### 适用场景
- 短期快速改进用户体验
- 团队资源有限时的最佳起点
- 作为后续深度集成的铺垫

---

### 方案 B: Monaco + LSP 语言服务（IDE 级体验）

#### 描述

通过 `monaco-languageclient` 桥接库，将 LSP 语言服务器（gopls、typescript-language-server、pylsp 等）接入 Monaco Editor，获得 VSCode 级别的智能编程体验。

#### 架构

```
┌──────────────────────────────────────────────────┐
│                  AICreator Frontend               │
│                                                   │
│  ModuleFullscreenView                             │
│  ┌─────────────────────┐    ┌──────────────────┐  │
│  │   Monaco Editor     │◄──►│ LSP Client       │  │
│  │   (语法高亮+编辑)     │    │ (monaco-langclient)│  │
│  └─────────────────────┘    └────────┬─────────┘  │
│                                     │ JSON-RPC     │
│                          ┌──────────▼──────────┐   │
│                          │  Language Server     │   │
│                          │  (独立进程)          │   │
│                          │  · gopls (Go)        │   │
│                          │  · tsserver (TS)      │   │
│                          │  · pylsp/pyright (Py) │   │
│                          └─────────────────────┘   │
└──────────────────────────────────────────────────┘
```

#### 具体实施步骤

| 步骤 | 内容 | 工作量 | 说明 |
|------|------|--------|------|
| B1 | 安装 monaco-languageclient + vscode-languageserver | 1 小时 | npm install |
| B2 | 实现 LSP Client 管理器（启动/重启/停止生命周期） | 1-2 天 | 核心基础设施 |
| B3 | 配置 Go 语言支持（gopls） | 1 天 | 首个语言 |
| B4 | 配置 TypeScript 支持（tsserver / typescript-language-server） | 1 天 | 第二语言 |
| B5 | 配置 Python 支持（pylsp 或 pyright） | 1 天 | 第三语言 |
| B6 | 实现 Virtual File System Provider | 1 天 | 让 LS 能读取数据库中的模块代码 |
| B7 | 将 AI 生成的代码变更同步到 LSP | 半天 | 保持诊断信息最新 |

#### 获得的能力

| 能力 | 说明 | 用户价值 |
|------|------|----------|
| **自动补全 (IntelliSense)** | 符号补全、路径补全、导入补全 | 减少打字量 |
| **错误诊断 (Diagnostics)** | 类型错误、未定义变量、编译错误红色波浪线 | 即时反馈 |
| **悬停信息 (Hover)** | 类型签名、文档字符串 | 无需查文档 |
| **跳转定义 (Go to Definition)** | 点击符号跳转到定义位置 | 快速理解代码 |
| **查找引用 (Find References)** | 列出所有使用处 | 安全重构前提 |
| **重命名重构 (Rename)** | 全局符号重命名 | 重构效率 |
| **签名帮助 (Signature Help)** | 函数参数提示 | API 使用辅助 |

#### 优点
- **质的飞跃**: 从"文本编辑器"升级为"智能 IDE"
- **标准协议**: LSP 是业界标准，生态丰富（40+ 语言服务器）
- **渐进式**: 可先接入一种语言，逐步扩展
- **用户熟悉**: VSCode 用户无缝适应

#### 缺点
- **需要管理外部进程**: 每种语言需要对应的语言服务器进程
- **初始化延迟**: LSP Server 启动和索引需要 1-3 秒
- **Virtual FileSystem 复杂性**: 模块代码存储在 SQLite 中，需要实现 VFS 适配器
- **前端复杂度增加**: LSP Client 状态管理、错误处理、重连逻辑

#### 适用场景
- 希望提供专业级编码体验
- 目标用户是开发者（而非低代码/无代码用户）
- 中期产品规划的核心投入方向

---

### 方案 C: VSCode Webview 扩展（反向嵌入）

#### 描述

开发一个 VSCode 扩展，将整个 AICreator 的可视化编辑器嵌入到 VSCode 的 Webview 面板中。不是把 VSCode 嵌入 AICreator，而是把 AICreator 嵌入 VSCode。

#### 架构

```
┌─────────────────────────────────────────────────┐
│              Visual Studio Code                  │
│                                                   │
│  ┌──────────┐ ┌──────────┐ ┌──────────────────┐  │
│  │ 文件浏览器 │ │ 侧边栏    │ │  AICreator Panel │  │
│  │ (原生)    │ │ (原生)    │ │  (Webview)        │  │
│  └──────────┘ └──────────┘ │ ┌──────────────┐  │  │
│                           │ │ ReactFlow 画布 │  │  │
│  ┌──────────────────────┐ │ │ Monaco Editor │  │  │
│  │  编辑器区域 (原生)    │ │ │ Inspector     │  │  │
│  │  打开模块源码文件     │ │ └──────────────┘  │  │
│  └──────────────────────┘ └──────────────────┘  │
│                                                   │
│  ┌─────────────────────────────────────────────┐  │
│  │  AICreator Extension Host                    │  │
│  │  · 同步模块数据 ↔ VSCode Workspace            │  │
│  │  · 监听文件变更 ↔ 更新 AICreator 数据库        │  │
│  │  · AI 生成结果 → 写入文件 → 触发 LSP/DAP      │  │
│  └─────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────┘
```

#### 具体实施步骤

| 步骤 | 内容 | 工作量 | 说明 |
|------|------|--------|------|
| C1 | 创建 VSCode 扩展项目脚手架 | 半天 | yo code / vscode-generator-code |
| C2 | 创建 Webview Panel，嵌入 AICreator React 应用 | 2-3 天 | iframe 或直接渲染 |
| C3 | 实现数据桥接：AICreator DB ↔ VSCode Commands/API | 2-3 天 | 双向同步 |
| C4 | 模块代码 → Workspace 文件映射 | 1 天 | 利用现有 file-handler |
| C5 | AI 生成 → 写入文件 → 触发 VSCode 功能 | 1 天 | LSP 诊断更新、Git 检测 |
| C6 | 集成 VSCode Test Explorer API | 1-2 天 | 在 VSCode 中运行测试 |
| C7 | 集成 VSCode Debug Adapter | 2-3 天 | 利用 VSCode 原生调试 UI |

#### 优点
- **完整的 VSCode 生态**: 文件系统、终端、Git、扩展市场全部可用
- **原生调试体验**: 直接使用 VSCode 的调试面板（断点、变量监视、调用栈）
- **用户习惯**: 开发者已在 VSCode 中工作，无需切换应用
- **LSP/DAP 零成本**: VSCode 内置支持，无需自行实现

#### 缺点
- **逆向思维**: 不是"把 VSCode 融合进 AICreator"，而是"把 AICreator 放进 VSCode"
- **Webview 性能限制**: iframe/Webview 有通信开销和样式隔离问题
- **UI 整合挑战**: AICreator 的 Dark-Orange 主题需适配 VSCode 主题
- **双份数据**: AICreator SQLite + VSCode Workspace 文件，需保持一致
- **绑定 VSCode**: 用户必须安装 VSCode 才能使用

#### 适用场景
- 目标用户主要是 VSCode 重度用户
- 希望利用 VSCode 完整生态（终端、Git、扩展）
- 产品定位从"独立工具"转向"VSCode 增强套件"

---

### 方案 D: DAP 调试能力集成（运行时增强）

#### 描述

在 AICreator 的模块运行时基础上，引入 Debug Adapter Protocol (DAP)，让用户可以在 AICreator 内部对模块进行断点调试。

#### 架构

```
┌────────────────────────────────────────────────────┐
│                 AICreator Frontend                  │
│                                                     │
│  ModuleFullscreenView                                │
│  ┌──────────────────┐ ┌──────────────────────────┐  │
│  │  Monaco Editor   │ │  Debug Panel (新增)       │  │
│  │  (带断点装饰)     │ │  ├── 断点列表             │  │
│  │                  │ │  ├── 调用栈               │  │
│  │  ▸ breakpoint @L23│ │  ├── 变量监视             │  │
│  │  ▸ breakpoint @L45│ │  ├── Watch 表达式         │  │
│  │                  │ │  └── 执行控制 (Continue/   │  │
│  └──────┬───────────┘ │    StepOver/StepIn/Stop)  │  │
│         │            └──────────────┬─────────────┘  │
│         │ DAP Protocol              │                │
│  ┌──────▼──────────────────────────▼────────────┐   │
│  │           DAP Proxy (后端新增)                │   │
│  │  · 管理 Debug Adapter 进程                   │   │
│  │  · 转发 DAP 请求/响应                         │   │
│  │  · 断点行号映射 (源码 → harness)              │   │
│  └────────────────────┬─────────────────────────┘   │
│                       │ stdio/socket               │
│  ┌────────────────────▼─────────────────────────┐   │
│  │  Debug Adapter (按语言选择)                    │   │
│  │  Go: dlv debug --headless --listen=:2345      │   │
│  │  TS: node --inspect=9229                      │   │
│  │  Python: python3 -m debugpy --listen 5678     │   │
│  └──────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────┘
```

#### 关键技术挑战: 断点行号映射

模块代码被 harness 模板包裹后执行，用户设置的断点行号需要映射到实际执行文件的行号：

```go
// 用户代码 (user_set_breakpoint_at_line_5)
func Process(input Input) Output {
    result := doSomething(input)  // ← 用户想在这里打断点
    return result
}

// harness 包裹后的实际文件 (actual_line = 5 + harness_header_lines)
package main
// ... harness imports ...
// ... harness boilerplate ...

func main() {  // line N
    var msg InvokeMessage
    json.NewDecoder(os.Stdin).Decode(&msg)
    result := Process(msg.Input)  // line N+X (用户断点映射到这里)
    // ... harness output ...
}
```

#### 具体实施步骤

| 步骤 | 内容 | 工作量 | 说明 |
|------|------|--------|------|
| D1 | 安装 @vscode/debugprotocol + vscode-debugadapter-node | 1 小时 | DAP 类型定义和 SDK |
| D2 | 后端实现 DAP Proxy 服务 | 2-3 天 | 管理调试会话生命周期 |
| D3 | 实现断点行号映射器 | 1-2 天 | 核心难点 |
| D4 | 前端实现 Debug Panel 组件 | 2-3 天 | 断点/调用栈/变量/执行控制 |
| D5 | Monaco Editor 断点装饰集成 | 1 天 | gutter 区域显示断点标记 |
| D6 | Pipeline 调试模式 | 1-2 天 | 管道执行时支持逐模块调试 |
| D7 | 各语言 Debug Adapter 配置 | 每天 1 个 | Go(dlv)/TS(Node)/Python(debugpy) |

#### 优点
- **差异化能力**: 大多数低代码平台不支持调试，这是核心竞争力
- **与运行时天然契合**: 已有子进程执行机制，改造为可调试模式
- **提升信任度**: 用户可以 step-through 验证 AI 生成的代码行为

#### 缺点
- **复杂度高**: DAP 协议本身有 100+ 消息类型
- **UI 工作量大**: Debug Panel 是一个复杂的子 IDE
- **行号映射棘手**: harness 包裹导致偏移计算容易出错
- **各语言差异大**: 每种语言的调试器行为不同

#### 适用场景
- AICreator 定位为专业开发者工具
- 需要建立对 AI 生成代码的信任
- 与方案 B (LSP) 组合效果最佳

---

### 方案 E: Code Server / OpenVSCode Server 嵌入（完整 IDE）

#### 描述

将 OpenVSCode Server（VSCode 的开源 Web 版本）作为 iframe 嵌入 AICreator，或以独立面板形式并排展示。

#### 架构

```
┌────────────────────────────────────────────────────┐
│                 AICreator Application               │
│                                                     │
│  ┌─────────────────────┐ ┌──────────────────────┐  │
│  │  AICreator Canvas   │ │  OpenVSCode Server   │  │
│  │  (ReactFlow 节点图)  │ │  (iframe)            │  │
│  │                     │ │                       │  │
│  │  · 模块编排          │ │  · 文件浏览器         │  │
│  │  · 连接管理          │ │  · 完整编辑器(LSP)    │  │
│  │  · AI 生成按钮       │ │  · 终端              │  │
│  │  · Pipeline 控制     │ │  · 调试(DAP)         │  │
│  │                     │ │  · Git(SCM)          │  │
│  └──────────┬──────────┘ │  · 扩展              │  │
│             │ 同步        └──────────────────────┘  │
│             │ 模块代码                              │
└─────────────┼──────────────────────────────────────┘
              │
┌─────────────▼──────────────────────────────────────┐
│            AICreator Backend                        │
│  · 模块 CRUD / 连接 / AI 生成 / 运行时             │
│  · 文件同步 → OpenVSCode workspace                  │
└─────────────────────────────────────────────────────┘
```

#### 优点
- **开箱即用**: 完整 VSCode 功能，零开发工作
- **功能最全**: LSP + DAP + 终端 + Git + 扩展全部内置
- **持续演进**: 跟随 VSCode 社区自动获得新功能

#### 缺点
- **体积巨大**: ~50MB+ JS bundle，加载慢
- **iframe 隔离**: 与 AICreator 的交互受限（postMessage 通信）
- **UI 冲突**: 两套完全不同的 UI 并存
- **定制困难**: 无法修改内部行为
- **重复功能**: AICreator 已有编辑器和 OpenVSCode 又有一套

#### 适用场景
- 快速原型验证
- 需要"一键获得完整 IDE"的场景
- 不推荐作为长期方案

---

## 三、方案对比矩阵

| 维度 | 方案 A: Monaco 增强 | 方案 B: Monaco+LSP | 方案 C: VSCode 扩展 | 方案 D: DAP 调试 | 方案 E: Code Server |
|------|-------------------|-------------------|---------------------|-----------------|-------------------|
| **编辑器智能度** | ★★☆☆☆ | ★★★★★ | ★★★★★ | ★★☆☆☆ | ★★★★★ |
| **调试能力** | ☆☆☆☆☆ | ☆☆☆☆☆ | ★★★★★ | ★★★★☆ | ★★★★★ |
| **实现工作量** | 2-4 天 | 1-2 周 | 2-3 周 | 2-3 周 | 2-3 天(嵌入) |
| **架构风险** | 极低 | 低 | 中 | 中高 | 低 |
| **包体积影响** | 无变化 | +~5MB | N/A (VSCode内) | +~2MB | +~50MB |
| **用户体验提升** | ★★★☆☆ | ★★★★☆ | ★★★★★ | ★★★★☆ | ★★★☆☆ |
| **与 AICreator 融合度** | ★★★★★ | ★★★★☆ | ★★★☆☆ | ★★★★★ | ★★☆☆☆ |
| **独立性** | 完全独立 | 依赖 LS 进程 | 依赖 VSCode | 依赖 DA 进程 | 依赖 OVS 服务 |
| **推荐阶段** | **立即** | **短期** | 中期 | 中期 | 不推荐长期 |

---

## 四、推荐方案: 渐进式融合策略

### 推荐组合: A → B → D（三阶段递进）

```
阶段一 (1-2周): 方案 A — Monaco 深度增强
  ↓  零风险快速见效，建立信心
阶段二 (2-4周): 方案 B — LSP 语言服务接入
  ↓  核心竞争力飞跃，IDE 级体验
阶段三 (3-5周): 方案 D — DAP 调试能力
  ↓  完善开发者工具链，差异化优势
可选扩展:    方案 C — VSCode 扩展（如需覆盖 VSCode 用户群）
```

### 推荐理由

1. **每个阶段独立交付价值**: 不是"全做完才好用"，而是每一步都有明确收益
2. **风险可控**: 从最简单的方案 A 开始，逐步增加复杂度
3. **保留 AICreator 身份**: 始终是 AICreator 平台，不是 VSCode 的附属品
4. **技术债务最小**: 不引入 iframe、不引入完整 VSCode 体积、不破坏现有架构
5. **灵活回退**: 任何阶段都可以停止而不影响已交付的功能

---

## 五、实施路线图

### Phase 1: Monaco 增强（第 1-2 周）

```
Week 1:
  ├─ Day 1-2:   启用 Minimap + 自定义 Dark-Orange 主题
  ├─ Day 3-4:   Diff Editor 集成（AI 生成前后对比）
  └─ Day 5:     代码片段注册 + Search/Replace

Week 2:
  ├─ Day 1-3:   多文件 Tab 编辑器
  └─ Day 4-5:   测试 + 修复 + 文档
```

**交付物**: 用户可在更强大的编辑器中查看和编辑 AI 生成的代码

### Phase 2: LSP 接入（第 3-6 周）

```
Week 3:
  ├─ Day 1-2:   LSP Client 基础设施搭建
  ├─ Day 3-5:   Virtual FileSystem Provider（SQLite → LSP）

Week 4:
  └─ 全周:      Go 语言支持（gopls 集成）

Week 5:
  └─ 全周:      TypeScript + Python 支持

Week 6:
  ├─ Day 1-3:   AI 生成 → LSP 同步
  └─ Day 4-5:   测试 + 性能优化 + 文档
```

**交付物**: 编辑器具备 IntelliSense、诊断、跳转定义等 IDE 能力

### Phase 3: DAP 调试（第 7-11 周）

```
Week 7-8:
  └─ 全两周:     DAP Proxy 后端 + 断点行号映射

Week 9:
  └─ 全周:      Debug Panel 前端组件

Week 10:
  └─ 全周:      各语言 Debug Adapter 集成

Week 11:
  └─ 全周:      Pipeline 调试模式 + 测试 + 文档
```

**交付物**: 用户可以对 AI 生成的模块代码进行断点调试

### Phase 4: 可选 — VSCode 扩展（第 12-15 周）

```
Week 12-13:
  └─ 扩展骨架 + Webview 嵌入 + 数据桥接

Week 14-15:
  └─ Test Explorer + Debug 集成 + 发布
```

**交付物**: VSCode 用户可直接在 VSCode 内使用 AICreator

---

## 六、关键技术决策点

### 决策 1: LSP Server 部署方式

| 选项 | 说明 | 推荐 |
|------|------|------|
| **客户端启动** | 前端通过 WebAssembly 或 Service Worker 启动 | ❌ 复杂且性能差 |
| **后端代理** | 后端管理 LS 进程，前端通过 WebSocket 通信 | ✅ **推荐** — 与现有 Go 后端一致 |
| **用户自备** | 要求用户本地安装 gopls 等 | ⚠️ 降低易用性 |

**推荐**: 后端代理模式。在 Go 后端新增 `/lsp/:language` 端点族，管理语言服务器进程的生命周期，前端通过 WebSocket 与 LSP 交互。

### 决策 2: Virtual File System 实现

| 选项 | 说明 | 推荐 |
|------|------|------|
| **内存 VFS** | 将 SQLite 中的模块代码加载到内存虚拟文件系统 | ✅ **推荐** — 简单可靠 |
| **磁盘同步** | 将所有模块代码写入临时目录，LS 直接读取 | ⚠️ 需处理同步冲突 |
| **混合模式** | 常驻模块写磁盘，临时生成代码放内存 | ✅ 也可行 |

**推荐**: 内存 VFS。利用 LSP 的 `textDocument/didOpen` / `textDocument/didChange` 协议，直接将数据库中的代码推送给 LS，无需文件系统。

### 决策 3: 方案 C vs 方案 A+B+D

| 因素 | 方案 C (VSCode 扩展) | 方案 A+B+D (自主增强) |
|------|---------------------|---------------------|
| 产品定位 | VSCode 增强套件 | 独立 AI-IDE 平台 |
| 目标用户 | VSCode 重度用户 | 所有开发者 |
| 技术掌控力 | 受限于 VSCode API | 完全自主 |
| 商业模式 | 免费/开源扩展 | 独立 SaaS 或桌面应用 |
| 竞争壁垒 | 低（容易被替代） | 高（独特 AI + 可视化编排） |

**建议**: 以 A+B+D 为主路线，C 作为可选的分发渠道（类似 GitHub Copilot 同时有 VSCode 扩展和网页版）。

---

## 七、总结

VSCode 与 AICreator 的融合不是"二选一"，而是一个**能力叠加**的过程：

> **AICreator 的独特价值**（可视化模块编排 + AI 代码生成 + 多语言运行时）
> **+**
> **VSCode 的工程能力**（智能编辑 + 语言服务 + 调试）
> **=**
> **AI-Native 专业开发环境**

推荐采用 **A → B → D 渐进式融合策略**，每个阶段独立交付价值，风险可控，最终将 AICreator 从一个"AI 编程工具"升级为一个"**AI 原生的完整 IDE**"。

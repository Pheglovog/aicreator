# AICreator 项目架构分析报告

> **报告日期**: 2026-04-26
> **分析范围**: AICreator 前后端完整架构、技术栈、Monaco Editor 集成现状、模块系统设计

---

## 一、项目概述

AICreator 是一个 **AI 驱动的模块化编程平台**。用户通过可视化节点编辑器定义模块（输入/输出 JSON Schema），用连线表达模块间的依赖关系，然后由 AI 自动生成实现代码，并支持运行和测试。

**核心理念**: 定义模块 → 可视化连接 → AI 生成代码 → 运行验证

---

## 二、前端架构分析

### 2.1 技术栈

| 类别 | 技术 | 版本 | 用途 |
|------|------|------|------|
| **框架** | React | 19.2.4 | UI 框架（最新版） |
| **构建** | Vite | 8.0.4 | 构建工具 + 开发服务器 |
| **语言** | TypeScript | 6.0.2 | 类型检查 |
| **状态管理** | Zustand | 5.0.12 | 全局状态（4 个独立 Store） |
| **可视化** | @xyflow/react (ReactFlow) | 12.10.2 | 节点图编辑器 |
| **布局算法** | dagre | 0.8.5 | 有向图自动布局 |
| **代码编辑器** | @monaco-editor/react | 4.7.0 | Monaco Editor React 封装 |
| **图表** | recharts | 3.8.1 | 指标图表（预留） |
| **HTTP 客户端** | 原生 fetch | - | API 通信（ky 已声明未使用） |
| **样式** | Tailwind CSS | 4.2.4 | 原子化 CSS |
| **类型生成** | openapi-typescript | 7.13.0 | 从 OpenAPI Schema 生成 TS 类型 |

### 2.2 组件层次结构

```
App.tsx (静态页面导航)
├── WelcomePage          — 欢迎/首页（UI 原型）
├── MainProjectView       — 项目总览（UI 原型）
├── CodeEditor            — 代码编辑页（UI 原型）
├── LayerEditor           — 层编辑页（UI 原型）
├── ModuleEditor          — 模块编辑页（UI 原型）
└── StatusBar

实际功能组件（NodeEditor 驱动）:
NodeEditor — 三级视图路由器
├── Overview View (4 个 LayerPanel)
│   └── ReactFlow × 4 → ModuleNode + Background + Controls
├── Layer Detail View (LayerDetailView)
│   └── ReactFlow 全屏 → ModuleNode + DataFlowEdge + MiniMap
└── Module Fullscreen View (ModuleFullscreenView)
    ├── Monaco Editor（左半，代码编辑）
    └── Inspector Panel（右半 380px）
        ├── SchemaTab    — 输入/输出 Schema 编辑
        ├── TestsTab     — 测试用例管理
        ├── IOTab        — 模块运行/调试
        ├── MetricsTab   — 执行指标
        └── ContextTab   — AI 生成历史
```

### 2.3 状态管理方案（4 个 Zustand Store）

| Store | 文件 | 职责 | 核心状态 |
|-------|------|------|----------|
| **EditorStore** | `stores/editor-store.ts` | 节点图编辑器核心 | nodes, edges, viewMode, selectedNodeId, 视口缓存, 布局引擎 |
| **ProjectStore** | `stores/project-store.ts` | 项目管理 | projects[], currentProject, constitution |
| **InspectorStore** | `stores/inspector-store.ts` | 检查器面板 | activeTab, isGenerating, generationStream, testResults |
| **SettingsStore** | `stores/settings-store.ts` | AI 设置 | apiUrl, modelName, apiKey, panelOpen |

**核心数据模型 ModuleData**:
```typescript
type ModuleData = {
  id: string;
  name: string;
  description: string;
  language: 'go' | 'typescript' | 'python';
  layer: 'controller' | 'usecase' | 'domain' | 'infra';
  inputSchema: Record<string, any>;    // JSON Schema
  outputSchema: Record<string, any>;   // JSON Schema
  implementationCode?: string;
  generationContext?: any;
  testStatus: 'untested' | 'passing' | 'failing' | 'error';
};
```

### 2.4 API 客户端

- **基础路径**: `/api/v1`
- **覆盖端点**: 26 个（项目 CRUD、Constitution、层级约束、模块 CRUD+定位、连接管理、测试、AI 生成 SSE、运行时执行、指标、设置）
- **SSE 流式通信**: `generateCode()` 和 `generateTests()` 使用 POST-based SSE
- **类型安全**: `api/types.ts` 由 openapi-typescript 自动生成（1387 行），但 client.ts 当前使用 `any` 类型

### 2.5 ReactFlow 节点编辑器特性

- **三级视图导航**: Overview → Layer Detail → Module Fullscreen
- **自定义节点 ModuleNode**: 动态 Handle（根据 Schema 字段）、跨层连接指示器、语言色条
- **自定义边 DataFlowEdge**: 贝塞尔曲线 + Schema 校验可视化（红色警告图标 + 错误 Tooltip）
- **自动布局**: dagre 算法，从左到右排列
- **连接创建**: ConnectionDialog 弹窗，层级方向过滤 + Schema 兼容性校验 + 环路检测

---

## 三、后端架构分析

### 3.1 技术栈

| 类别 | 技术 | 版本 | 用途 |
|------|------|------|------|
| **语言** | Go | 1.26.2 | 后端服务 |
| **数据库** | SQLite 3 | - | 持久化存储（go-sqlite3 驱动） |
| **ORM/查询** | sqlc | 1.30.0 | 编译时类型安全 SQL 生成 |
| **API 框架** | oapi-codegen | 1.4.0 | OpenAPI 3.0.3 驱动的代码生成 |
| **AI 后端** | OpenAI 兼容 / Gemini | - | AI 代码生成（多后端 fallback） |

### 3.2 模块划分

```
backend/
├── cmd/server/
│   ├── main.go           — 服务启动、CORS、路由注册
│   ├── server.go         — Server 结构体 + 接口契约
│   ├── handlers.go       — 26 个 REST 端点实现（936 行）
│   ├── sse_handlers.go   — AI 生成 SSE 端点（绕过 oapi-codegen）
│   ├── file_handler.go   — 模块文件工作区同步
│   └── settings_handlers.go — AI 设置管理
├── api/
│   ├── openapi.yaml      — OpenAPI 3.0.3 规范（1168 行）
│   └── api.gen.go        — oapi-codegen 生成代码
└── internal/
    ├── ai/               — Prompt 组装器 + AI 生成执行器
    ├── config/           — 环境变量配置
    ├── db/               — sqlc 生成的数据访问层
    ├── runtime/          — 多语言 Runner + Pipeline 执行器
    └── service/          — 连接四重验证器
```

### 3.3 数据库设计（8 张表）

```
Project (1) ──< Constitution (1)      项目章程
Project (1) ──< Module (N)            功能模块
Project (1) ──< Connection (N)        模块连接
Project (1) ──< LayerConstraint (N)   层级约束（每层一条）
Module (1) ──< TestCase (N)           测试用例
Module (1) ──< ModuleMetric (N)       执行指标
TestCase (1) ──< TestRunResult (N)    测试运行结果
```

### 3.4 核心业务流程

#### AI 代码生成（四层 Prompt 架构）

```
Layer 1: System     — 固定系统指令（AI 角色、代码规则）
Layer 2: Project   — 项目 Constitution（目标、约束、技术要求、架构决策）
Layer 3: Module    — 层级约束 + 模块 Schema + 参考模块实现
Layer 4: User      — 用户自然语言 prompt
```

**AI 调用优先级链**: 数据库 Settings → 环境变量 OPENAI_* → 环境变量 GEMINI_* → Stub 响应

#### 模块运行时（JSON-over-stdio 协议）

- **协议**: `InvokeMessage {type:"invoke", id, input}` → `ResultMessage {type:"result", id, output, success}`
- **支持语言**: Go (`go run`) / TypeScript (`npx tsx`) / Python (`python3`)
- **隔离方式**: 每次执行在临时目录创建 harness 包裹文件，子进程 exec 执行
- **超时保护**: 默认 30 秒
- **Pipeline**: Kahn 算法拓扑排序，按依赖顺序执行，支持并行分支

#### 连接验证（四重校验）

1. 自环检查（禁止自身连接）
2. Schema 兼容性（递归类型匹配，支持 object/array 嵌套）
3. 层级方向（controller→usecase→domain→infra，禁止同层和反向）
4. 环路检测（DFS）

---

## 四、Monaco Editor 集成深度评估

### 4.1 当前使用情况

Monaco Editor **仅在** `ModuleFullscreenView.tsx` 中使用：

```typescript
// 动态懒加载
import('@monaco-editor/react').then(mod => setMonacoEditor(() => mod.default));

// 配置
<MonacoEditor
  height="100%"
  language={LANG_MAP[moduleData.language] || 'go'}
  value={code}
  onChange={handleCodeChange}
  theme="vs-dark"
  options={{
    minimap: { enabled: false },
    fontSize: 13,
    lineNumbers: 'on',
    scrollBeyondLastLine: false,
    automaticLayout: true,
  }}
/>
```

### 4.2 功能覆盖矩阵

| 功能 | 状态 | 说明 |
|------|------|------|
| 语法高亮 | ✅ 已启用 | 支持 go/typescript/python |
| 行号显示 | ✅ 已启用 | |
| 自动布局 | ✅ 已启用 | 响应容器尺寸变化 |
| 暗色主题 | ✅ 已启用 | vs-dark |
| 双向绑定 + 防抖保存 | ✅ 已实现 | 1s debounce → api.updateModule() |
| VSCode 协议打开 | ✅ 已实现 | `vscode://file/<path>` 按钮 |
| 自动补全/IntelliSense | ❌ 未使用 | 需要注册语言服务 |
| 代码诊断（波浪线） | ❌ 未使用 | 需要诊断提供者 |
| Diff 编辑器 | ❌ 未使用 | Monaco 内置可用 |
| 代码折叠 | ❌ 未使用 | 默认可用 |
| 自定义主题 | ❌ 未使用 | 可匹配项目 Dark-Orange 主题 |

### 4.3 结论

当前 Monaco Editor 集成处于 **基础级别**：仅使用了语法高亮和文本编辑。`@monaco-editor/react` 的 `useMonaco()` hook 可以获取底层 Monaco 实例，从而访问全部高级 API（语言服务注册、诊断提供者、补全提供者等）。这是与 VSCode 深度融合的关键入口。

---

## 五、现有 VSCode 融合点

### 5.1 已实现的融合点

| 融合点 | 位置 | 说明 |
|--------|------|------|
| **Monaco Editor 同源** | `@monaco-editor/react` | 与 VSCode 使用相同的编辑器引擎 |
| **VSCode URI Protocol** | `ModuleFullscreenView.tsx:85-89` | `vscode://file/<path>` 在本地 VSCode 中打开模块文件 |
| **文件工作区同步** | `file_handler.go` | `GET /modules/:id/file-path` 将代码写入 `.aicreator-workspace/` 目录 |
| **OpenAPI 类型驱动** | `api/types.ts` | 契约驱动的开发模式，与 VSCode 扩展开发一致 |

### 5.2 架构改进机会

| 问题 | 位置 | 建议 |
|------|------|------|
| 页面导航与功能组件脱节 | `App.tsx` vs `NodeEditor.tsx` | 引入 react-router 统一 |
| API 类型安全缺失 | `client.ts` 全部 `any` | 利用已生成的 `types.ts` |
| ky 库声明未使用 | `package.json` | 移除或替换 fetch 封装 |
| SSE 解析逻辑重复 | `client.ts:76-143` | 提取通用 `postSSE()` 函数 |

---

## 六、总结

AICreator 是一个架构清晰的 AI 编程平台：
- **前端**: React 19 + ReactFlow 可视化编辑 + Monaco Editor（基础集成）+ Zustand 状态管理
- **后端**: Go + SQLite + sqlc + oapi-codegen，API-First 设计
- **核心能力**: 四层 Clean Architecture 可视化编辑、AI 代码生成（四层 Prompt）、多语言模块运行时（JSON-over-stdio）、Pipeline 拓扑执行

**VSCode 融合的最大契机在于 Monaco Editor 的深度利用**——从当前的"语法高亮编辑器"升级为"具备 LSP/DAP 能力的完整 IDE 编辑器"，同时保留 AICreator 独特的可视化模块编排和 AI 代码生成能力。

## Context

AICreator 是一个基于 React + TypeScript + ReactFlow 的 AI 辅助模块化架构设计工具。当前前端采用三栏布局（侧边栏 280px / 画布区 flex / 检查器面板 380px），使用深色主题（#0A0A0F 背景 + #C5890F 橙色强调色），所有样式通过 inline style 对象实现，散落在各组件中。

**当前问题**：
1. **视觉层次弱**：四层架构（controller/usecase/domain/infra）以水平 swimlane 展示，背景仅通过不同透明度区分，用户难以直观感知层级关系
2. **无设计系统**：无共享 UI 组件库，Button、Input、Card、Modal 等重复定义，`components/layout/`、`components/common/` 目录为空
3. **模块卡片单调**：ModuleNode 仅用语言色做头部区分，缺乏设计图中「内容区 + 底部标签」的双区域结构
4. **配色单一**：除橙色强调外几乎无色彩变化，设计图要求每层使用独立色系

**目标参考**：用户提供的设计图展示了一个清晰的四层卡片式布局——每层有独立背景色和边框，层内包含 3 个模块卡片，每个卡片由上方白色/浅色内容区和下方橙色标签组成。

## Goals / Non-Goals

**Goals:**
- 将页面重构为以**四层垂直堆叠**为核心视觉的布局，匹配设计图
- 建立轻量级设计系统：CSS 变量 + 共享组件库
- 每层使用独立识别色（蓝/紫/绿/橙），提升架构可读性
- 模块卡片重设计为双区域结构（内容区 + 底部功能标签）
- 保持现有 ReactFlow 节点编辑能力不变

**Non-Goals:**
- 不引入 Tailwind CSS 或其他重量级 CSS 框架
- 不改变后端 API 或数据模型
- 不实现响应式适配（专注桌面端）
- 不重构状态管理（Zustand store 结构保持不变）
- 不添加动画/过渡效果（可后续迭代）

## Decisions

### D1: 四层布局方向 — 垂直堆叠 vs 水平 swimlane

**选择**: 保留**水平 swimlane 方向**但增强视觉区分度

**理由**: 设计图虽为垂直排列，但 ReactFlow 的画布本质是二维自由空间。水平 swimlane 更符合从上到下的数据流阅读习惯（controller → infra），且与现有 dagre 自动布局兼容。关键改进在于让每层的视觉边界更清晰。

**替代方案考虑**:
- 纯垂直卡片列表：失去节点拖拽和连线能力，不可接受
- 可切换方向：增加复杂度，初期不需要

### D2: 颜色体系 — 扩展现有 theme vs 全新调色板

**选择**: 在现有 `theme.ts` 基础上扩展**四层层色**

**理由**: 现有主题已建立良好的暗色调基础。新增 4 组 layerColor（含 bg/border/text/accent），与现有 `accent: #C5890F` 协调。

**颜色方案**（基于设计图）:

| 层 | 背景色 | 边框色 | 标签色 |
|---|---|---|---|
| controller | `rgba(59, 130, 246, 0.08)` | `rgba(59, 130, 246, 0.25)` | `#3B82F6` (蓝) |
| usecase | `rgba(168, 85, 247, 0.08)` | `rgba(168, 85, 247, 0.25)` | `#A855F7` (紫) |
| domain | `rgba(34, 197, 94, 0.08)` | `rgba(34, 197, 94, 0.25)` | `#22C55E` (绿) |
| infra | `rgba(251, 146, 60, 0.08)` | `rgba(251, 146, 60, 0.25)` | `#FB923C` (橙) |

### D3: 组件抽象策略 — 原子组件 vs 复合组件

**选择**: 创建**最小化共享组件集**，不过度抽象

**理由**: 项目规模中等，无需完整 Design System。提取最常复用的 5 个基础组件即可消除大量重复：

| 组件 | 用途 | 来源 |
|---|---|---|
| `LayerContainer` | 层容器（带标题栏+折叠） | 从 NodeEditor.tsx 提取 |
| `ModuleCard` | 模块卡片（双区域结构） | 重构 ModuleNode.tsx |
| `Badge` | 语言/层/状态标签 | 多处重复 |
| `ActionButton` | 工具栏按钮 | 侧边栏+画布+检查器 |
| `Panel` | 面板容器 | Inspector + Modal |

### D4: 样式方案 — CSS Variables + 保留 inline style

**选择**: 引入 **CSS 变量**作为设计令牌，组件内部仍用 style 对象

**理由**: 完全迁移到 CSS Modules/CSS-in-JS 工作量大且风险高。CSS 变量提供全局一致性（颜色、间距、圆角），组件级微调保留 style 对象的灵活性。这是渐进式改进的最小阻力路径。

**新增 CSS 变量**:
```css
:root {
  /* Layer colors */
  --layer-controller-bg, --layer-controller-border, --layer-controller-accent
  --layer-usecase-bg, --layer-usecase-border, --layer-usecase-accent
  --layer-domain-bg, --layer-domain-border, --layer-domain-accent
  --layer-infra-bg, --layer-infra-border, --layer-infra-accent

  /* Spacing */
  --space-xs: 4px, --space-sm: 8px, --space-md: 12px, --space-lg: 16px, --space-xl: 24px

  /* Radii */
  --radius-sm: 4px, --radius-md: 8px, --radius-lg: 12px
}
```

### D5: 模块卡片结构 — 双区域卡片设计

**选择**: 将 ModuleNode 重构为**上下双区域卡片**

**结构**:
```
┌─────────────────────┐
│                     │  ← 上部：主内容区（浅色背景）
│   [图标/预览区域]    │     显示模块名称、语言图标
│                     │
├─────────────────────┤
│   [功能标签]         │  ← 下部：橙色圆角标签
│   (如"增加积分")      │     显示模块功能描述
└─────────────────────┘
```

**理由**: 直接对齐设计图形态，同时保留 ReactFlow handle（输入/输出连接点）在卡片两侧。

## Risks / Trade-offs

- **[ReactFlow 兼容性风险]** 自定义卡片结构与 ReactFlow 节点系统的集成可能需要调整 handle 位置和交互逻辑 → **缓解**: 保留 ModuleNode 作为 ReactFlow CustomNode，仅在视觉呈现上重构，不改变 props 接口
- **[回归风险]** 大面积 UI 重构可能影响现有功能（连线验证、自动布局等）→ **缓解**: 分阶段实施，先建共享组件再逐个替换，每步验证核心流程
- **[色彩可访问性]** 新增层色可能在暗色背景下对比度不足 → **缓解**: 所有层色基于 WCAG AA 标准选取，文字始终用 `textPrimary (#E5E5E5)`
- **[过度工程风险]** 设计系统可能变得过于复杂 → **缓解**: 严格限制为 5 个共享组件，不创建原子级组件库

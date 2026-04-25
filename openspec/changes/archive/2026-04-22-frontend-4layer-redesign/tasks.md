## 1. 设计系统基础 (Design System Foundation)

- [x] 1.1 在 `frontend/src/index.css` 的 `:root` 中定义完整 CSS 变量体系（颜色令牌、间距、圆角），包含四层层色变量（controller 蓝 / usecase 紫 / domain 绿 / infra 橙）
- [x] 1.2 更新 `frontend/src/theme.ts`，导出与 CSS 变量同步的 layerColor 配置对象，供组件内 style 对象引用
- [x] 1.3 创建 `frontend/src/components/common/Badge.tsx` — 支持 type="language"|"layer"|"status" 的通用标签组件
- [x] 1.4 创建 `frontend/src/components/common/ActionButton.tsx` — 支持 variant="outline"|"primary"、disabled 状态的按钮组件
- [x] 1.5 创建 `frontend/src/components/common/Panel.tsx` — 带 title/onClose/width props 的面板容器组件

## 2. 四层布局核心 (Four-Layer Layout)

- [x] 2.1 创建 `frontend/src/components/layout/LayerContainer.tsx` — 层容器组件：接收 layerName/collapsed/children/toggleCollapse，渲染带标题栏（层名 + 模块数 + 折叠按钮）+ 内容区的容器
- [x] 2.2 在 `frontend/src/stores/editor-store.ts` 中添加每层的 collapsed 状态管理（Record<LayerType, boolean>）
- [x] 2.3 重构 `frontend/src/components/editor/NodeEditor.tsx` — 将现有 swimlane 背景渲染替换为 LayerContainer 组件实例（4 个 LayerContainer 垂直堆叠）
- [x] 2.4 为每层配置对应的 CSS 变量颜色（背景色、边框色、accent 色），确保四层视觉可区分
- [x] 2.5 实现空层状态展示（无模块时显示提示文字）

## 3. 模块卡片重设计 (Module Card Redesign)

- [x] 3.1 重构 `frontend/src/components/editor/ModuleNode.tsx` — 将卡片结构改为双区域布局：
  - 上部内容区（~50px 高）：浅色背景 + 语言色条 + 模块名称
  - 下部标签区（~24px 高）：圆角橙色/层色标签 + 功能描述文字
- [x] 3.2 调整 ReactFlow Handle 位置适配新卡片结构（输入左侧居中、输出右侧居中，多 Handle 均匀分布）
- [x] 3.3 实现卡片交互状态：选中高亮（层 accent 色发光边框）、悬停提亮、测试状态圆点
- [x] 3.4 标准化卡片尺寸（宽 120px，最小高 80px）并验证 dagre 自动布局兼容性

## 4. 集成验证与样式协调 (Integration & Polish)

- [x] 4.1 更新 `frontend/src/App.tsx` 主布局 — 确保三栏结构与新的四层画布协调，侧边栏和检查器面板使用 Panel 组件统一样式
- [x] 4.2 更新 `frontend/src/components/module-inspector/ModuleInspector.tsx` — 面板头部增加当前模块所属层的颜色标识 Badge
- [x] 4.3 更新 Constitution Modal 和 Layer Constraints Modal 使用 Panel 组件
- [x] 4.4 端到端验证：创建项目 → 添加各层模块 → 连线 → 选中查看 Inspector → 折叠/展开层 → 自动布局，确认全流程正常

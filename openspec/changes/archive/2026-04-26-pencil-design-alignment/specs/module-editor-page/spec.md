## Module Editor Page

### 概述
模块编辑器页面，当用户在 Main Project View 中点击某个模块时进入。采用三栏布局，中间为核心代码编辑器。

### 布局要求
- **左侧面板** (280px): 模块文件列表
  - 标题: "Module Files" (14px, font-weight 600)
  - FILES 分区: 列出模块相关文件，每行 36px 高，左侧有颜色指示块 (16x16)，右侧状态点
  - TESTS 分区: 列出测试文件，样式同 FILES
  - 背景: `$surface-sidebar`
- **中间编辑区** (flex): 代码编辑器
  - 标题栏: 📝 图标 + 模块文件名 (16px, font-weight 600)
  - 标签栏 (40px): 激活标签 `$surface-layer-bg` 背景，非激活 `$surface-sidebar` 背景
  - 代码区: 使用 Monaco Editor 或代码预览
  - 背景: `$surface-layer-bg`
- **右侧面板** (320px): Inspector 标签页
  - 标签导航 (48px): Intro / Schema / Metrics / Dependencies，圆角 8px
  - 激活标签: `$surface-layer-bg` 背景
  - 非激活标签: 透明背景
  - Intro 内容: 标题 + 描述 + Key Features + Module Status
  - Schema/Metrics/Dependencies: 使用现有 Inspector 组件
  - 背景: `$surface-sidebar`

### 交互
- 点击模块文件 → 切换代码显示
- 双击左侧文件 → 编辑器打开该文件
- Inspector 标签切换 → 右侧内容更新

### 数据源
- 复用 `editor-store` 中的 nodes/edges 数据
- 复用现有 SchemaTab、TestsTab、MetricsTab、ContextTab 组件

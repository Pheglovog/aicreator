## Tasks

### Main Project View Sidebar
- [x] 重写 MainProjectView 左侧边栏，替换 FileTree 为 FILES/CONSTITUTION/SKILLS/DEPS 四分区结构（按设计稿 `0taL5`）
- [x] FILES 分区：按层级颜色列出模块文件，每行 28px 高，左侧颜色指示块，右侧状态点
- [x] CONSTITUTION/SKILLS/DEPS 分区：展示静态或动态内容骨架
- [x] 点击 FILES 中的文件项调用 `enterCodeView`

### Layer Editor 对齐
- [x] 验证 LayerDetailView 左侧 LAYERS 列表与设计稿一致（200px 宽，层级按钮带颜色指示）
- [x] 验证中间模块卡片样式：白色卡片 270x160px，圆角 12px，padding 20px，标题 16px + 描述 13px + 状态 Badge
- [x] 验证底部 Add/Delete Module 按钮样式对齐
- [x] 验证右侧 AI 聊天面板 (320px) 样式对齐

### Module Editor 重写
- [x] 重写 ModuleEditor.tsx 为三栏布局：左侧文件列表 (280px) + 中间代码编辑器 (flex) + 右侧 Inspector (320px)
- [x] 左侧面板：Module Files 标题 + FILES 分区（模块代码文件）+ TESTS 分区（测试文件）
- [x] 中间编辑器：标题栏（📝 + 文件名）+ 标签栏 (40px) + 代码预览区
- [x] 右侧 Inspector：Intro/Schema/Metrics/Dependencies 标签导航 (48px)
- [x] Intro 标签内容：标题 + 描述 + Key Features 列表 + Module Status 卡片
- [x] 复用现有 SchemaTab/MetricsTab/ContextTab 组件

### Code Editor 对齐
- [x] 验证 CodeEditor 左侧 Explorer (180px) 样式对齐设计稿
- [x] 验证中间编辑区标题栏和代码区样式
- [x] 验证右侧 AI Chat (320px) 样式对齐

### 导航与路由
- [x] 确认 ProjectShell 路由：overview→MainProjectView, code→CodeEditor, layer→LayerDetailView, module→ModuleEditor
- [x] MainProjectView 文件点击 → enterCodeView → CodeEditor
- [x] MainProjectView 层级点击 → enterLayerView → LayerDetailView
- [x] MainProjectView 模块标签点击 → enterModuleView → ModuleEditor
- [x] LayerDetailView 双击模块卡片 → enterModuleView → ModuleEditor
- [x] ModuleEditor 可跳转到 CodeEditor（通过"编辑代码"按钮）

### 验证
- [x] `npm run build` 无 TypeScript 错误（仅限修改文件）
- [x] `run.sh` 后端 :8080 和前端 :3000 正常运行
- [ ] 各页面与 `.pen` 设计稿视觉对齐（需用户确认）

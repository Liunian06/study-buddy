# Presentation

从作业要求到可直接上台的pre：结构、PPT大纲、讲稿、Q&A和pptx。个人或小组都适用。

## 适用条件

- 进入：用户说“下周要做pre”“小组pre我负责第三部分”
- 不进入：作业是论文，改去[write-course-paper.md](write-course-paper.md)；是case study、task、报告、习题，改去[complete-assignment.md](complete-assignment.md)

## 输入

- 作业要求（主题、时长、评分标准、个人还是小组、要交什么）。文件按类型读取：纯文本（如`.txt`、`.md`）直接读取，图片走图像转写或视觉读取，PPT（`.ppt`、`.pptx`）、Word（`.doc`、`.docx`）、PDF（`.pdf`）和Notebook（`.ipynb`）交给`ocr_cli.py`解析，类型选作业要求
- 相关资料；主题与课程内容相关时，读取该课的`讲义/`

## 步骤

1. 定位与拆要求：先确定课程、Pre类型（个人短Pre/个人正式Pre/小组Pre或用户指定名称）和展示日期（未定时暂用创建当天），核对`课程信息.md`考核表，缺项则补记，有变更则更新。每次写入考核表后，立即按[data-layout.md](../references/data-layout.md)同步`学期规划.md`中该课的课程清单行和截止时间表条目。按`Pre/<前缀>/`定位子目录（`<前缀> = <课程名>_<Pre类型>_<YYYY-MM-DD>`）：
   - 子目录已存在时直接读入已有`<前缀>_Pre信息.md`、`<前缀>_分工表.md`（如有）和最新底稿续做，不重复新建
   - 子目录不存在时新建`Pre/<前缀>/`及`媒体/`，套用[pre-info.template.md](../assets/templates/pre-info.template.md)创建`<前缀>_Pre信息.md`；若本次是续做旧版`演示文稿/`目录中的已有Pre（含旧版平铺文件或历史子目录），则原地沿用原目录，不强制迁移
   - 按[presentation.md](../references/presentation.md)提取时长、页数、必须包含的内容和评分维度，得到要求清单，并问用户这次提交用什么语言（见[deliverables.md](../references/deliverables.md)），原地写入`<前缀>_Pre信息.md`
2. 分模式：个人模式直接进入下一步。小组模式先按[group-work.md](../references/group-work.md)在子目录内建`<前缀>_分工表.md`并持续原地更新；用户确认自己负责的部分之前，不往下做
3. 搭结构：按[presentation.md](../references/presentation.md)定核心信息，排引言、主体、结论，估页数，同时确定视觉基调（配色、字体层级与版式节奏），避免全篇同构。个人短Pre可压缩结构；小组只展开用户负责的部分，写好前后衔接
4. 写内容：套用[presentation.template.md](../assets/templates/presentation.template.md)逐页写明`版式与视觉`、短促标题、极简要点与口语化讲稿，存为`<前缀>_底稿_v1.md`（后续每次实质修改递增版本号为`_v2.md`、`_v3.md`…，同步更新`Pre信息.md`的版本与交付物表）。需要真实配图（无水印网络实景图、官方Logo或开源矢量图标）或定量数据图、音视频素材时按[presentation.md](../references/presentation.md)与[deliverables.md](../references/deliverables.md)存入子目录`媒体/`，底稿内用相对路径`媒体/...`引用
5. 预演Q&A：按场景预判可能被问到的问题（正式Pre和小组Pre通常5–8个，个人短Pre可精简至2–3个或跳过），各写一段简答
6. 自查：套用[submission-check.template.md](../assets/templates/submission-check.template.md)，对照`<前缀>_Pre信息.md`里的要求清单和评分维度逐项检查；小组模式另做[group-work.md](../references/group-work.md)的衔接与整合检查，不通过先修正
7. 翻译（提交语言不是中文时）：按[deliverables.md](../references/deliverables.md)把当前版本定稿翻译成提交语言，存为`<前缀>_底稿_v<n>.<语言代码>.md`，重新核对讲稿时长
8. 生成pptx与视觉自检：由agent使用原生设计能力，基于最终语言底稿、逐页视觉方案与`媒体/`中的真实配图或定量数据图，直接设计并生成视觉美观、版式节奏多样的`<前缀>_v<n>.pptx`（非中文提交为`<前缀>_v<n>.<语言代码>.pptx`；不用固定Python解析脚本硬套单一版式，也不用Python硬编码画粗糙概念图），严守工程红线（零原始LaTeX源码、零文字重叠截断、零占位符残留），保留每页演讲者备注栏讲稿并嵌入所需媒体。**强制执行视觉自检闭环**：生成后复用`scripts/office_compat.py`的`convert_to_pdf`转为临时PDF，再用`pymupdf`（`fitz`）与`PIL`渲染为2×2拼图PNG逐页目检（小字或疑似问题页单页放大确认），检查版式节奏、重叠截断、公式渲染、配图清晰度与裁切、占位符及备注栏；发现缺陷立即修正重出并复检，直至目检通过。清理临时PDF与检视PNG后再回写`Pre信息.md`的当前状态和版本交付物表

## Pre类型怎么区分

| Pre类型 | 适用场景 | 步骤深浅 |
|---|---|---|
| 个人短Pre/课堂小展示 | 3–5分钟课堂发言、读后分享、临时小汇报 | 跳过第2步分工表；第3步简化为“观点+1–2个论据+小结”；第5步Q&A精简为2–3个或按需跳过；若生成pptx仍需走快速视觉自检，防止重叠、截断与公式乱码 |
| 个人正式Pre | 课程大作业、期中/期末个人展示 | 跳过第2步分工表，走完其余步骤 |
| 小组Pre | 多人合作展示 | 完整走完八步；第2步必须先确认`<前缀>_分工表.md`，第3–4步只展开用户负责部分与前后衔接，第6步增加衔接与整合检查 |

## 产出

所有本次Pre产物集中在`Pre/<前缀>/`子目录下（`<前缀> = <课程名>_<Pre类型>_<YYYY-MM-DD>`）：

- `<前缀>_Pre信息.md`（状态文件，原地增量更新）
- `<前缀>_分工表.md`（仅小组模式，状态文件，原地增量更新）
- `<前缀>_底稿_v1.md`、`_v2.md`…（中文底稿，修改递增版本号）；提交语言不是中文时另有`<前缀>_底稿_v<n>.<语言代码>.md`
- `<前缀>_v<n>.pptx`（非中文提交为`<前缀>_v<n>.<语言代码>.pptx`）
- `媒体/`里的图表、配图、音视频等素材

旧版`演示文稿/`目录（含直接平铺文件与历史子目录）保持原地兼容，不强制迁移。

## 分支

- 用户中途回来修改内容：先读入该Pre子目录的`Pre信息.md`和最新底稿，在递增的新版本底稿上改动，再同步翻译（如需）和重新生成对应版本的`.pptx`
- 用户要套用学校或团队指定模板：以用户提供的模板和视觉要求为基准，由agent原生能力直接设计与生成`.pptx`；必要时提醒用户在PowerPoint中微调细节

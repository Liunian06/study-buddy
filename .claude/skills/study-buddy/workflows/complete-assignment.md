# 完成作业

完成case study、task、报告、习题等作业，个人或小组都适用。

## 适用条件

- 进入：用户说“这个case study怎么写”“帮我做这个task”“这份个人作业”
- 不进入：作业是pre，改去[prepare-presentation.md](prepare-presentation.md)；是课程论文，改去[write-course-paper.md](write-course-paper.md)；是正在进行的考试或限时测验，不代答

## 输入

- 作业要求（题目、案例材料、评分标准、字数或格式、交付形式）。文件按类型读取：纯文本（如`.txt`、`.md`）直接读取，图片走图像转写或视觉读取，PPT（`.ppt`、`.pptx`）、Word（`.doc`、`.docx`）、PDF（`.pdf`）和Notebook（`.ipynb`）交给`ocr_cli.py`解析，类型选作业要求
- 个人还是小组。读取该课的`课程信息.md`，取材用手头的讲义、草稿、课件和题目。

## 步骤

1. 定位与拆要求：先确定课程，按题目查找旧稿（含旧版平铺文件），匹配后沿用原目录和版本，进入续做分支。改期只更新任务信息。考核新增或变更只写入该课的`课程信息.md`。考核截止日期新增或变动时，按[学期规划的受影响周重排规则](plan-semester.md#分支)处理移出周与移入周（如有），并同步更新受影响的近期待办。
   - 找不到旧稿时，按作业类型和截止日期新建`作业/<前缀>/`，套用[作业信息模板](../assets/templates/assignment-info.template.md)，按需建`媒体/`。同日不同任务用题目区分，确实分不清时问一句。见[任务定位与续做](../references/data-layout.md#任务定位与续做)。
   - 按[assignment.md](../references/assignment.md)记下题目、要回答的问题、交付物、评分点和老师指定的上传文件名。单次要求优先，`课程信息.md`里的“格式与提交要求”补缺。按[交付细则](../references/deliverables.md#提交语言)确定语言安排，有信息表时原地更新。
2. 分模式：个人模式（含轻量习题）直接进入下一步。小组模式先按[group-work.md](../references/group-work.md)在子目录内建`<前缀>_分工表.md`并持续原地更新；用户确认自己负责的部分之前，不往下做
3. 按类型完成：按[assignment.md](../references/assignment.md)中该类型的做法产出正文，套用[assignment.template.md](../assets/templates/assignment.template.md)（习题可按题号精简排版），存为`<前缀>_底稿_v1.md`（后续实质修改递增为`_v2.md`、`_v3.md`…，同步更新`<前缀>_作业信息.md`）。按[取材与补学](../references/assignment.md#取材与补学)逐题做。图表、截图等素材按[交付细则](../references/deliverables.md)放入`媒体/`，底稿用相对路径引用。
4. 按[本轮语言安排](../references/deliverables.md#提交语言)准备定稿，按需翻译。
5. 按[交付细则](../references/deliverables.md#生成提交文件)生成本次所需的正式件，使用老师指定的格式和上传文件名，表格和代码等正式件直接放在任务目录。
6. 交付前用[共用清单](../references/deliverables.md#自查)核对实际要交的文件，小组按本次提交范围核对。

## 轻量习题简化

一次性小习题同样建`作业/<前缀>/`子目录做隔离，`<前缀>_作业信息.md`精简版保留所有已填写字段，包括题目、截止日期、提交语言、版本表及实际存在的单次评分点、格式与提交约束，只省略空字段。

## 产出

新版作业产物放在`作业/<前缀>/`：

- `<前缀>_作业信息.md`（状态文件，原地增量更新）
- `<前缀>_分工表.md`（仅小组模式，状态文件，原地增量更新）
- `<前缀>_底稿_v1.md`、`_v2.md`…（中文底稿），按需另存翻译稿
- 本次要求的提交文件，如DOCX、PDF、表格或代码文件。
- `媒体/`（按需创建）里的图表、截图等素材。

## 分支

- 续做：读取最新底稿和已有作业信息表、分工表，按[交付细则](../references/deliverables.md)改稿，重出走第4–6步。
- 用户明确要求完整带学时，带着原题和待补知识点进入[跟课学习](study-with-notes.md)，学完回到原题续做。

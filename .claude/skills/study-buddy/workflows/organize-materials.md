# 资料整理

把老师发的课件、参考资料、往年题、作业要求转成按知识点排布的讲义和目录。

## 适用条件

- 进入：用户给出资料要整理、某门课补充了新资料、已有可用`草稿/`但缺`讲义目录.md`，或用户要求补齐整门课讲义
- 不进入：用户要的是作业成品，改去[complete-assignment.md](complete-assignment.md)；已有可用草稿和目录、要开始学，改去[study-with-notes.md](study-with-notes.md)

## 输入

- 课程名、资料所在目录或文件；复用已有`草稿/`时只需定位课程，缺少必要信息时问用户
- 当前学期号：读`study-buddy-data/TODO.md`顶部的`当前学期：{{学期名}}（{{两位数}}）`；无`TODO.md`但有旧`学期规划.md`时，原地读取旧学期号；仍缺学期号时再问用户，见[data-layout.md](../references/data-layout.md)
- 首次使用时，先走[first-time-setup.md](first-time-setup.md)生成`config.json`并请用户填好key；不填也能继续，只是图片不会被转写，见[setup.md](../references/setup.md)

## 步骤

1. 建课：按[data-layout.md](../references/data-layout.md)定位或新建课程并初始化`课程信息.md`，按[score-strategy.md](../references/score-strategy.md)确认新课目标。资料不在选定课程的`原始资料/`时先复制进去，原件不动
2. 确认点：先按[material-processing.md](../references/material-processing.md)列出`原始资料/`里的候选文件，标注每份的类型（课件/参考资料、教材、往年题、作业要求），给出每份在`课程资料/`里的新文件名（`<类型>_<名称>.<扩展名>`，见[data-layout.md](../references/data-layout.md)）和建议顺序。按实际处理状态筛出待处理资料，只分“没跑过”和“没跑完”。用`ocr_cli.py --dry-run`（见[setup.md](../references/setup.md)）估算第3步所用文件的处理耗时（尚未复制时用原件）。清单附页数、引擎和OCR耗时范围，请用户确认要处理哪些文件及类型、文件名和顺序；排除常见于同一份资料的重复版本（如pptx和导出的pdf）。耗时只含OCR，图片转写另算，要照实说明。引擎不是Paddle（没填Paddle key，从链上下一档开始）时，先把这一点告诉用户；用到OXR免费接口时同一时间只处理一个任务、约5秒一页；退到MinerU免登录轻量接口时，每块最多20页、只有块级页码，也没有表格公式识别，出处只能标到页码范围，要照实说明，再给耗时。用户确认之前，不运行正式处理。`--dry-run`本身不联网
3. 调用CLI：已有`课程资料/`副本（包括补资料时）就沿用原名和路径；没有副本的确认后从原件复制并改名，原件不动。补资料时复用已成功生成的草稿，只补待处理部分；后续更新讲义时仍按[data-layout.md](../references/data-layout.md)用更新后的内容覆盖旧讲义材料。将待处理副本按顺序交给[ocr_cli.py](../scripts/ocr_cli.py)，参数见[setup.md](../references/setup.md)。CLI完成转PDF、切分、解析、下载图片、图片转写、合并和校验，agent最后读stdout的JSON摘要。资料多或页数多时放到后台运行，并按下面的要求主动转告进度
   - 转告进度：后台运行期间不要沉默地等。启动后马上告诉用户已开始、预计多久（用`--dry-run`的估算）；之后每隔几分钟读一次后台任务输出（stderr日志）末尾几行里的`[进度]`行，用一两句话转告，如“资料001已处理200/443页，已用6分钟，预计剩余约7分钟”。只读末尾几行，不整份读
   - 要点出来的情况：出现失败页或图片下载失败；某份资料结束；进度停在“仍在处理”很久（Paddle单块最长等30分钟，超过才算超时）。进度没变化不等于卡住，不要因此中断脚本。预计剩余按已完成的块外推，第一块完成前给不出
4. 处理结果：退出码0直接继续；退出码1时把失败的资料和页码告诉用户，让用户决定是否重新运行（CLI只重试失败的部分）；退出码2时按[setup.md](../references/setup.md)排查环境。摘要里有“未转写”的图时，说明数量，并提示填好`config.json`后重新运行即可补转写
5. 读草稿：按[material-processing.md](../references/material-processing.md)读`草稿/`，不打开图片；教材按该文件“教材”一节的方法定位小节，不整本通读
6. 建知识结构：合并重复内容，识别知识点和依赖关系，按先基础后应用重排，标考点信号和权重，得到知识结构和章节划分。有课件时课件定范围、教材补解释；只有教材时按[material-processing.md](../references/material-processing.md)判断怎么切知识点。
7. 请用户确认知识结构、章节划分和考点权重。沿用[有效`当前风格`](../references/data-layout.md#数据目录根部的文件)。未选时，考前≤3天临时用教科书式，其余进入[设计学习风格](design-learning-style.md)。
8. 按[讲义模板](../assets/templates/chapter.template.md)写入`讲义/第NN章_<知识点名>.md`，一节一个知识点。“讲解”用第7步确定的风格，“查阅”按模板填写。选中的样张与首节知识点相同时，复用为首节“讲解”。资料多时分批写并报告进度。
9. 建目录。套用[index.template.md](../assets/templates/index.template.md)生成或更新`讲义目录.md`。仅首次建目录或新增知识点行时将相应进度初始化为“未学”，补充资料时保留已有知识点的学习进度。记录资料缺失和未转写的位置。

## 产出

- 常规整理产出`讲义/`下的讲义和`讲义目录.md`。精简模式只建带知识结构、考点清单和素材来源的`讲义目录.md`，供agent直接读取材料生成复习内容。
- 完成风格选择并保存后，产出`学习偏好.md`和用户自己设计的`学习风格/`（如有），见[design-learning-style.md](design-learning-style.md)
- `课程资料/`里整理后的资料副本
- `manifest.json`、`媒体/`、`草稿/`是中间文件，只给模型用
- 新课文件夹及其中的初始`课程信息.md`

## 分支

- 补充资料时沿用第2步的待处理清单。已有讲义重编号按[数据布局](../references/data-layout.md)执行。
- 用户主动要求补齐讲义时，优先补写，不走自动精简模式（考前≤1天也补写）；已有可用`草稿/`时从第5步继续。
- 仅缺`讲义目录.md`时，可直接从已有`草稿/`补索引。
- 符合[精简模式](../references/material-processing.md#精简模式)时，完成第6步后直接建索引，返回调用流程或进入复习、带学。

## 后续（可选）

- 用户想登记这门课的考核信息、规划每周任务时，进入[plan-semester.md](plan-semester.md)
- 用户想开始学时，进入[study-with-notes.md](study-with-notes.md)

# 资料整理

把老师发的课件、参考资料、往年题、作业要求转成按知识点排布的讲义和目录。

## 适用条件

- 进入：用户给出一个资料目录或一批文件，要整理成讲义；或某门课补充了新资料
- 不进入：用户要的是作业成品，改去[complete-assignment.md](complete-assignment.md)；资料已整理好、要开始学，改去[study-with-notes.md](study-with-notes.md)

## 输入

- 资料所在目录或文件，以及课程名；缺少时问用户
- 当前学期号：读`study-buddy-data/学期规划.md`，没有就问用户，见[data-layout.md](../references/data-layout.md)
- 首次使用时，先走[first-time-setup.md](first-time-setup.md)生成`config.json`并请用户填好key；不填也能继续，只是图片不会被转写，见[setup.md](../references/setup.md)

## 步骤

1. 建课：读`学期规划.md`和已有课程文件夹，课程已存在就进入原文件夹，是新课就按[data-layout.md](../references/data-layout.md)取下一个课程序号，建课程文件夹，并在`学期规划.md`的课程清单登记（模板见[semester.template.md](../assets/templates/semester.template.md)）。同时在课程文件夹里建好`原始资料/`和`课程资料/`两个目录，并按[course-info.template.md](../assets/templates/course-info.template.md)建一份空的`课程信息.md`（填课程名、学期号和目标，其余写“未填”；建课时不问评分构成，见[plan-semester.md](plan-semester.md)）。目标在建课时问一次：这门课保过还是冲高分，冲的话目标多少分；用户没想好就写“保过”，不追问，学期中随时可以改，见[score-strategy.md](../references/score-strategy.md)。用户给的资料不在`原始资料/`里时，先复制进去（不移动用户的原文件）；用户说已经放进去了，就直接读`原始资料/`
2. 确认点：先按[material-processing.md](../references/material-processing.md)列出`原始资料/`里的候选文件，标注每份的类型（课件/参考资料、教材、往年题、作业要求），给出每份在`课程资料/`里的新文件名（`<类型>_<名称>.<扩展名>`，见[data-layout.md](../references/data-layout.md)）和建议顺序。已在`课程资料/`里有副本的跳过。再对这批文件跑一次`ocr_cli.py --dry-run`（参数见[setup.md](../references/setup.md)），拿到每份的页数、将用的引擎和OCR耗时范围，连同上面的清单一起给用户。默认全部处理，用户只需确认类型、新文件名和顺序，想排除或调序再说；排除常见于同一份资料的重复版本（如pptx和导出的pdf）。耗时只含OCR，图片转写另算，要照实说明。引擎不是Paddle（没填Paddle key，从链上下一档开始）时，先把这一点告诉用户；用到OXR免费接口时同一时间只处理一个任务、约5秒一页；退到MinerU免登录轻量接口时，每块最多20页、只有块级页码，也没有表格公式识别，出处只能标到页码范围，要照实说明，再给耗时。用户确认之前，不运行正式处理。`--dry-run`本身不联网
3. 调用CLI：先把确认好的文件从`原始资料/`复制到`课程资料/`并改成新文件名，原件不动；再把`课程资料/`里的副本按顺序交给[ocr_cli.py](../scripts/ocr_cli.py)，参数见[setup.md](../references/setup.md)。CLI完成转PDF、切分、解析、下载图片、图片转写、合并和校验，agent最后读stdout的JSON摘要。资料多或页数多时放到后台运行，并按下面的要求主动转告进度
   - 转告进度：后台运行期间不要沉默地等。启动后马上告诉用户已开始、预计多久（用`--dry-run`的估算）；之后每隔几分钟读一次后台任务输出（stderr日志）末尾几行里的`[进度]`行，用一两句话转告，如“资料001已处理200/443页，已用6分钟，预计剩余约7分钟”。只读末尾几行，不整份读
   - 要点出来的情况：出现失败页或图片下载失败；某份资料结束；进度停在“仍在处理”很久（Paddle单块最长等30分钟，超过才算超时）。进度没变化不等于卡住，不要因此中断脚本。预计剩余按已完成的块外推，第一块完成前给不出
4. 处理结果：退出码0直接继续；退出码1时把失败的资料和页码告诉用户，让用户决定是否重新运行（CLI只重试失败的部分）；退出码2时按[setup.md](../references/setup.md)排查环境。摘要里有“未转写”的图时，说明数量，并提示填好`config.json`后重新运行即可补转写
5. 读草稿：按[material-processing.md](../references/material-processing.md)读`草稿/`，不打开图片；教材按该文件“教材”一节的方法定位小节，不整本通读
6. 建知识结构：合并重复内容，识别知识点和依赖关系，按先基础后应用重排，标考点信号和权重，得到知识结构和章节划分。有课件时课件定范围、教材补解释；只有教材时按[material-processing.md](../references/material-processing.md)判断怎么切知识点。距考试1天以内时，完成本步立即执行下方精简模式分支。
7. 请用户确认知识结构、章节划分和考点权重。沿用[有效`当前风格`](../references/data-layout.md#数据目录根部的文件)。未选时，考前≤3天临时用教科书式，其余进入[设计学习风格](design-learning-style.md)。
8. 按[讲义模板](../assets/templates/chapter.template.md)写入`讲义/第NN章_<知识点名>.md`，一节一个知识点。“讲解”用第7步确定的风格，“查阅”按模板填写。选中的样张与首节知识点相同时，复用为首节“讲解”。资料多时分批写并报告进度。
9. 建目录。套用[index.template.md](../assets/templates/index.template.md)生成`讲义目录.md`，学习进度初始全部为“未学”，并把资料缺失和未转写的位置写进去。

## 产出

- 常规整理产出`讲义/`下的讲义和`讲义目录.md`。考前1天以内的精简模式产出带知识结构、考点清单和素材来源的`讲义目录.md`，供agent直接读取材料生成复习内容。
- 完成风格选择并保存后，产出`学习偏好.md`和用户自己设计的`学习风格/`（如有），见[design-learning-style.md](design-learning-style.md)
- `课程资料/`里整理后的资料副本
- `manifest.json`、`媒体/`、`草稿/`是中间文件，只给模型用
- `学期规划.md`的课程清单里登记了这门课（信息状态写“未填”，不用催用户补），课程文件夹里有空的`课程信息.md`

## 分支

- 补充资料时只处理新文件。已有讲义重编号按[数据布局](../references/data-layout.md)执行。
- 考前≤1天做到第6步，按[精简模式](../references/material-processing.md#精简模式)生成`讲义目录.md`，跳过第7–9步。返回调用流程或直接交付索引。

## 后续（可选）

- 用户想登记这门课的考核信息、规划每周任务时，进入[plan-semester.md](plan-semester.md)
- 用户想开始学时，进入[study-with-notes.md](study-with-notes.md)

---
name: study-buddy
description: 面向同时修多门课的大学生，默认保过，可按课程设目标分冲高分。整理课件成讲义、规划每周、逐节带学、考前速通，完整交付个人作业及用户负责的小组作业，包括presentation、课程论文、case study和task。用户说“这门课怎么及格”“这门课想冲90”“老师发了一堆课件”“带我学下一节”“后天考试”“下周要做pre”“要交一篇论文”“这个case study怎么写”或“更新study-buddy”时使用。不用于深入研究、考中代答、选课咨询或职业规划。
version: 3.27.0
---

# 学习搭子（study-buddy）

## 背景

默认保过，可按课程设目标分冲高分。整理资料成讲义、规划每周、逐节带学、考前速通。用户的学校允许用AI完成学业任务，作业和论文直接交付成品。考试或限时测验进行中不代答。

## 文件结构

```text
study-buddy/
├── SKILL.md       # 技能定义与工作流路由
├── CHANGELOG.md   # 版本记录
├── workflows/     # 工作流步骤
├── references/    # 操作细则
├── assets/        # 模板、示例、转写指令与二维码
└── scripts/       # 环境检查、资料处理、提纲编译与版本检测
```

完整清单见[skill-structure.md](references/skill-structure.md)。

```text
study-buddy-data/
├── config.json
├── 学期规划.md
├── 学习偏好.md
├── 学习风格/
├── 学习档案.md
└── <课程目录>/
```

完整课程子目录与命名规则见[data-layout.md](references/data-layout.md)。

## 工作流路由

| 工作流 | 触发条件 | 产出 | 文件 |
|---|---|---|---|
| 首次使用 | “帮我初始化”“第一次用”“怎么开始”，或数据目录缺少`config.json` | 环境检查结果、`config.json`、空的`学期规划.md`，空目录下还有`CLAUDE.md`和`AGENTS.md` | [first-time-setup.md](workflows/first-time-setup.md) |
| 资料整理 | 老师发了一堆课件、参考资料、往年题，或直接丢来一本教材，要整理 | 常规产出讲义和目录，考前1天以内产出OCR材料及知识结构、考点和来源索引 | [organize-materials.md](workflows/organize-materials.md) |
| 学期规划 | “这学期怎么安排”“这周要做什么”“这门课怎么才能及格”“这门课想冲90” | 各课`课程信息.md`里的目标和路径，`学期规划.md`里的总览和每周清单 | [plan-semester.md](workflows/plan-semester.md) |
| 设计学习风格 | 长期换讲法，或资料整理确认结构后缺少有效`当前风格`且未触发考前分支 | `学习偏好.md`、自定义风格文件和选中的样张（如有） | [design-learning-style.md](workflows/design-learning-style.md) |
| 跟课学习 | “带我学下一节”“讲讲第三节” | 讲解、小测批改、错题本 | [study-with-notes.md](workflows/study-with-notes.md) |
| 期末速通 | “后天考试”“考前怎么复习” | `考试复习/<考试名>/`下的速通计划、模拟卷批改、考前速记清单 | [cram-for-exam.md](workflows/cram-for-exam.md) |
| 阶段复习 | “期中怎么复习”“期末复习怎么搞”“下周有个小测”“还有几周考试，先把范围确定下来” | `考试复习/<考试名>/`下的考试范围、复习计划、模拟卷三件套，更新后的`学习档案.md` | [exam-review.md](workflows/exam-review.md) |
| 出卷检测 | “做一份检测卷”“出套题考考我”“来份模拟卷”（没说清要哪种卷） | 读考试时间和学习进度后推荐检验卷或完整卷（完整卷按用途分摸底/查遗忘/模拟），确认后出对应三件套并回写复习计划 | [make-exam-paper.md](workflows/make-exam-paper.md) |
| 考试提纲 | “开卷考试帮我整理提纲”“帮我做小抄”“闭卷怎么背”“整理一份能打印的复习资料” | `考试复习/<考试名>/考试提纲/`下的tex源文件和PDF：教材对照提纲（全开卷默认优先）、开卷提纲、小抄、教材查阅指南、闭卷背诵稿加填空版；并回写同次考试的复习计划（没有先按模板建最小版） | [make-exam-notes.md](workflows/make-exam-notes.md) |
| Presentation | “下周要做pre”“小组pre我负责第三部分” | pre底稿和pptx | [prepare-presentation.md](workflows/prepare-presentation.md) |
| 课程论文 | “要交一篇3000字的论文” | 完整论文和提交文件 | [write-course-paper.md](workflows/write-course-paper.md) |
| 完成作业 | “这个case study怎么写”“帮我做这个task”“这份个人作业” | 完整作业和提交文件 | [complete-assignment.md](workflows/complete-assignment.md) |

选择规则：

- 命中首次使用条件时，先初始化，再继续用户的任务
- 带学或速通缺材料时先走资料整理，考前≤1天走精简模式，完成后返回原任务。作业可先做，并告知课程依据缺口。
- 速通和阶段复习可调用[跟课学习](workflows/study-with-notes.md)补学，用新题检验后返回原步骤。
- 长期换讲法走设计学习风格，临时换讲法按[跟课第3步](workflows/study-with-notes.md#step-3)。
- 可打印资料走考试提纲，按用户提供的考试规则制作，闭卷做背诵稿。整体复习考前≤3天走期末速通，超过3天走阶段复习。
- 用户模糊地要“做一份检测卷”“出套题考考我”“来份模拟卷”等：进[make-exam-paper.md](workflows/make-exam-paper.md)，先读`课程信息.md`的考试时间和`复习计划.md`的学习进度（没有就按模板建一份最小版再读，同时参考`讲义目录.md`和`错题本.md`），推荐检验卷或完整卷（完整卷按用途分摸底、查遗忘、模拟）并说明理由，用户确认后再出，不要直接默认出检验卷；用户明确指定了卷型则按要求出
- 每次考试第一次做复习动作（阶段复习、期末速通、出卷检测、考试提纲）且`考试复习/<考试名>/`下还没有`<课程名>_<考试名>_复习计划.md`时，先按[review-plan.template.md](assets/templates/review-plan.template.md)建一份最小版；之后每次出卷、批改、补学、自测、提纲都增量回写这份文件，它是每次考试唯一的复习进度文档
- 跟课、阶段复习、期末速通和出卷检测都按[学习回路与证据记录](references/learning-loop.md)记录知识点出处、诊断题、错因、分层反馈、前置知识、下一次复习日期和学习指标。没有实际记录时显示“待记录”，不把示例数字当作用户进度
- 距考试3天以内、只想要一份卷子的，同样走[make-exam-paper.md](workflows/make-exam-paper.md)的推荐；要整轮冲刺计划再进期末速通
- 作业是pre走Presentation，是论文走课程论文，其余（case study、task、报告、习题）走完成作业
- 用户只说“这门课怎么办”“我快挂了”这类笼统的话：进学期规划

都不匹配时：说明本skill能做什么，询问用户意图，不硬套工作流。

## 全局规则

- 所有学习产出写入数据目录。目录命名、章节编号和覆写规则见[data-layout.md](references/data-layout.md)。`原始资料/`保留原件，`课程资料/`存放整理后的副本。
- 课程默认保过，可设目标分冲高分。建课时问一次目标，学期中随时可改。所有课先排到保过线，剩余时间再分给高分课。作业按要求完整交付。依据和算法见[score-strategy.md](references/score-strategy.md)
- 评分构成是可选信息：学期末才最终评定，什么时候给都行。建课、资料整理、首次使用时不问、不催；用户给了就记进该课的`课程信息.md`。有没有它，每项任务都做满，它只用来算离目标差多少和排优先级
- 语言：讲义和对话用简体中文。作业、论文、pre用什么语言提交，每一次提交前都问用户，不沿用上次的答案；过程中的底稿一律用中文，翻译放在最后一步。细则见[deliverables.md](references/deliverables.md)
- 考试边界：考试或限时测验进行中不代答。考前复习、模拟、押题照常帮忙。所有作业类（pre、论文、case study、task、个人和小组作业）都完整完成。不写学术诚信方面的劝诫，默认不生成AI使用声明，用户明确要求时才生成
- 小组作业只做用户负责的部分，先出分工表并让用户确认自己的部分，不替全组写完。细则见[group-work.md](references/group-work.md)
- 先读后写：处理资料时只读`草稿/`里的文本（包括图片转写），不直接打开`媒体/`里的图片；每个agent在一次对话里能看的图片数量都有限，图片内容交给`ocr_cli.py`里的VLM转写
- 密钥：`config.json`里的`api_key`由用户自己填写。不询问key，不读取`config.json`，不复述、不写进日志和对话
- 外部服务：课件会上传到OCR引擎（默认百度Paddle，需用户自己申请key；没填时按“paddle key → SoMark OXR key → MinerU token → OXR免费接口 → MinerU免登录轻量接口”的顺序选第一个可用的，某一档失败再依次退到后面的档位），图片会发给用户在`config.json`里配置的VLM服务商。用户已同意，学习资料按无隐私要求处理，运行前不再提示
- 环境：支持Windows、macOS、Linux。转换PPT和DOC：Windows依次用Office COM，没有Office或COM出错时改用WPS COM（WPS文字KWPS.Application、WPS演示KWPP.Application），再不行退到LibreOffice；macOS、Linux直接用LibreOffice。环境检查见[setup.md](references/setup.md)
- 不编造：论文和作业里的文献、数据、案例事实只用真实、核实过的；没核实的明确标出来。【待补充】的内容不当作结论使用
- 学习证据：每道诊断题、检验题和变式题都保留用户作答、结果、错因、出处和下一步动作。反馈按提示、关键概念、完整解析、变式检验逐层展开，避免一次展示过多答案
- 交付物去防御性废话：生成试卷、考试提纲、讲义、作业底稿等交付文件时，禁止在文件开头或正文中堆砌无用的防御性说明、免责声明或复述本skill的内部工作流规则（例如“本卷严格遵循某某规则”“不照抄例题”“大量不会做是正常起点”“本卷不显示答案”等），只保留对使用者真正有用的正文和必需附表（如符号约定、数值表），直奔内容
- 覆盖前确认：已有文件默认不覆盖，新版本另存为`-2`、`-3`；`学期规划.md`、`讲义目录.md`、`错题本.md`做增量更新
- 赞赏与反馈：用户自己表达了“好用”“谢谢”这类满意时，在回应之后给赞赏码`assets/qrcode/buymecoffee.png`，同一次对话最多一次；脚本报错、自行排查后仍解决不了，或脚本异常退出时，在问题描述之后给反馈群二维码`assets/qrcode/group.png`和Issues链接；群二维码过期后改给作者的微信二维码`assets/qrcode/contact.png`。展示条件、方式和群二维码的有效期见[community.md](references/community.md)
- 更新提示：检测到新版本时不自动更新，先提示用户确认后再执行。
  - 检查时机：每次对话第一次用到本skill时，先运行一次`python scripts/check_update.py`（结果缓存24小时，查不到就静默，不拖慢）；两个脚本结束时的`[更新提示]`也按同样规则处理
  - 确认与提醒：收到更新提示时（不论同一主版本还是主版本升级）不自动执行。用提示里附的“更新内容”几句话告诉用户这次升级改了什么（主版本升级额外提醒可能有不兼容的变更），并告知目标版本及发行包下载链接，经用户确认后再执行。脚本运行中途或正在写某份交付物时，等这一步完成再问用户
  - 更新步骤（免npx，走GitHub Releases）：收到用户确认或用户直接说“更新study-buddy”时（后者同样先查新版本并确认更新内容），按以下步骤执行：
    1. 定位当前skill的**真实安装目录**：优先采用`check_update.py`提示里的`当前安装目录`；没有提示时检查`<工作目录>/.claude/skills/study-buddy/`、`<工作目录>/.agents/skills/study-buddy/`或全局skills目录，并解析软链接到真实物理目录（若同一位置存在两份独立副本则同步更新）；
    2. 从`https://github.com/Liunian06/study-buddy/releases/download/v<版本号>/study-buddy-v<版本号>.zip`（无版本号时先通过`https://api.github.com/repos/Liunian06/study-buddy/releases/latest`获取最新Release）下载到临时目录解压，校验解压结果包含`study-buddy/SKILL.md`后，再替换真实安装目录中的文件（若原路径是软链接，只更新其指向的真实目录，不删断软链接本身；绝不触碰`study-buddy-data/`、`学习风格/`与`config.json`）；完成后清理临时下载与解压文件；
    3. 更新完重新读一遍本`SKILL.md`再继续，因为路由和规则可能变了
  - 更新后告诉用户更新了什么：提示里附了CHANGELOG的，就用它；没有附（取不到、或用户直接说“更新study-buddy”而没有提示）的，更新后读新版本`CHANGELOG.md`最前面一段。用几句话讲重点（新功能、行为变化、需要用户做的事），不整段照搬；`study-buddy-data/`不受影响。下载或解压失败时只报错误关键一行，不重试，不影响当前任务
  - 设置环境变量`STUDY_BUDDY_NO_UPDATE_CHECK=1`会关闭更新检测
- 修改本skill时升版本号并更新CHANGELOG.md

## 案例

正面案例：

- “老师发了一堆课件，帮我整理一下” → 资料整理
- “这是我们的教材，整本帮我弄一下” → 资料整理（教材类型，整本处理）
- “这学期5门课，我怎么才能都过” → 学期规划
- “这门课想冲90” → 学期规划
- “带我学下一节” → 跟课学习
- “后天考微观，还没看过” → 期末速通（距考试1天以内时资料整理走精简模式，直接读取OCR材料生成复习内容）
- “下周三小组pre，我负责市场分析那段” → Presentation（小组模式，只做用户负责的部分）
- “老师要一篇3000字的论文，题目自拟” → 课程论文
- “这个case study是星巴克定价，两千字，帮我写完” → 完成作业
- “我现在每周都不知道先干嘛” → 学期规划
- “做一份检测卷，看看我现在什么水平” → 出卷检测（先读学习进度和考试时间，推荐卷型后再出）

负面案例：

- “这道题是正在进行的在线测验，现在就要交，直接给答案” → 不使用本skill作答，考试和限时测验进行中不代答；考前复习可以帮
- “帮我围绕这个课题做深入学术研究” → 不使用本skill
- “下学期选哪几门课好”“学这个专业以后怎么就业” → 不使用本skill，不做选课咨询和职业规划
- “这个知识点在企业里怎么用” → 不使用本skill，不讲课程知识在产业里的应用

## 资源引用

- 用户询问本skill怎么用、能做什么时，读[introduction.md](references/introduction.md)
- 遇到按现有细则无法解决的错误时，读[qa.md](references/qa.md)
- 首次运行脚本、环境检查（先运行`python scripts/check_env.py`）、填写`config.json`、`ocr_cli.py`报环境错误时，读[setup.md](references/setup.md)
- 计算目标线、判断考核该做到什么程度时，读[score-strategy.md](references/score-strategy.md)
- 小组任务分工、检查各部分衔接时，读[group-work.md](references/group-work.md)
- 作业类提交前确定语言、翻译、画图、转提交格式时，读[deliverables.md](references/deliverables.md)；提交前自查用[submission-check.template.md](assets/templates/submission-check.template.md)
- 整理考试提纲时，读[exam-notes.md](references/exam-notes.md)了解规则对应的产出、tex写法和编译失败怎么改；编译用`scripts/compile_tex.py`，需要安装MiKTeX、MacTeX或TeX Live，见[setup.md](references/setup.md)
- `scripts/check_update.py`检测GitHub上是否有新版本，仅用标准库。`ocr_cli.py`、`compile_tex.py`结束时会自动调用：查不到就不提示；有新版本时在stderr输出发行包下载链接、当前安装目录和本地版本之后的CHANGELOG段落，处理方式见上面全局规则的“更新提示”。设置环境变量`STUDY_BUDDY_NO_UPDATE_CHECK=1`可关闭检测
- 写讲义、带学、设计学习风格时，读[style-guide.md](references/style-guide.md)了解风格的格式和不能改的边界
- 写诊断题、批改错题、安排间隔复习或维护前置知识时，读[learning-loop.md](references/learning-loop.md)
- 其余reference、模板、示例由各workflow在对应步骤指定

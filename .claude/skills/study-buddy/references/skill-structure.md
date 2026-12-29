# Skill文件结构

```text
study-buddy/
├── SKILL.md                           # 技能定义与工作流路由
├── CHANGELOG.md                       # 版本记录
├── workflows/
│   ├── first-time-setup.md            # 首次使用
│   ├── organize-materials.md          # 资料整理
│   ├── plan-semester.md               # 学期规划
│   ├── design-learning-style.md       # 设计学习风格
│   ├── study-with-notes.md            # 跟课学习
│   ├── cram-for-exam.md               # 期末速通
│   ├── exam-review.md                 # 阶段复习（期中/期末）
│   ├── make-exam-paper.md             # 根据学习进度和考试时间推荐检验卷或完整卷
│   ├── make-exam-notes.md             # 教材对照提纲、开卷提纲、小抄、教材查阅指南、闭卷背诵稿
│   ├── prepare-presentation.md        # Presentation
│   ├── write-course-paper.md          # 课程论文
│   └── complete-assignment.md         # 完成作业
├── references/
│   ├── introduction.md                # 使用指南
│   ├── qa.md                          # 疑难问题处理
│   ├── setup.md                       # 各平台Python依赖、Office/WPS COM与LibreOffice检查、OCR接口检查、config.json填法、ocr_cli.py参数与退出码
│   ├── data-layout.md                 # 数据目录、课程与章节编号、命名与覆写规则
│   ├── skill-structure.md             # Skill完整文件清单
│   ├── score-strategy.md              # 保过/高分目标、差距计算、考核性价比与方案
│   ├── material-processing.md         # 范围确认、草稿与图片转写读法、知识重排、考点信号、讲义写法
│   ├── semester-planning.md           # 截止时间倒排、风险排序、每周负荷
│   ├── guided-study.md                # 讲解深度、换讲法、小测题型、错题记录
│   ├── learning-loop.md               # 来源证据、分层反馈、前置知识、间隔复习与指标
│   ├── style-guide.md                 # 学习风格的格式、位置、约束与设计方法
│   ├── styles/
│   │   ├── textbook.md                # 教科书式（默认）
│   │   ├── socratic.md                # 苏格拉底式
│   │   ├── story.md                   # 故事式
│   │   └── plain.md                   # 大白话式
│   ├── exam-cramming.md               # 摸底、时间分配、检索/间隔/交错练习、往年题、模拟
│   ├── exam-review.md                 # 范围、掌握度六档、摸底驱动循环、动作策略集、试卷三件套
│   ├── exam-notes.md                  # 考试规则对应产出、提纲与TeX写法、编译排错
│   ├── community.md                   # 赞赏码与反馈群二维码的给出时机、方式及群码有效期
│   ├── presentation.md                # 评分、结构、视觉设计与版式、真实配图与叙事图表、讲稿、Q&A、视觉自检
│   ├── course-paper.md                # 论文结构、GB/T 7714、文献检索与核实
│   ├── assignment.md                  # 作业要求拆解、case study结构、task与习题交付
│   ├── group-work.md                  # 分工、RACI、衔接与整合检查
│   └── deliverables.md                # 提交语言与翻译、Agent制图、底稿与提交文件的关系、格式转换
├── assets/
│   ├── templates/
│   │   ├── semester.template.md       # 学期规划.md（跨课总览）
│   │   ├── course-info.template.md    # 课程信息.md（单课考核信息）
│   │   ├── index.template.md          # 讲义目录.md
│   │   ├── chapter.template.md        # 一节讲义（讲解与查阅）
│   │   ├── preference.template.md     # 学习偏好.md
│   │   ├── project-rules.template.md  # 空目录初始化时写入CLAUDE.md和AGENTS.md的项目规则
│   │   ├── exam-open.template.tex     # 开卷提纲（目录、术语/公式/题型速查表）
│   │   ├── exam-open-textbook.template.tex # 教材对照提纲（全开卷默认优先，关键词-教材索引表、全面押题及原文分点答案）
│   │   ├── exam-sheet.template.tex    # 小抄（A4横版7栏、默认5mm边距、5pt字号和行距、全类型彩色高亮，超页删减内容并保留字号）
│   │   ├── exam-ruler.template.tex    # 打印标尺源码（1mm–7mm边距、7栏字号行距、细线、色号与外框测试）
│   │   ├── exam-ruler.pdf             # 预编译打印标尺，做小抄前供用户打印实测
│   │   ├── exam-textbook.template.tex # 教材查阅指南（考点对应教材页码）
│   │   ├── exam-closed.template.tex    # 闭卷背诵稿，同源编译填空版
│   │   ├── mistakes.template.md       # 错题本
│   │   ├── cram-plan.template.md      # 速通计划
│   │   ├── review-plan.template.md    # 阶段复习计划（知识点与掌握度、最小记忆包、交付物、执行记录）
│   │   ├── learning-loop.template.md  # 单课学习回路（证据、前置关系、复习队列与指标）
│   │   ├── exam-scope.template.md     # 阶段复习的考试范围
│   │   ├── simulation-paper.template.md # 模拟卷（检验卷、完整卷；完整卷分摸底/查遗忘/模拟）
│   │   ├── answer-sheet.template.md   # 模拟卷答题卡
│   │   ├── grading-sheet.template.md  # 模拟卷批改记录
│   │   ├── study-profile.template.md  # 学习档案.md（跨课程）
│   │   ├── pre-info.template.md       # Pre信息.md（要求清单、版本与交付物）
│   │   ├── presentation.template.md   # Pre结构、视觉基调、逐页版式与PPT大纲、讲稿、Q&A
│   │   ├── paper-info.template.md     # 论文信息.md（要求清单、版本与交付物）
│   │   ├── paper.template.md          # 论文骨架
│   │   ├── assignment-info.template.md # 作业信息.md（要求清单、版本与交付物）
│   │   ├── assignment.template.md     # 作业要求拆解与交付物骨架
│   │   ├── group-plan.template.md     # 小组分工表
│   │   ├── submission-check.template.md # 提交前自查清单
│   │   └── config.template.json      # config.json（OCR引擎如OXR、Paddle，以及VLM接口配置）
│   ├── examples/
│   │   ├── semester_example.md        # 4门课的学期规划.md示例
│   │   ├── course-info_example.md     # 一门课的课程信息.md示例
│   │   ├── exams/                     # 同一门课的5份TeX提纲示例
│   │   │   ├── open_textbook_example.tex # 教材对照提纲
│   │   │   ├── open_example.tex       # 开卷提纲
│   │   │   ├── sheet_example.tex      # 小抄
│   │   │   ├── textbook_example.tex   # 教材查阅指南
│   │   │   └── closed_example.tex     # 闭卷背诵稿
│   │   └── styles/                    # 同一知识点的4份风格示例
│   │       ├── textbook_example.md    # 教科书式
│   │       ├── socratic_example.md    # 苏格拉底式
│   │       ├── story_example.md       # 故事式
│   │       └── plain_example.md       # 大白话式
│   ├── prompts/
│   │   └── vlm-image.md               # ocr_cli.py读取的VLM图片转写指令
│   └── qrcode/
│       ├── buymecoffee.png            # 赞赏码，用户表达满意时展示
│       ├── group.png                  # 反馈群二维码，报错无法解决时展示（7天有效期，见community.md）
│       └── contact.png                # 作者微信二维码，群码过期后使用
└── scripts/
    ├── ocr_cli.py                     # 转PDF、切分、OCR（OXR、Paddle、MinerU）、组装草稿、下载图片、VLM转写、校验
    ├── office_compat.py               # 跨平台Office转PDF（Windows依次用Office COM、WPS COM、LibreOffice），供OCR与PPT视觉自检调用
    ├── compile_tex.py                 # 用xelatex编译提纲为PDF，支持填空版与页数上限检查
    ├── check_env.py                   # 只读检查平台、Python包、LibreOffice、TeX，列出缺失项与安装命令
    ├── review_schedule.py             # 根据检验结果计算下一次复习日期
    └── check_update.py                # 版本检测，由ocr_cli.py和compile_tex.py在结束时调用
```

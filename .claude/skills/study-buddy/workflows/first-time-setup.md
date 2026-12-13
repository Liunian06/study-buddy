# 首次使用

第一次用本skill时，按顺序完成环境检查、数据目录和配置文件创建、学期总览建立，然后进入第一门课的资料整理。已经做过的步骤跳过，不重复做，更不覆盖用户已有的文件。

## 适用条件

- 进入：用户说“帮我初始化”“第一次用”“怎么开始”“帮我装好环境”，或工作目录下还没有`study-buddy-data/`
- 不进入：`study-buddy-data/`和`config.json`都已存在，用户只是要整理新资料，改去[organize-materials.md](organize-materials.md)

## 输入

- 工作目录（当前目录）
- 当前学期，如“大三上”，没有就问用户，学期号见[data-layout.md](../references/data-layout.md)

## 步骤

1. 先记录工作目录是不是空目录（忽略`.claude`、`.agents`这类AI助手自己生成的隐藏目录）。要在建`study-buddy-data/`之前看，建完就不空了
2. 检查环境：运行`python scripts/check_env.py`（macOS、Linux用`python3`），它只读检查、不安装任何东西，输出平台、Python版本、缺哪些必需的Python包、各功能能不能用（转PPT和DOC、生成pptx、编译提纲）和缺失项的安装命令。按结果处理：
   - `python_ok`为假：Python低于3.10，如实告诉用户，装不了就停在这里
   - `missing_required`不为空：缺必需的Python包。先问用户要装到哪个Python环境，同意后运行结果里的`install`命令。Mac和Linux的命令里没有`pywin32`，不要自己加
   - `missing_optional`里的项：逐项告诉用户它影响什么、命令是什么，由用户决定装不装，同意再装。系统软件（LibreOffice、TeX）装之前也要问，不自行安装。Windows上有Office可以不装LibreOffice；macOS、Linux转PPT和DOC必须有LibreOffice；TeX只有整理考试提纲才需要，用户暂时不整理就提一句“到时再装”，不要现在催
   - 不改系统执行策略。用户选择不装的，如实告诉用户哪几步用不了（`capabilities`里为假的项），其余照常
   - 各平台的安装命令和常见问题见[setup.md](../references/setup.md)的“安装”一节
3. 建数据目录和配置文件：运行`python scripts/ocr_cli.py --init-config`，在当前目录下建好`study-buddy-data/`并从模板生成`config.json`；已经存在的不覆盖。把`config.json`的路径告诉用户，请用户自己填：`paddle.api_key`（OCR引擎，优先使用；`oxr.api_key`、`mineru.api_key`是另外两家的key，有就填。都不填则用OXR免费接口，失败再退用MinerU免登录轻量接口，速度和效果略差）和`vlm`下的`base_url`、`model`、`api_key`（转写图片，不填则图片标为“未转写”）。模板里的`sk-123`等是示例值，不是真key，见[setup.md](../references/setup.md)。agent不询问、不读取、不复述key
4. 建学期总览和学习档案：套用[semester.template.md](../assets/templates/semester.template.md)生成空的`学期规划.md`，填学期名、学期号和今天的日期，其余表格留空；套用[study-profile.template.md](../assets/templates/study-profile.template.md)生成`study-buddy-data/学习档案.md`，内容留空。两者已存在则不动
5. 建项目规则文件（只有第1步记下的是空目录才做）：检测到空目录时先向用户确认，再决定建不建。告诉用户检测到当前目录是空的，但智能助手有时会默认新建一个临时空文件夹来处理任务，这种一次性目录里建了规则文件也没用，请用户确认这个目录是不是自己长期使用的工作目录，确认后再建。用户确认后，把[project-rules.template.md](../assets/templates/project-rules.template.md)的内容原样写成工作目录下的`CLAUDE.md`和`AGENTS.md`两个文件，让之后每次在这个目录里打开助手都先加载本skill，不会忘记处理规则。已经存在同名文件的不覆盖、不追加，告诉用户可以自己把这段规则加进去；用户说这是临时目录、或想换别的目录时，不在这里建，也不往用户已有的文件夹里放文件
6. 建第一门课：问用户第一门课的名字，进入[organize-materials.md](organize-materials.md)的第1步建课，之后按那个工作流继续

## 产出

- `study-buddy-data/config.json`（用户自己填key）
- `study-buddy-data/学期规划.md`（空总览）
- `study-buddy-data/学习档案.md`（跨课程经验，初始为空）
- 空目录下初始化时，工作目录下的`CLAUDE.md`和`AGENTS.md`（项目规则）
- 第一门课的文件夹，含`原始资料/`、`课程资料/`和空的`课程信息.md`

## 分支

- 用户只想先装环境、不想马上整理资料：做到第4步，告诉用户资料放在哪个目录、下次直接说“整理这门课的资料”即可
- 用户还没有课程资料：做到第4步，同上
- `config.json`已存在：不动，只提醒用户确认key已填好
- 用户暂时不想配置VLM：可以继续，告诉用户图片不会被转写，填好后重新运行`ocr_cli.py`即可补转写

## 后续

- 用户给了评分构成和截止时间：进入[plan-semester.md](plan-semester.md)
- 用户给了第一批资料：进入[organize-materials.md](organize-materials.md)

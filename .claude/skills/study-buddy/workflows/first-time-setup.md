# 首次使用

已完成的步骤跳过。

## 适用条件

- 用户请求初始化、询问怎么开始、需要安装环境，或数据目录缺少`config.json`时，进入本流程。
- 配置已存在且用户只需整理新资料时，进入[资料整理](organize-materials.md)。

## 输入

- 工作目录（当前目录）和按[数据布局](../references/data-layout.md#目录位置)解析出的`<数据目录>`
- 当前学期，如“大三上”，没有就问用户，学期号见[data-layout.md](../references/data-layout.md)
- 原任务（如有）：根路由传入的目标工作流和返回位置

## 步骤

1. 初始化前记录工作目录是否为空，忽略`.claude`、`.agents`等助手生成的隐藏目录。
2. 检查环境：运行`python scripts/check_env.py`（macOS、Linux用`python3`），它只读检查、不安装任何东西，输出平台、Python版本、缺哪些必需的Python包、各功能能不能用（转PPT和DOC、生成pptx、编译提纲）和缺失项的安装命令。按结果处理：
   - `python_ok`为假时，提示升级到Python3.11或以上，升级后再继续。
   - `missing_required`不为空：缺必需的Python包。先问用户要装到哪个Python环境，同意后运行结果里的`install`命令。Mac和Linux的命令里没有`pywin32`，不要自己加
   - `missing_optional`里的项：逐项告诉用户它影响什么、命令是什么，由用户决定装不装，同意再装。系统软件（LibreOffice、TeX）装之前也要问，不自行安装。Windows上有Office可以不装LibreOffice；macOS、Linux转PPT和DOC必须有LibreOffice；TeX只有整理考试提纲才需要，用户暂时不整理就提一句“到时再装”，不要现在催
   - 不改系统执行策略。用户选择不装的，如实告诉用户哪几步用不了（`capabilities`里为假的项），其余照常
   - 各平台的安装命令和常见问题见[setup.md](../references/setup.md)的“安装”一节
3. 运行`python scripts/ocr_cli.py --init-config --data-dir "<数据目录>"`生成`config.json`，已有配置保留。沿用命令返回的`data_dir`。把路径交给用户，请用户按[配置说明](../references/setup.md#configjson)自行填写OCR和VLM配置。助手不询问、读取或复述key。
4. 在`<数据目录>`中，若已有旧`学期规划.md`但无`TODO.md`，先按[migration.md](../references/migration.md)询问是否迁移，不先创建空`TODO.md`；未确认迁移时保留旧结构。其他情况下，仅在缺少`TODO.md`时按[todo.template.md](../assets/templates/todo.template.md)创建并填写当前学期名、两位数学期号和日期。缺少`学习档案.md`时按[档案模板](../assets/templates/study-profile.template.md)创建。
5. 建项目规则文件（仅限第1步记录为空且用户确认为长期工作目录）：按[项目规则模板](../assets/templates/project-rules.template.md)仅生成缺失文件（`CLAUDE.md`、`AGENTS.md`）。

完成第1–5步后，有原任务就跳过第6步，携带`<数据目录>`返回目标工作流的指定位置继续。没有原任务、用户只想先装环境时，到此结束；否则进入第6步。已有首课信息但暂未给资料时，建好课目录即可结束。

6. 建第一门课：缺课名时先问用户，按[organize-materials.md](organize-materials.md)的第1步建课，有资料再继续整理。

## 产出

- 数据目录下的`config.json`（用户填写key）、`TODO.md`（待办和每周准备清单初始为空）和`学习档案.md`（初始为空）
- 用户确认空目录为长期工作目录后，工作目录下的`CLAUDE.md`和`AGENTS.md`（项目规则）
- 建课后生成第一门课的文件夹，含`原始资料/`、`课程资料/`和空的`课程信息.md`

## 分支

- `config.json`已存在：不动，只提醒用户确认key已填好
- 用户暂时不想配置VLM：可以继续，告诉用户图片不会被转写，填好后重新运行`ocr_cli.py`即可补转写

/**
 * 全站唯一文案来源。电脑版与手机版都从这里渲染，禁止在 desktop/、mobile/ 里硬编码文案。
 * version 与 changelog 由发版流程在构建时注入（inject_site.py 依赖 id 为 changelog 的 screen），
 * 这里的值仅用于本地开发。
 */
window.SITE_CONTENT = {
  meta: {
    title: "Study Buddy · 默认保过，按课冲高分",
    description: "把课件整理成讲义，规划每周，按讲义带学，考前速通，作业和论文直接出成品。",
  },
  repo: "Liunian06/study-buddy",
  version: "3.27.0",
  nav: [
    { id: "home", label: "首页", hash: "#/" },
    { id: "guide", label: "使用指南", hash: "#/guide" },
    { id: "changelog", label: "更新日志", hash: "#/changelog" },
  ],
  install: {
    command: "npx skills add Liunian06/study-buddy --skill study-buddy -g",
    zipUrl: "https://github.com/Liunian06/study-buddy/releases/latest",
    copyLabel: "复制",
    copiedLabel: "已复制",
    copyFailedLabel: "复制失败",
  },
  pain: {
    inboxTitle: "班级群与邮箱",
    unread: "99+条未读",
    mails: [
      { from: "微观经济学课程群", subject: "【课件更新】第1-9章课件已上传（共312页）", tag: "课件", kind: "warn", time: "09:12" },
      { from: "管理学原理", subject: "【通知】小组pre下周三课上展示，请各组确认分工", tag: "pre", kind: "warn", time: "08:47" },
      { from: "市场营销", subject: "【作业】星巴克case study，2000字，周五23:59截止", tag: "作业", kind: "warn", time: "昨天" },
      { from: "会计学", subject: "期末考试时间已公布：第16周周三 14:00", tag: "考试", kind: "bad", time: "昨天" },
      { from: "统计学", subject: "往年题已上传，供同学们参考", tag: "往年题", kind: "info", time: "周二" },
      { from: "国际贸易", subject: "课程论文选题请于本周日前提交，3000字", tag: "论文", kind: "warn", time: "周二" },
      { from: "教务处", subject: "本学期期末考试安排及注意事项", tag: "教务", kind: "info", time: "周一" },
      { from: "宏观经济学", subject: "【提醒】课堂小测下周一进行，范围第3-5章", tag: "小测", kind: "bad", time: "周一" },
    ],
    narration: "五门课的课件、作业和考试挤在一起，每一门都看不懂，还都得过。",
  },
  agent: {
    appName: "AI 助手",
    prompt: "老师发了一堆课件，帮我整理成讲义",
    thinking: "正在处理",
    newChat: "新对话",
    recents: ["微观经济学课件整理", "管理学pre讲稿", "后天考试速通计划", "星巴克case study"],
    model: "Claude",
    skill: "study-buddy",
    tools: [
      { verb: "复制", target: "原始资料/ → 课程资料/课件_微观经济学.pptx" },
      { verb: "转写", target: "课件文字与图片" },
      { verb: "写入", target: "讲义/第01章_供需与弹性.md" },
      { verb: "写入", target: "讲义目录.md" },
    ],
    reply: "已整理完成，目录结构如下：",
    placeholder: "回复…",
    tree: [
      { name: "study-buddy-data/0101_微观经济学/", dir: true },
      { name: "原始资料/ 和 课程资料/" },
      { name: "讲义目录.md" },
      { name: "错题本.md" },
      { name: "讲义/第01章_供需与弹性.md" },
    ],
    narration1: "一句话，学习搭子就能把课件整理成讲义。",
    narration2: "转写课件和图片，按知识点重排，标出考点……",
  },
  generate: {
    srcTitle: "老师的课件（第3章，共48页）",
    srcLines: [
      "第3章 消费者选择理论",
      "无差异曲线与预算约束",
      "**边际效用递减** 规律",
      "**消费者均衡** 条件：MRS = Px/Py",
    ],
    outTitle: "讲义/第03章_消费者选择.md",
    outLines: [
      "考点权重：高 · 往年每年必考",
      "**边际效用递减**：多吃一口，满足感越来越少",
      "**消费者均衡**：花光预算时，每块钱买到的满足感相同",
      "小测：下面哪种情形已达到均衡？",
    ],
    previews: [
      { file: "课程信息.md", body: ["## 及格路径", "- 微观：目标90分，期末占60%，已得36分", "- 期末需考90分"] },
      { file: "错题本.md", body: ["## 错题本", "- 混淆了替代效应和收入效应", "- 复习：第3天、第7天"] },
      { file: "考试复习/期末/微观经济学_期末_速通计划.md", body: ["## 速通计划（剩余2天）", "1. 先过往年题高频考点", "2. 做一套模拟卷", "3. 生成考前速记清单"] },
    ],
    narration: "按目标线算差距，安排复习。",
    words: ["资料整理", "学期规划", "跟课学习", "阶段复习"],
  },
  cram: {
    reply: "距离考试还有2天，我先按往年题把考点分了优先级。这两天的安排：",
    steps: ["今天上午：过一遍高频考点，每个只记结论和一个例子", "今天下午：做一套模拟卷，错题记进错题本", "明天晚上：生成考前速记清单，睡前过一遍"],
    toast: "考试复习/期末/微观经济学_期末_速通计划.md",
    narration: "pre、课程论文、case study也一样，直接出完整成品，转成docx或pdf提交。",
  },
  workflows: [
    { id: "organize", index: "01", title: "资料整理", label: "课件 → 讲义", detail: "OCR + VLM 转写课件、教材与往年题，按知识点重排并标出考点。", icon: "↗" },
    { id: "plan", index: "02", title: "学期规划", label: "截止时间 → 清单", detail: "按截止时间倒排，算出目标线与分差，每周先保过，再分配冲高分时间。", icon: "⌁" },
    { id: "teach", index: "03", title: "跟课带学", label: "讲解 → 小测", detail: "按课程讲义逐节推进，记错题、查遗忘，考前≤3天自动切到直讲。", icon: "✦" },
    { id: "review", index: "04", title: "阶段复习", label: "摸底 → 补学 → 检验", detail: "先摸底，再补学和检验，练到目标档位后用完整卷查遗忘。", icon: "◎" },
    { id: "cram", index: "05", title: "期末速通", label: "剩余时间 → 优先级", detail: "把高频考点、模拟卷和速记清单压进最后三天，安排每小时的动作。", icon: "↯" },
    { id: "notes", index: "06", title: "考试提纲", label: "规则 → 可打印 PDF", detail: "开卷提纲、A4 七栏小抄、教材查阅指南、闭卷背诵稿与填空版。", icon: "▤" },
    { id: "paper", index: "07", title: "课程论文", label: "选题 → 交稿", detail: "按课程要求完成结构、论证和 GB/T 7714 引用，导出 docx 或 PDF。", icon: "⌘" },
    { id: "pre", index: "08", title: "Presentation", label: "PPTX + 讲稿 + Q&A", detail: "从大纲到逐页讲稿和 Q&A，生成可以直接排练的演示成品。", icon: "▥" },
    { id: "case", index: "09", title: "Case Study", label: "材料 → 完整交付", detail: "拆题、找证据、写分析和提交文件，提交语言每次先问你。", icon: "◌" },
    { id: "assign", index: "10", title: "作业交付", label: "Task → 成品", detail: "习题、task 和小组分工按截止日期建档，保留版本与检查清单。", icon: "✓" },
    { id: "ocr", index: "11", title: "图片转写", label: "图片 → 可检索文本", detail: "用 OCR + VLM 处理扫描页、图表与公式，图像内容也进入讲义。", icon: "⌗" },
    { id: "score", index: "12", title: "目标线管理", label: "保过 → 冲高分", detail: "每门课都可设目标分，实时看到已得分、所需分和下一步最值动作。", icon: "↗" }
  ],
  styles: [
    { id: "textbook", name: "教科书式", cue: "定义清楚，逐步推导", sample: "先给定义，再沿着条件一步一步推导，最后用一个例题确认你真的会做。" },
    { id: "socratic", name: "苏格拉底式", cue: "提问引导，自己想通", sample: "如果预算不变而价格下降，你觉得最先改变的是哪一段？先说你的直觉。" },
    { id: "story", name: "故事式", cue: "从场景进入概念", sample: "想象你只有一张饭卡，要在两家食堂之间分配午餐，这就是消费者选择。" },
    { id: "plain", name: "大白话式", cue: "短句直讲，听不懂就换", sample: "钱就这么多，买这个多一点，那个就得少一点。最后要选最划算的组合。" }
  ],
  metrics: [
    { value: "12", label: "条学习工作流" },
    { value: "4", label: "种讲解风格" },
    { value: "≤3天", label: "自动切直讲" },
    { value: "v3.27.0", label: "当前版本" }
  ],
  learningLoop: {
    kicker: "把学习做成回路",
    title: "先诊断，再回忆，再补学，最后间隔复习。",
    intro: "借鉴主动回忆、间隔复习和渐进支架，把每次对话都落到可执行的下一步。",
    steps: [
      { tag: "01 · 诊断", title: "摸底", detail: "先用小测判断当前会到哪里。" },
      { tag: "02 · 检索", title: "主动回忆", detail: "先回答，再看讲解和原始材料。" },
      { tag: "03 · 支架", title: "补学", detail: "针对错点换讲法，补上前置概念。" },
      { tag: "04 · 保持", title: "间隔复习", detail: "把错题和重点排进后续清单。" }
    ]
  },
  learningConsole: {
    kicker: "学习控制台 · 交互演示",
    title: "每一道题都留下证据，下一步有依据。",
    intro: "示例展示来源定位、分层反馈、前置关系和间隔复习如何接在一起。真实学习时，数字只来自你的检验记录。",
    source: "演示来源 · 教材《消费者选择理论》p.03",
    knowledge: "预算线变化",
    prerequisite: "预算约束",
    question: "价格下降、收入和另一种商品价格不变时，预算线会怎样变化？",
    options: ["平行向外移动", "围绕另一轴截距向外旋转", "平行向内移动", "保持不变"],
    correct: 1,
    feedback: {
      hint: "先看哪一个截距发生变化，再判断预算线的旋转方向。",
      concept: "另一种商品价格和收入不变，它的截距保持不变。价格下降的商品截距增加，因此预算线围绕另一轴截距向外旋转。",
      explanation: "预算线由收入和两种商品价格共同决定。目标商品价格下降后，同样收入可以买到更多该商品，目标商品截距变大，另一截距保持不变，所以预算线围绕另一截距向外旋转。",
      variant: "如果收入增加、两种商品价格都不变，预算线会怎样变化？先用一句话说明理由。"
    },
    schedule: [
      { day: "今天", action: "诊断题", detail: "先回答，再展开反馈", state: "当前" },
      { day: "明天", action: "同点重测", detail: "换一个数字和场景", state: "待安排" },
      { day: "+3 天", action: "变式题", detail: "检查能否迁移", state: "待安排" },
      { day: "+7 天", action: "查遗忘", detail: "回到完整范围", state: "待安排" }
    ],
    map: [
      { label: "预算约束", state: "前置" },
      { label: "预算线变化", state: "当前" },
      { label: "消费者均衡", state: "后续" }
    ],
    metrics: [
      { value: "待记录", label: "知识点覆盖率" },
      { value: "待记录", label: "复发率" },
      { value: "待记录", label: "来源完整率" }
    ]
  },
  brand: {
    name: "Study Buddy",
    tagline: "默认保过，按课冲高分",
    narration: "先安排各课保过，再分配冲分时间。",
    cta: "查看使用指南",
  },
  guide: {
    title: "使用指南",
    intro: "默认保过，可按课程设目标分冲高分。整理课件、规划每周、带学、考前速通、完成作业。",
    sections: [
      { h: "适合谁用", p: ["同时修多门课，需要分配复习时间", "老师发了大量课件，不知道从哪看起", "要做pre、课程论文、case study等作业"] },
      { h: "安装", p: ["支持 Windows、macOS 和 Linux：Windows 上有 PowerPoint、Word 时默认用它们，没有时依次改用 WPS COM 和 LibreOffice；macOS 和 Linux 需要安装 LibreOffice。另外需要 Node.js 22.20 及以上，Python 3.10 及以上，以及支持 Skills 的 AI 编程助手（如 Claude Code）。", "推荐直接把仓库 README 里的安装提示词发给你的助手，它会自动安装并检查环境。没有 Node.js/npx 或遇到误报拦截时，也可以直接从 GitHub Releases 下载 zip 包解压到助手的 skills 目录。"], code: "npx skills add Liunian06/study-buddy --skill study-buddy -g" },
      { h: "安装 Python 依赖", p: ["在你的助手确认过的 Python 环境里运行（macOS、Linux 去掉 pywin32==312）："], code: "python -m pip install pymupdf==2.0 pywin32==312 requests pillow" },
      { h: "使用流程", steps: [
        ["初始化", "说一句“帮我初始化”，助手检查环境、建好数据目录并生成配置文件，你自己填 key"],
        ["整理资料", "把课件、教材、往年题放进该课的“原始资料”文件夹，确认范围后，助手复制改名到“课程资料”并转成讲义"],
        ["规划学期", "提供截止时间，评分构成可以晚点再给；每门课的考核信息写进它自己的“课程信息”，跨课总览和每周清单写进“学期规划”"],
        ["选讲法", "对照教科书式、苏格拉底式、故事式和大白话式样张，每轮最多3份。可选一种、混搭或自定义。"],
        ["跟课学习", "说“带我学下一节”，逐节讲解、小测、记错题。考前≤3天默认直讲，要求大白话或听不懂时改用大白话直讲。"],
        ["阶段复习", "确定考试范围，出卷摸底，讲解加检验，练到目标档位，再用完整卷查遗忘"],
        ["期末速通", "考前 3 天内按剩余时间和往年题生成速通计划和模拟卷"],
        ["考试提纲", "告诉助手考试规则：开卷做带目录和速查表的提纲，只带一张 A4 做小抄，只带教材做页码查阅指南，闭卷做背诵稿和填空版，PDF 直接打印（需要安装 TeX：Windows 用 MiKTeX，macOS 用 MacTeX）"],
        ["Presentation", "大纲、讲稿、Q&A，生成pptx；小组只做你负责的部分"],
        ["课程论文", "完整论文，引用按 GB/T 7714，转成 docx 或 pdf"],
        ["完成作业", "case study、task、习题，提交语言每次都先问你"],
      ] },
      { h: "配置 OCR 与 VLM", p: ["初始化时会在 study-buddy-data/ 下生成 config.json。OCR 引擎默认用百度 Paddle，需要自己申请免费 key，不填则按 Paddle key、SoMark OXR key、MinerU token、OXR 免费接口、MinerU 免登录接口的顺序选第一个可用的，某一档失败再依次退到后面；VLM 用来转写课件里的图片，不填也能用，只是图片不会被转写。", "key 由你自己填写，助手不会询问、读取或复述。"] },
      { h: "开始对话", p: ["安装完成后，直接在助手里说需求，例如：", "「老师发了一堆课件，帮我整理一下」", "「后天考微观，还没看过」"] },
      { h: "需要知道的限制", p: ["考试或限时测验进行中不代答，考前复习和模拟照常帮忙", "转换PPT、DOC和生成pptx：Windows依次使用Office、WPS COM、LibreOffice；macOS和Linux用LibreOffice，PDF版式与Office略有差别"] },
    ],
    feedback: { text: "遇到问题或想反馈建议，欢迎到 GitHub 留言。", label: "前往 Issues", url: "https://github.com/Liunian06/study-buddy/issues" },
  },
  screens: [
    {
      id: "changelog",
      title: "更新日志",
      subtitle: "每次更新都有记录。",
      changelog: [
        { version: "3.27.0", date: "2026-12-29", items: ["新增学习回路交互演示，补充来源证据、分层反馈、前置知识和间隔复习规则。"] },
        { version: "3.26.0", date: "2026-12-29", items: ["统一定位为默认保过，可按课程设目标分冲高分。"] },
        { version: "3.25.0", date: "2026-12-29", items: ["精简技能目录说明，完整清单移至参考文档。"] },
        { version: "3.24.0", date: "2026-12-29", items: ["新增大白话式，考前≤3天默认直讲。"] },
        { version: "3.23.0", date: "2026-12-29", items: ["强化页数校验、缓存安全与跨对话数据目录复用。"] },
        { version: "3.22.0", date: "2026-12-26", items: ["支持 GitHub Releases zip 更新方式，并保留 npx 安装。"] },
      ],
    },
  ],
};

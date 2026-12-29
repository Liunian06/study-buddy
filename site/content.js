/**
 * 官网的产品内容，供首页、使用指南与更新日志共用。
 * version 与 changelog 由发版流程在构建时注入（inject_site.py 依赖 id 为 changelog 的 screen），
 * 这里的值仅用于本地开发。
 */
window.SITE_CONTENT = {
  meta: {
    title: "Study Buddy · 默认保过，按课冲高分",
    description: "把课件整理成讲义，规划每周，按讲义带学，考前速通，作业和论文直接出成品。",
  },
  repo: "Liunian06/study-buddy",
  version: "3.26.0",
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
  workflows: [
    { title: "资料整理", label: "课件 → 讲义", detail: "转写课件、教材与往年题，按知识点整理讲义并标出考点。", icon: "↗" },
    { title: "学期规划", label: "截止时间 → 清单", detail: "按截止时间倒排每周任务；评分构成可以晚些补充。", icon: "⌁" },
    { title: "跟课带学", label: "讲解 → 小测", detail: "根据课程讲义逐节讲解、小测、记错题。考前≤3天默认直讲。", icon: "✦" },
    { title: "阶段复习", label: "摸底 → 补学 → 检验", detail: "确定考试范围，先摸底再补学和检验，达到目标档位后用完整卷查遗忘。", icon: "◎" },
    { title: "期末速通", label: "剩余时间 → 优先级", detail: "考前3天内，按剩余时间和往年题安排高频考点、模拟卷和考前速记。", icon: "↯" },
    { title: "考试提纲", label: "考试规则 → 打印稿", detail: "按考试规则准备开卷提纲、A4小抄、教材页码指南或闭卷背诵稿。有TeX环境时可生成打印用PDF。", icon: "▤" },
    { title: "课程论文", label: "选题 → 交稿", detail: "按课程要求组织结构与论证，按GB/T 7714整理引用，转成DOCX或PDF。", icon: "⌘" },
    { title: "Presentation", label: "PPTX、讲稿与问答", detail: "从大纲到逐页讲稿和Q&A，生成演示文稿；小组展示只做你负责的部分。", icon: "▥" },
    { title: "Case Study", label: "材料 → 案例分析", detail: "拆解题目、整理证据并完成案例分析；每次先确认提交语言。", icon: "◌" },
    { title: "作业交付", label: "任务要求 → 成品", detail: "按课程要求处理Task和习题，并在交付前确认提交语言。", icon: "✓" },
    { title: "图片转写", label: "扫描页 → 文本", detail: "使用OCR识别扫描页，配置VLM后可进一步转写课件内的图表和插图。", icon: "⌗" },
    { title: "目标线管理", label: "默认保过，按课设目标", detail: "可为单门课设目标分。提供评分构成后，才按及格线或目标分估算差距；没有评分构成也照常排计划。", icon: "↗" },
  ],
  styles: [
    { name: "教科书式", cue: "定义清楚，逐步推导", sample: "预算线表示在给定收入和价格下，恰好花完预算的商品组合。若两种商品价格均为5元，预算为20元，则两种商品的数量之和等于4。" },
    { name: "苏格拉底式", cue: "提问引导，自己想通", sample: "如果两样都卖5元，你有20元，最多能买几份？把其中一份换成另一种，花的钱变了吗？" },
    { name: "故事式", cue: "从场景进入概念", sample: "午休时，你带着20元到小卖部，面包和酸奶都是5元。你可以拿两个面包和两杯酸奶，也可以给同桌捎一杯，把自己的一个面包换成酸奶。钱刚好花完，搭配却不止一种。" },
    { name: "大白话式", cue: "短句直讲，听不懂就换", sample: "你有20元，两样东西都卖5元。要把钱花完，一共就拿4件；至于每样拿几件，你自己搭。" },
  ],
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
        { version: "1.0.0", date: "2026-10-29", items: ["初始版本，包含工作流：资料整理、学期规划、跟课学习、期末速通、Presentation、课程论文、完成作业"] },
      ],
    },
  ],
};

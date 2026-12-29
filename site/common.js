/* Study Buddy 官网共享渲染、动效和降级逻辑。所有产品文案来自 SITE_CONTENT。 */
(function () {
  "use strict";

  var C = window.SITE_CONTENT || {};
  function motionDisabled() { return (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) || document.documentElement.dataset.motion === "off"; }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function icon(text) {
    var node = el("span", "icon", text);
    node.setAttribute("aria-hidden", "true");
    return node;
  }

  function copyText(text) {
    function fallback() {
      return new Promise(function (resolve, reject) {
        var area = el("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.cssText = "position:fixed;left:-9999px;opacity:0";
        document.body.appendChild(area);
        try {
          area.select();
          if (!document.execCommand("copy")) throw new Error("copy failed");
          resolve();
        } catch (err) { reject(err); }
        finally { area.remove(); }
      });
    }
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).catch(fallback);
    return fallback();
  }

  function copyButton(text) {
    var button = el("button", "copy-button magnetic", C.install.copyLabel || "复制");
    button.type = "button";
    button.setAttribute("aria-live", "polite");
    button.setAttribute("aria-label", "复制安装命令");
    button.addEventListener("click", function () {
      copyText(text).then(function () {
        button.textContent = C.install.copiedLabel || "已复制";
        button.classList.add("is-copied");
        window.setTimeout(function () { button.textContent = C.install.copyLabel || "复制"; button.classList.remove("is-copied"); }, 1600);
      }).catch(function () {
        button.textContent = C.install.copyFailedLabel || "复制失败";
        window.setTimeout(function () { button.textContent = C.install.copyLabel || "复制"; }, 1800);
      });
    });
    return button;
  }

  function installBox() {
    var box = el("div", "install-box reveal");
    box.appendChild(el("div", "eyebrow", "一键安装"));
    var row = el("div", "install-row");
    row.appendChild(el("code", "install-code", C.install.command));
    row.appendChild(copyButton(C.install.command));
    box.appendChild(row);
    var release = el("a", "release-link", "查看 GitHub Releases →");
    release.href = C.install.zipUrl; release.target = "_blank"; release.rel = "noopener";
    box.appendChild(release);
    return box;
  }

  function linkButton(label, href, cls) {
    var a = el("a", "button " + (cls || ""), label); a.href = href; return a;
  }

  function renderTopbar() {
    var header = el("header", "topbar");
    var inner = el("div", "topbar-inner");
    var skip = el("a", "skip-link", "跳到主要内容"); skip.href = "#main-content";
    inner.appendChild(skip);
    var brand = el("a", "brand", C.brand.name); brand.href = "#/";
    brand.appendChild(el("span", "brand-dot", "•")); inner.appendChild(brand);
    var nav = el("nav", "nav");
    (C.nav || []).forEach(function (item) {
      var a = el("a", null, item.label); a.href = item.hash; a.dataset.route = item.id; nav.appendChild(a);
    });
    var github = el("a", "nav-github", "GitHub ↗");
    github.href = "https://github.com/" + C.repo; github.target = "_blank"; github.rel = "noopener"; nav.appendChild(github);
    var motion = el("button", "motion-toggle", "动效"); motion.type = "button";
    var motionOff = false; try { motionOff = localStorage.getItem("study-buddy-motion") === "off"; } catch (e) {}
    document.documentElement.dataset.motion = motionOff ? "off" : "on";
    function syncMotionLabel() { motion.textContent = motionOff ? "动效关" : "动效开"; motion.setAttribute("aria-pressed", String(!motionOff)); motion.setAttribute("aria-label", motionOff ? "开启动效" : "关闭动效"); }
    syncMotionLabel();
    motion.addEventListener("click", function () { motionOff = !motionOff; try { localStorage.setItem("study-buddy-motion", motionOff ? "off" : "on"); } catch (e) {} syncMotionLabel(); window.location.reload(); });
    nav.appendChild(motion);
    inner.appendChild(nav);
    var menu = el("button", "menu-toggle", "菜单"); menu.type = "button"; menu.setAttribute("aria-label", "打开导航"); menu.setAttribute("aria-expanded", "false");
    menu.addEventListener("click", function () { var open = !header.classList.contains("menu-open"); header.classList.toggle("menu-open", open); menu.setAttribute("aria-expanded", String(open)); menu.setAttribute("aria-label", open ? "关闭导航" : "打开导航"); });
    Array.prototype.forEach.call(nav.querySelectorAll("a"), function (link) { link.addEventListener("click", function () { header.classList.remove("menu-open"); menu.setAttribute("aria-expanded", "false"); menu.setAttribute("aria-label", "打开导航"); }); });
    inner.appendChild(menu);
    header.appendChild(inner); return { header: header, nav: nav };
  }

  function renderHero() {
    var section = el("section", "hero");
    var canvas = el("canvas", "hero-canvas"); canvas.setAttribute("aria-hidden", "true"); section.appendChild(canvas);
    var glow = el("div", "hero-glow"); glow.setAttribute("aria-hidden", "true"); section.appendChild(glow);
    var content = el("div", "hero-content");
    var kicker = el("div", "hero-kicker reveal", "AI 学习搭子 · v" + C.version); kicker.appendChild(el("span", "live-dot", "")); content.appendChild(kicker);
    var title = el("h1", "hero-title");
    ["默认保过，", "按课冲高分"].forEach(function (line) { title.appendChild(el("span", "title-line reveal", line)); }); content.appendChild(title);
    content.appendChild(el("p", "hero-copy reveal", "同时修多门课，也能知道今天先做什么。Study Buddy 把课件、规划、带学、复习和作业交付串成一条清晰的学习路径。"));
    var actions = el("div", "hero-actions reveal");
    actions.appendChild(linkButton("开始使用", "#/guide", "button-primary magnetic")); actions.appendChild(linkButton("看完整工作流 ↓", "#workflow", "button-ghost magnetic")); content.appendChild(actions);
    content.appendChild(installBox()); section.appendChild(content);
    var side = el("aside", "hero-side reveal"); side.appendChild(el("div", "side-label", "学习状态"));
    var state = el("div", "state-card"); state.appendChild(el("div", "state-top", "本周进度"));
    var bar = el("div", "state-bar"); bar.appendChild(el("i", "state-fill")); state.appendChild(bar); state.appendChild(el("div", "state-bottom", "4 / 7 个任务 · 目标线已更新")); side.appendChild(state);
    side.appendChild(el("div", "scroll-cue", "SCROLL TO EXPLORE ↓")); section.appendChild(side); return section;
  }

  function renderMetrics() {
    var section = el("section", "metrics section-shell reveal"); var grid = el("div", "metrics-grid");
    (C.metrics || []).forEach(function (metric) { var item = el("div", "metric"); item.appendChild(el("strong", null, metric.value)); item.appendChild(el("span", null, metric.label)); grid.appendChild(item); });
    section.appendChild(grid); return section;
  }

  function renderLearningLoop() {
    var loop = C.learningLoop || {};
    var section = el("section", "learning-loop section-shell");
    var intro = el("div", "section-intro reveal");
    intro.appendChild(el("div", "eyebrow", loop.kicker || "学习回路"));
    var title = el("h2", null, loop.title || "把每次学习都落到下一步。"); title.id = "learning-loop-title"; section.setAttribute("aria-labelledby", title.id); intro.appendChild(title);
    intro.appendChild(el("p", null, loop.intro || ""));
    section.appendChild(intro);
    var grid = el("div", "loop-grid");
    (loop.steps || []).forEach(function (step, index) {
      var card = el("article", "loop-card reveal");
      card.style.setProperty("--i", index);
      card.appendChild(el("div", "loop-tag", step.tag));
      card.appendChild(el("h3", null, step.title));
      card.appendChild(el("p", null, step.detail));
      if (index < loop.steps.length - 1) card.appendChild(el("span", "loop-arrow", "→"));
      grid.appendChild(card);
    });
    section.appendChild(grid);
    return section;
  }

  function renderLearningConsole() {
    var data = C.learningConsole || {};
    var section = el("section", "learning-console section-shell");
    var intro = el("div", "section-intro reveal");
    intro.appendChild(el("div", "eyebrow", data.kicker || "学习控制台"));
    var title = el("h2", null, data.title || "每一道题都留下证据。"); title.id = "learning-console-title"; section.setAttribute("aria-labelledby", title.id); intro.appendChild(title);
    intro.appendChild(el("p", null, data.intro || ""));
    section.appendChild(intro);

    var grid = el("div", "console-grid");
    var diagnostic = el("article", "diagnostic-card reveal");
    diagnostic.appendChild(el("div", "console-label", "01 · 诊断证据"));
    diagnostic.appendChild(el("div", "source-chip", data.source || "演示来源"));
    diagnostic.appendChild(el("div", "knowledge-line", "知识点 · " + (data.knowledge || "待记录") + "　前置 · " + (data.prerequisite || "无")));
    diagnostic.appendChild(el("h3", null, data.question || "先回答一个问题。"));
    var options = el("div", "diagnostic-options"); options.setAttribute("role", "group"); options.setAttribute("aria-label", "诊断题选项");
    var feedback = data.feedback || {};
    var status = el("div", "diagnostic-status", "先选一个答案，系统再展开分层反馈。"); status.setAttribute("aria-live", "polite");
    var panel = el("div", "feedback-panel", "选择答案后，可以按需查看提示、关键概念、完整解析或变式检验。"); panel.setAttribute("aria-live", "polite");
    var feedbackActions = el("div", "feedback-actions");
    var feedbackLevels = [["hint", "给提示"], ["concept", "看关键概念"], ["explanation", "看完整解析"], ["variant", "来一道变式题"]];
    var actionButtons = [];
    feedbackLevels.forEach(function (entry) {
      var action = el("button", "feedback-action", entry[1]); action.type = "button"; action.dataset.level = entry[0]; action.disabled = true; feedbackActions.appendChild(action); actionButtons.push(action);
    });
    function showFeedback(level) { panel.textContent = feedback[level] || "待补充反馈"; Array.prototype.forEach.call(actionButtons, function (button) { button.classList.toggle("active", button.dataset.level === level); }); }
    actionButtons.forEach(function (button) { button.addEventListener("click", function () { showFeedback(button.dataset.level); }); });
    (data.options || []).forEach(function (option, index) {
      var button = el("button", "diagnostic-option", String.fromCharCode(65 + index) + "  " + option); button.type = "button"; button.dataset.index = index;
      button.addEventListener("click", function () {
        Array.prototype.forEach.call(options.children, function (child) { child.classList.remove("selected", "correct", "incorrect"); child.setAttribute("aria-pressed", "false"); });
        var correct = index === data.correct; button.classList.add("selected", correct ? "correct" : "incorrect"); button.setAttribute("aria-pressed", "true");
        status.textContent = correct ? "答对了 · 先看关键概念，再用变式题确认迁移。" : "还需要补一下 · 先看提示，再回到前置条件。";
        actionButtons.forEach(function (action) { action.disabled = false; }); showFeedback(correct ? "concept" : "hint");
      }); options.appendChild(button);
    });
    diagnostic.appendChild(options); diagnostic.appendChild(status); diagnostic.appendChild(panel); diagnostic.appendChild(feedbackActions); grid.appendChild(diagnostic);

    var planning = el("article", "planning-card reveal");
    planning.appendChild(el("div", "console-label", "02 · 下一步计划"));
    var map = el("div", "knowledge-map");
    (data.map || []).forEach(function (node, index) { var item = el("div", "map-node " + (node.state || "")); item.appendChild(el("span", null, node.label)); item.appendChild(el("small", null, node.state)); map.appendChild(item); if (index < data.map.length - 1) map.appendChild(el("span", "map-arrow", "→")); });
    planning.appendChild(map);
    var schedule = el("div", "schedule-list");
    (data.schedule || []).forEach(function (item, index) { var row = el("div", "schedule-row" + (index === 0 ? " current" : "")); row.appendChild(el("b", null, item.day)); var body = el("div", "schedule-body"); body.appendChild(el("strong", null, item.action)); body.appendChild(el("span", null, item.detail)); row.appendChild(body); row.appendChild(el("small", null, item.state)); schedule.appendChild(row); });
    planning.appendChild(schedule);
    var metricStrip = el("div", "console-metrics");
    (data.metrics || []).forEach(function (metric) { var item = el("div", "console-metric"); item.appendChild(el("strong", null, metric.value)); item.appendChild(el("span", null, metric.label)); metricStrip.appendChild(item); });
    planning.appendChild(metricStrip); grid.appendChild(planning);
    section.appendChild(grid); return section;
  }

  function renderWorkflow() {
    var section = el("section", "workflow section-shell"); section.id = "workflow";
    var intro = el("div", "section-intro reveal"); intro.appendChild(el("div", "eyebrow", "一条完整闭环")); intro.appendChild(el("h2", null, "从原始课件，到可以提交的成品。")); intro.appendChild(el("p", null, "把每门课拆成可执行的下一步，先保过，再把多出来的时间用在冲高分上。")); section.appendChild(intro);
    var pin = el("div", "workflow-pin"); var track = el("div", "workflow-track");
    (C.workflows || []).forEach(function (flow, index) {
      var card = el("article", "workflow-card reveal"); card.dataset.index = index; card.appendChild(el("div", "card-index", flow.index)); card.appendChild(icon(flow.icon)); card.appendChild(el("h3", null, flow.title)); card.appendChild(el("div", "card-label", flow.label)); card.appendChild(el("p", null, flow.detail)); track.appendChild(card);
    });
    pin.appendChild(track); section.appendChild(pin);
    var footer = el("div", "workflow-footer reveal"); footer.appendChild(el("span", null, "12 条工作流都在同一个 study-buddy-data/ 里协同。")); footer.appendChild(el("span", "workflow-line", "────────────────")); footer.appendChild(el("span", null, "每一步都有文件落地。")); section.appendChild(footer); return section;
  }

  function renderStyles() {
    var section = el("section", "styles-section section-shell");
    var intro = el("div", "section-intro reveal"); intro.appendChild(el("div", "eyebrow", "解释方式由你决定")); intro.appendChild(el("h2", null, "同一门课，换一种讲法就能听懂。")); intro.appendChild(el("p", null, "四种内置预设，也可以按你的习惯自定义。考前≤3天默认直讲，听不懂时随时切回大白话。")); section.appendChild(intro);
    var shell = el("div", "style-demo reveal"); var tabs = el("div", "style-tabs"); var preview = el("div", "style-preview");
    var active = (C.styles || [])[0] || { name: "教科书式", cue: "", sample: "" };
    (C.styles || []).forEach(function (style, index) {
      var tab = el("button", "style-tab" + (index === 0 ? " active" : "")); tab.type = "button"; tab.setAttribute("aria-selected", String(index === 0)); tab.appendChild(el("span", "tab-index", "0" + (index + 1))); tab.appendChild(el("b", null, style.name)); tab.appendChild(el("small", null, style.cue));
      tab.addEventListener("click", function () { Array.prototype.forEach.call(tabs.children, function (child) { child.classList.remove("active"); child.setAttribute("aria-selected", "false"); }); tab.classList.add("active"); tab.setAttribute("aria-selected", "true"); active = style; preview.classList.remove("pulse"); void preview.offsetWidth; preview.classList.add("pulse"); preview.querySelector(".preview-name").textContent = style.name; preview.querySelector(".preview-cue").textContent = style.cue; preview.querySelector(".preview-text").textContent = style.sample; }); tabs.appendChild(tab);
    });
    preview.appendChild(el("div", "preview-top", "当前讲法")); preview.appendChild(el("div", "preview-name", active.name)); preview.appendChild(el("div", "preview-cue", active.cue)); preview.appendChild(el("p", "preview-text", active.sample)); preview.appendChild(el("div", "preview-foot", "可随时切换 · 保留你的学习偏好"));
    shell.appendChild(tabs); shell.appendChild(preview); section.appendChild(shell); return section;
  }

  function renderProof() {
    var section = el("section", "proof section-shell"); var intro = el("div", "section-intro reveal"); intro.appendChild(el("div", "eyebrow", "每一步都有反馈")); intro.appendChild(el("h2", null, "你看到的不是黑箱，是一条可追踪的路径。")); intro.appendChild(el("p", null, "文件、错题、目标线和提交成品都留在你的目录里，下一次对话接着做。")); section.appendChild(intro);
    var grid = el("div", "proof-grid");
    [["01", "把材料变成地图", "课件、教材和往年题先被整理成讲义目录，知识点之间有顺序。", "课件 / 312 页", "讲义 / 09 章"], ["02", "把目标变成动作", "每门课算出保过线与目标线，今天做什么不再靠猜。", "本周 7 个动作", "差距 − 12 分"], ["03", "把复习变成检验", "摸底、补学、小测和查遗忘串起来，知道哪里真的会了。", "错题 08 条", "记忆度 76%"], ["04", "把作业变成成品", "PPTX、讲稿、论文、Case Study 与 PDF 都有版本和检查清单。", "3 个交付物", "截止 周五 23:59"]].forEach(function (data) {
      var card = el("article", "proof-card reveal"); card.appendChild(el("span", "proof-no", data[0])); card.appendChild(el("h3", null, data[1])); card.appendChild(el("p", null, data[2])); var values = el("div", "proof-values"); values.appendChild(el("span", null, data[3])); values.appendChild(el("span", null, data[4])); card.appendChild(values); grid.appendChild(card);
    });
    section.appendChild(grid); return section;
  }

  function renderCta() {
    var section = el("section", "final-cta section-shell reveal"); section.appendChild(el("div", "eyebrow", "准备好了就从第一门课开始")); section.appendChild(el("h2", null, "把“我得赶紧学”变成下一步。")); section.appendChild(el("p", null, C.brand.narration));
    var actions = el("div", "hero-actions"); actions.appendChild(linkButton("查看使用指南", "#/guide", "button-primary magnetic")); actions.appendChild(linkButton("访问 GitHub", "https://github.com/" + C.repo, "button-ghost magnetic")); section.appendChild(actions); return section;
  }

  function renderHome() { var page = el("div", "home-page"); page.appendChild(renderHero()); page.appendChild(renderMetrics()); page.appendChild(renderLearningLoop()); page.appendChild(renderLearningConsole()); page.appendChild(renderWorkflow()); page.appendChild(renderStyles()); page.appendChild(renderProof()); page.appendChild(renderCta()); return page; }

  function renderGuide() {
    var page = el("div", "inner-page"); var head = el("div", "inner-head reveal"); head.appendChild(el("div", "eyebrow", "START HERE")); head.appendChild(el("h1", null, C.guide.title)); head.appendChild(el("p", null, C.guide.intro)); page.appendChild(head);
    (C.guide.sections || []).forEach(function (section, index) {
      var block = el("section", "guide-block reveal"); block.style.setProperty("--i", index); block.appendChild(el("div", "guide-number", String(index + 1).padStart(2, "0"))); var body = el("div", "guide-body"); body.appendChild(el("h2", null, section.h));
      (section.p || []).forEach(function (paragraph) { body.appendChild(el("p", null, paragraph)); });
      if (section.code) { var code = el("div", "guide-code"); code.appendChild(el("code", null, section.code)); code.appendChild(copyButton(section.code)); body.appendChild(code); }
      if (section.steps) { var list = el("ol", "guide-steps"); section.steps.forEach(function (step) { var li = el("li"); li.appendChild(el("b", null, step[0])); li.appendChild(el("span", null, step[1])); list.appendChild(li); }); body.appendChild(list); }
      block.appendChild(body); page.appendChild(block);
    });
    var feedback = el("div", "guide-feedback reveal"); feedback.appendChild(el("p", null, C.guide.feedback.text)); var issue = linkButton(C.guide.feedback.label, C.guide.feedback.url, "button-primary magnetic"); issue.target = "_blank"; issue.rel = "noopener"; feedback.appendChild(issue); page.appendChild(feedback); return page;
  }

  function renderChangelog() {
    var page = el("div", "inner-page changelog-page"); var screen = (C.screens || []).filter(function (item) { return item.id === "changelog"; })[0] || { title: "更新日志", subtitle: "" }; var head = el("div", "inner-head reveal"); head.appendChild(el("div", "eyebrow", "RELEASE NOTES")); head.appendChild(el("h1", null, screen.title)); head.appendChild(el("p", null, screen.subtitle + " 当前版本 v" + C.version)); page.appendChild(head);
    var list = el("div", "changelog-list"); (screen.changelog || []).forEach(function (entry, index) { var item = el("article", "change-item reveal"); item.style.setProperty("--i", index); item.appendChild(el("div", "change-version", "v" + entry.version)); item.appendChild(el("time", null, entry.date)); var ul = el("ul"); (entry.items || []).forEach(function (line) { ul.appendChild(el("li", null, line)); }); item.appendChild(ul); list.appendChild(item); }); page.appendChild(list); return page;
  }

  function setupCanvasFallback(canvas, cleanup) {
    if (!canvas || motionDisabled() || !canvas.getContext) return;
    var context = canvas.getContext("2d");
    if (!context) return;
    var mobile = window.innerWidth < 700;
    var count = mobile ? 58 : 120;
    var dots = [];
    var pointer = { x: 0, y: 0, scroll: 0 };
    var raf = 0;
    var visible = true;
    function resize() {
      var rect = canvas.getBoundingClientRect();
      var ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * ratio));
      canvas.height = Math.max(1, Math.floor(rect.height * ratio));
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      dots = [];
      for (var i = 0; i < count; i++) dots.push({ x: Math.random() * rect.width, y: Math.random() * rect.height, r: 1 + Math.random() * 2.2, phase: Math.random() * Math.PI * 2 });
    }
    function move(event) { pointer.x = event.clientX / window.innerWidth - 0.5; pointer.y = event.clientY / window.innerHeight - 0.5; }
    function scroll() { pointer.scroll = window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight); }
    function render(time) {
      var rect = canvas.getBoundingClientRect();
      if (visible) {
        context.clearRect(0, 0, rect.width, rect.height);
        var offsetX = pointer.x * 18 + pointer.scroll * 32;
        var offsetY = pointer.y * 12;
        context.lineWidth = 1;
        for (var i = 0; i < dots.length; i++) {
          var dot = dots[i];
          var x = dot.x + offsetX * (0.25 + i % 5 * 0.08);
          var y = dot.y + offsetY * (0.25 + i % 4 * 0.1);
          for (var j = i + 1; j < Math.min(i + 4, dots.length); j++) {
            var next = dots[j];
            var nx = next.x + offsetX * 0.28;
            var ny = next.y + offsetY * 0.28;
            var distance = Math.hypot(x - nx, y - ny);
            if (distance < 112) { context.strokeStyle = "rgba(112,241,176," + (0.16 - distance / 900) + ")"; context.beginPath(); context.moveTo(x, y); context.lineTo(nx, ny); context.stroke(); }
          }
          context.fillStyle = i % 3 === 0 ? "rgba(112,241,176,.72)" : i % 3 === 1 ? "rgba(142,203,255,.6)" : "rgba(244,212,126,.55)";
          context.beginPath(); context.arc(x, y, dot.r + Math.sin(time * 0.001 + dot.phase) * 0.45, 0, Math.PI * 2); context.fill();
        }
      }
      raf = requestAnimationFrame(render);
    }
    function visibility() { visible = !document.hidden; }
    window.addEventListener("resize", resize); window.addEventListener("pointermove", move, { passive: true }); window.addEventListener("scroll", scroll, { passive: true }); document.addEventListener("visibilitychange", visibility);
    cleanup.push(function () { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); window.removeEventListener("pointermove", move); window.removeEventListener("scroll", scroll); document.removeEventListener("visibilitychange", visibility); });
    resize(); scroll(); render(0);
  }

  function setupWebGL(canvas, cleanup) {
    if (!canvas || motionDisabled()) return;
    if (!window.THREE) { setupCanvasFallback(canvas, cleanup); return; }
    var THREE = window.THREE; var mobile = window.innerWidth < 700; var count = mobile ? 180 : 620; var scene = new THREE.Scene(); var camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100); camera.position.z = 8; var renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: !mobile, powerPreference: "high-performance" }); } catch (err) { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); var group = new THREE.Group(); scene.add(group); var positions = new Float32Array(count * 3); var colors = new Float32Array(count * 3); var palette = [new THREE.Color("#69f0ae"), new THREE.Color("#55b8ff"), new THREE.Color("#f5cf70")];
    for (var i = 0; i < count; i++) { var radius = 2.2 + Math.random() * 3.2; var theta = Math.random() * Math.PI * 2; var phi = Math.acos(2 * Math.random() - 1); positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta); positions[i * 3 + 1] = radius * Math.cos(phi) * 0.64; positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta) - 1.5; var color = palette[i % palette.length]; colors[i * 3] = color.r; colors[i * 3 + 1] = color.g; colors[i * 3 + 2] = color.b; }
    var geometry = new THREE.BufferGeometry(); geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3)); geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3)); var material = new THREE.PointsMaterial({ size: mobile ? 0.045 : 0.06, vertexColors: true, transparent: true, opacity: 0.82, sizeAttenuation: true }); group.add(new THREE.Points(geometry, material));
    var linePositions = new Float32Array(72 * 6); for (var j = 0; j < 72; j++) { var a = Math.floor(Math.random() * count) * 3; var b = Math.floor(Math.random() * count) * 3; for (var k = 0; k < 3; k++) { linePositions[j * 6 + k] = positions[a + k]; linePositions[j * 6 + 3 + k] = positions[b + k]; } }
    var lines = new THREE.BufferGeometry(); lines.setAttribute("position", new THREE.BufferAttribute(linePositions, 3)); group.add(new THREE.LineSegments(lines, new THREE.LineBasicMaterial({ color: "#5bc3a0", transparent: true, opacity: 0.13 })));
    var pointer = { x: 0, y: 0, scroll: 0 }; var raf = 0; var visible = true;
    function resize() { var rect = canvas.getBoundingClientRect(); var width = Math.max(1, rect.width); var height = Math.max(1, rect.height); camera.aspect = width / height; camera.updateProjectionMatrix(); renderer.setSize(width, height, false); }
    function move(event) { pointer.x = (event.clientX / window.innerWidth - 0.5) * 2; pointer.y = (event.clientY / window.innerHeight - 0.5) * 2; }
    function scroll() { pointer.scroll = window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight); }
    function render() { if (visible) { group.rotation.y += 0.0007; group.rotation.x += (pointer.y * 0.08 - group.rotation.x) * 0.025; group.rotation.y += (pointer.x * 0.12 + pointer.scroll * 0.45 - group.rotation.y) * 0.002; renderer.render(scene, camera); } raf = requestAnimationFrame(render); }
    function visibility() { visible = !document.hidden; }
    window.addEventListener("resize", resize); window.addEventListener("pointermove", move, { passive: true }); window.addEventListener("scroll", scroll, { passive: true }); document.addEventListener("visibilitychange", visibility);
    cleanup.push(function () { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); window.removeEventListener("pointermove", move); window.removeEventListener("scroll", scroll); document.removeEventListener("visibilitychange", visibility); geometry.dispose(); lines.dispose(); material.dispose(); renderer.dispose(); });
    resize(); scroll(); render();
  }

  function setupMotion(root, cleanup) {
    var progress = el("div", "scroll-progress"); progress.appendChild(el("i")); document.body.appendChild(progress);
    function updateProgress() { var max = document.documentElement.scrollHeight - window.innerHeight; progress.firstChild.style.transform = "scaleX(" + (max > 0 ? window.scrollY / max : 0) + ")"; }
    window.addEventListener("scroll", updateProgress, { passive: true }); updateProgress(); cleanup.push(function () { window.removeEventListener("scroll", updateProgress); progress.remove(); });
    if (motionDisabled() || !window.gsap) return;
    var gsap = window.gsap; if (window.ScrollTrigger) gsap.registerPlugin(window.ScrollTrigger); var heroNodes = root.querySelectorAll(".hero .reveal"); if (heroNodes.length) gsap.from(heroNodes, { opacity: 0, y: 24, duration: 0.8, stagger: 0.08, ease: "power3.out", delay: 0.12 });
    Array.prototype.forEach.call(root.querySelectorAll(".reveal:not(.hero .reveal)"), function (node) { if (window.ScrollTrigger) gsap.fromTo(node, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.7, ease: "power2.out", scrollTrigger: { trigger: node, start: "top 86%", once: true } }); });
    var pin = root.querySelector(".workflow-pin"); var track = root.querySelector(".workflow-track");
    if (pin && track && window.ScrollTrigger && window.innerWidth > 900) { var distance = function () { return Math.max(0, track.scrollWidth - pin.clientWidth + 48); }; gsap.to(track, { x: function () { return -distance(); }, ease: "none", scrollTrigger: { trigger: pin, start: "top top+=90", end: function () { return "+=" + distance(); }, pin: true, scrub: 0.7, invalidateOnRefresh: true } }); }
    Array.prototype.forEach.call(root.querySelectorAll(".magnetic"), function (node) { function enter() { node.classList.add("magnetic-on"); } function leave() { node.classList.remove("magnetic-on"); node.style.transform = ""; } function move(event) { var r = node.getBoundingClientRect(); node.style.transform = "translate(" + ((event.clientX - r.left - r.width / 2) * 0.12) + "px," + ((event.clientY - r.top - r.height / 2) * 0.12) + "px)"; } node.addEventListener("pointerenter", enter); node.addEventListener("pointerleave", leave); node.addEventListener("pointermove", move); cleanup.push(function () { node.removeEventListener("pointerenter", enter); node.removeEventListener("pointerleave", leave); node.removeEventListener("pointermove", move); }); });
    cleanup.push(function () { if (window.ScrollTrigger) window.ScrollTrigger.getAll().forEach(function (trigger) { trigger.kill(); }); });
  }

  function mount(app) {
    var cleanups = []; var top = renderTopbar(); app.appendChild(top.header); var notice = el("div", "version-strip", "v" + C.version + " 已发布"); var noticeLink = el("a", null, "查看更新日志 →"); noticeLink.href = "#/changelog"; notice.appendChild(noticeLink); app.appendChild(notice); var main = el("main", "site-main"); main.id = "main-content"; main.tabIndex = -1; app.appendChild(main);
    function route() { var value = location.hash.replace(/^#\/?/, ""); if (value === "main-content" && main.childNodes.length) return; var id = value === "guide" ? "guide" : value === "changelog" ? "changelog" : "home"; var anchor = value === "workflow"; cleanups.splice(0).forEach(function (fn) { try { fn(); } catch (e) {} }); main.innerHTML = ""; main.appendChild(id === "guide" ? renderGuide() : id === "changelog" ? renderChangelog() : renderHome()); Array.prototype.forEach.call(top.nav.querySelectorAll("a[data-route]"), function (link) { var active = link.dataset.route === id; link.classList.toggle("active", active); if (active) link.setAttribute("aria-current", "page"); else link.removeAttribute("aria-current"); }); document.documentElement.dataset.view = id; window.scrollTo(0, 0); setupMotion(main, cleanups); var canvas = main.querySelector(".hero-canvas"); if (canvas) setupWebGL(canvas, cleanups); if (anchor) window.requestAnimationFrame(function () { var target = main.querySelector("#workflow"); if (target) target.scrollIntoView({ behavior: motionDisabled() ? "auto" : "smooth", block: "start" }); }); }
    window.addEventListener("hashchange", route); route(); return { destroy: function () { window.removeEventListener("hashchange", route); cleanups.splice(0).forEach(function (fn) { try { fn(); } catch (e) {} }); top.header.remove(); notice.remove(); main.remove(); delete document.documentElement.dataset.view; } };
  }

  window.SiteCommon = { mount: mount };
})();

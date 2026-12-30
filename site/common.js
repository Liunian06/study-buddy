(() => {
  "use strict";

  const C = window.SITE_CONTENT;
  const root = document.documentElement;
  const app = document.getElementById("app");
  const github = "https://github.com/" + C.repo;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const scripts = new Map();
  const cdn = "https://cdn.jsdelivr.net/npm/";

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function link(label, href, className) {
    const node = el("a", className, label);
    node.href = href;
    return node;
  }

  function button(label, className) {
    const node = el("button", className, label);
    node.type = "button";
    return node;
  }

  function action(label, href, variant = "primary") {
    return link(label, href, "button magnetic button-" + variant);
  }

  function intro(kicker, title, text) {
    const node = el("header", "section-intro reveal");
    node.append(el("p", "eyebrow", kicker), el("h2", null, title), el("p", null, text));
    return node;
  }

  async function copyText(text) {
    if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(text);
        return;
      } catch {}
    }
    const focused = document.activeElement;
    const field = el("textarea", "sr-only");
    field.value = text;
    field.readOnly = true;
    field.style.position = "fixed";
    document.body.append(field);
    try {
      field.select();
      if (!document.execCommand("copy")) throw new Error("Copy failed");
    } finally {
      field.remove();
      focused.focus({ preventScroll: true });
    }
  }

  function command(text) {
    const row = el("div", "command");
    const copy = button(C.install.copyLabel, "copy-button magnetic");
    const status = el("span", "sr-only");
    status.setAttribute("role", "status");
    let reset;
    copy.addEventListener("click", async () => {
      clearTimeout(reset);
      status.textContent = "";
      try {
        await copyText(text);
        copy.textContent = status.textContent = C.install.copiedLabel;
      } catch {
        copy.textContent = status.textContent = C.install.copyFailedLabel;
      }
      reset = setTimeout(() => { copy.textContent = C.install.copyLabel; }, 1800);
    });
    row.append(el("code", null, text), copy, status);
    return row;
  }

  function renderHero() {
    const hero = el("section", "hero");
    const sky = el("div", "hero-sky");
    sky.setAttribute("aria-hidden", "true");
    const content = el("div", "hero-content");
    const kicker = el("p", "hero-kicker eyebrow hero-reveal", "AI学习搭子 · v" + C.version);
    const title = el("h1", "hero-title hero-reveal");
    title.append(el("span", null, "默认保过，"), el("span", null, "按课冲高分"));
    const text = el("p", "hero-copy hero-reveal", "同时修多门课，也能知道今天先做什么。Study Buddy帮你整理课件、规划每周、跟课学习、复习备考和交付作业。");
    const actions = el("div", "actions");
    actions.append(action("开始使用", "#/guide"), action("探索核心能力 ↓", "#workflow", "ghost"));
    const install = el("div", "install-box");
    install.append(el("p", "eyebrow", "一键安装"), command(C.install.command), link("查看GitHub Releases ↗", C.install.zipUrl, "release-link"));
    content.append(kicker, title, text, actions, install);
    hero.append(sky, content);
    return hero;
  }

  function renderWorkflow() {
    const section = el("section", "workflow section-shell");
    section.id = "workflow";
    section.tabIndex = -1;
    section.append(intro("核心能力", "从原始课件，到可以提交的成品。", "先安排各课保过，再为有目标分的课程留出冲分时间。"));
    const pin = el("div", "workflow-pin");
    const track = el("div", "workflow-track");
    C.workflows.forEach((flow, index) => {
      const card = el("article", "workflow-card");
      const icon = el("span", "card-icon", flow.icon);
      icon.setAttribute("aria-hidden", "true");
      card.append(el("span", "card-index", number(index)), icon, el("h3", null, flow.title), el("p", "card-label", flow.label), el("p", "card-detail", flow.detail));
      track.append(card);
    });
    pin.append(track);
    section.append(pin, el("p", "workflow-footer", "讲义、计划、错题和交付文件保存在你的study-buddy-data/目录里。"));
    return section;
  }

  function renderStyles() {
    const section = el("section", "styles-section section-shell");
    section.append(intro("讲解风格", "同一个知识点，试试不同讲法。", "可以选一种讲法、混搭或自定义。考前≤3天默认直讲，要求大白话或听不懂时改用大白话直讲。"));
    const demo = el("div", "style-demo reveal");
    const choices = el("div", "style-choices");
    choices.setAttribute("role", "group");
    choices.setAttribute("aria-label", "选择讲解风格示例");
    const preview = el("div", "style-preview");
    const name = el("h3", "preview-name");
    const sample = el("p", "preview-text");
    const example = el("div");
    example.setAttribute("aria-live", "polite");
    example.setAttribute("aria-atomic", "true");
    example.append(name, sample);
    preview.append(el("p", "eyebrow", "静态示例 · 预算线"), example);

    function select(index) {
      Array.from(choices.children).forEach((choice, position) => {
        choice.setAttribute("aria-pressed", String(position === index));
      });
      name.textContent = C.styles[index].name;
      sample.textContent = C.styles[index].sample;
    }

    C.styles.forEach((style, index) => {
      const choice = button(null, "style-choice");
      const order = el("span", "tab-index", number(index));
      order.setAttribute("aria-hidden", "true");
      choice.append(order, el("strong", null, style.name), el("small", null, style.cue));
      choice.addEventListener("click", () => select(index));
      choices.append(choice);
    });
    select(0);
    demo.append(choices, preview);
    section.append(demo);
    return section;
  }

  function renderHome() {
    const home = el("div", "home-page");
    const cta = el("section", "final-cta section-shell");
    const actions = el("div", "actions");
    actions.append(action(C.brand.cta, "#/guide"), action("访问GitHub ↗", github, "ghost"));
    cta.append(intro("从第一门课开始", "不知道先学哪门？先排出下一步。", C.brand.narration), actions);
    home.append(renderHero(), renderWorkflow(), renderStyles(), cta);
    return home;
  }

  function number(index) {
    return String(index + 1).padStart(2, "0");
  }

  function innerPage(kicker, title, description) {
    const page = el("div", "inner-page");
    const head = el("header", "inner-head");
    head.append(el("p", "eyebrow", kicker), el("h1", null, title), el("p", null, description));
    page.append(head);
    return page;
  }

  function renderGuide() {
    const page = innerPage("START HERE", C.guide.title, C.guide.intro);
    C.guide.sections.forEach((section, index) => {
      const block = el("section", "guide-block");
      const order = el("span", "guide-number", number(index));
      order.setAttribute("aria-hidden", "true");
      const body = el("div", "guide-body");
      body.append(el("h2", null, section.h));
      section.p?.forEach(paragraph => body.append(el("p", null, paragraph)));
      if (section.code) body.append(command(section.code));
      if (section.steps) {
        const steps = el("ol", "guide-steps");
        section.steps.forEach(([title, description]) => {
          const item = el("li");
          item.append(el("strong", null, title), el("span", null, description));
          steps.append(item);
        });
        body.append(steps);
      }
      block.append(order, body);
      page.append(block);
    });
    const feedback = el("div", "guide-feedback");
    feedback.append(el("p", null, C.guide.feedback.text), action(C.guide.feedback.label, C.guide.feedback.url));
    page.append(feedback);
    return page;
  }

  function renderChangelog() {
    const screen = C.screens.find(item => item.id === "changelog");
    const page = innerPage("RELEASE NOTES", screen.title, screen.subtitle + "当前版本v" + C.version);
    const log = el("div", "changelog-list");
    screen.changelog.forEach(entry => {
      const item = el("article", "change-item");
      const time = el("time", null, entry.date);
      time.dateTime = entry.date;
      const changes = el("ul");
      entry.items.forEach(line => {
        if (typeof line === "string") {
          changes.append(el("li", null, line));
        } else {
          const parent = el("li", null, line.text);
          const children = el("ul");
          line.children.forEach(child => children.append(el("li", null, child)));
          parent.append(children);
          changes.append(parent);
        }
      });
      item.append(el("h2", null, "v" + entry.version), time, changes);
      log.append(item);
    });
    page.append(log);
    return page;
  }

  function loadScript(path) {
    if (!scripts.has(path)) {
      scripts.set(path, new Promise((resolve, reject) => {
        const script = el("script");
        script.src = cdn + path;
        script.async = true;
        script.onload = resolve;
        script.onerror = reject;
        document.head.append(script);
      }));
    }
    return scripts.get(path);
  }

  function makeCanvas() {
    return el("canvas", "hero-canvas");
  }

  function canvasSky() {
    const canvas = makeCanvas();
    const context = canvas.getContext("2d");
    if (!context) return;
    const palette = ["#70f1b0", "#8ecbff", "#f4d47e"];
    const stars = Array.from({ length: innerWidth < 700 ? 65 : 125 }, () => ({
      x: Math.random(), y: Math.random(), radius: 0.8 + Math.random() * 1.5, phase: Math.random() * Math.PI * 2,
    }));
    let width, height;
    return {
      canvas,
      resize(sizeX, sizeY, ratio) {
        width = sizeX;
        height = sizeY;
        canvas.width = Math.ceil(width * ratio);
        canvas.height = Math.ceil(height * ratio);
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
      },
      draw(time, pointer) {
        context.clearRect(0, 0, width, height);
        stars.forEach((star, index) => {
          const x = star.x * width + pointer.x * 14;
          const y = star.y * height + pointer.y * 10;
          context.strokeStyle = "rgba(112,241,176,.18)";
          context.beginPath();
          for (let nextIndex = index + 1; nextIndex < Math.min(index + 5, stars.length); nextIndex++) {
            const next = stars[nextIndex];
            const nextX = next.x * width + pointer.x * 14;
            const nextY = next.y * height + pointer.y * 10;
            if (Math.hypot(x - nextX, y - nextY) < 125) {
              context.moveTo(x, y);
              context.lineTo(nextX, nextY);
            }
          }
          context.stroke();
          context.fillStyle = palette[index % palette.length];
          context.globalAlpha = .35 + .3 * Math.sin(time * .001 + star.phase) ** 2;
          context.beginPath();
          context.arc(x, y, star.radius, 0, Math.PI * 2);
          context.fill();
          context.globalAlpha = 1;
        });
      },
    };
  }

  function webglSky(THREE) {
    const canvas = makeCanvas();
    const compact = innerWidth < 700;
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !compact });
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, .1, 100);
    camera.position.z = 9;
    const group = new THREE.Group();
    scene.add(group);
    const count = compact ? 180 : 550;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [0x70f1b0, 0x8ecbff, 0xf4d47e].map(color => new THREE.Color(color));
    for (let index = 0; index < count; index++) {
      const radius = 2 + Math.random() * 3.6;
      const theta = Math.random() * Math.PI * 2;
      const height = Math.random() * 2 - 1;
      const ring = radius * Math.sqrt(1 - height * height);
      positions.set([ring * Math.cos(theta), radius * height * .68, ring * Math.sin(theta) - 1.5], index * 3);
      palette[index % palette.length].toArray(colors, index * 3);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const material = new THREE.PointsMaterial({ size: .06, vertexColors: true, transparent: true, opacity: .8 });
    group.add(new THREE.Points(geometry, material));
    const edges = [];
    for (let index = 0; index < count; index++) {
      const start = index * 3;
      for (let next = index + 1; next < Math.min(index + 16, count); next++) {
        const end = next * 3;
        if (Math.hypot(positions[start] - positions[end], positions[start + 1] - positions[end + 1], positions[start + 2] - positions[end + 2]) < 1.35) {
          edges.push(...positions.subarray(start, start + 3), ...positions.subarray(end, end + 3));
        }
      }
    }
    const lines = new THREE.BufferGeometry();
    lines.setAttribute("position", new THREE.Float32BufferAttribute(edges, 3));
    const lineMaterial = new THREE.LineBasicMaterial({ color: 0x70f1b0, transparent: true, opacity: .2 });
    group.add(new THREE.LineSegments(lines, lineMaterial));
    let angle = 0;
    return {
      canvas,
      resize(width, height, ratio) {
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        group.position.x = width / height > 1.2 ? 2.1 : .65;
        renderer.setPixelRatio(ratio);
        renderer.setSize(width, height, false);
      },
      draw(time, pointer, delta) {
        angle += delta * .00009;
        group.rotation.y = angle + pointer.x * .16;
        group.rotation.x = pointer.y * .12;
        renderer.render(scene, camera);
      },
      dispose() {
        geometry.dispose();
        material.dispose();
        lines.dispose();
        lineMaterial.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
      },
    };
  }

  function setupSky(home, signal) {
    const sky = home.querySelector(".hero-sky");
    const pointer = { x: 0, y: 0 };
    let renderer, frame = null, lastTime;
    let inView = false;

    function resize() {
      renderer?.resize(Math.max(sky.clientWidth, 1), Math.max(sky.clientHeight, 1), Math.min(devicePixelRatio || 1, 2));
    }

    function draw(time) {
      renderer.draw(time, pointer, lastTime == null ? 0 : Math.min(time - lastTime, 40));
      lastTime = time;
      frame = requestAnimationFrame(draw);
    }

    function sync() {
      if (renderer && inView && !document.hidden) {
        if (frame === null) frame = requestAnimationFrame(draw);
      } else {
        cancelAnimationFrame(frame);
        frame = null;
        lastTime = undefined;
      }
    }

    function use(next) {
      renderer?.dispose?.();
      renderer = next;
      sky.replaceChildren(...(next ? [next.canvas] : []));
      resize();
      sync();
    }

    function measure() {
      const rect = sky.getBoundingClientRect();
      inView = rect.bottom > 0 && rect.top < innerHeight;
      sync();
    }

    const observer = typeof IntersectionObserver === "function"
      ? new IntersectionObserver(entries => {
        inView = entries.some(entry => entry.isIntersecting);
        sync();
      })
      : null;
    if (observer) observer.observe(sky);
    else addEventListener("scroll", measure, { passive: true, signal });
    addEventListener("resize", () => { resize(); measure(); }, { signal });
    addEventListener("pointermove", event => {
      pointer.x = event.clientX / innerWidth - .5;
      pointer.y = event.clientY / innerHeight - .5;
    }, { passive: true, signal });
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) resize();
      measure();
    }, { signal });
    signal.addEventListener("abort", () => {
      observer?.disconnect();
      inView = false;
      use();
    }, { once: true });
    use(canvasSky());
    measure();

    loadScript("three@0.149.0/build/three.min.js").then(() => {
      if (signal.aborted || !window.THREE) return;
      let next;
      try {
        next = webglSky(window.THREE);
      } catch {
        return;
      }
      next.canvas.addEventListener("webglcontextlost", () => use(canvasSky()), { once: true, signal });
      use(next);
    }).catch(() => {});
  }

  function setupMagnetic(home, signal) {
    const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
    home.querySelectorAll(".magnetic").forEach(node => {
      const reset = () => node.style.removeProperty("transform");
      node.addEventListener("pointerleave", reset, { signal });
      node.addEventListener("blur", reset, { signal });
      node.addEventListener("pointermove", event => {
        if (!finePointer.matches || event.pointerType === "touch") return;
        const bounds = node.getBoundingClientRect();
        const x = (event.clientX - bounds.left - bounds.width / 2) * .14;
        const y = (event.clientY - bounds.top - bounds.height / 2) * .14;
        node.style.transform = "translate(" + x + "px," + y + "px)";
      }, { signal });
      signal.addEventListener("abort", reset, { once: true });
    });
  }

  async function setupScroll(home, signal) {
    try {
      await loadScript("gsap@3.12.5/dist/gsap.min.js");
      if (signal.aborted || !window.gsap) return;
      await loadScript("gsap@3.12.5/dist/ScrollTrigger.min.js");
    } catch {
      return;
    }
    const { gsap, ScrollTrigger } = window;
    if (signal.aborted || !ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    signal.addEventListener("abort", () => media.revert(), { once: true });
    media.add("all", () => {
      if (scrollY < 32) gsap.from(home.querySelectorAll(".hero-reveal"), { opacity: .75, y: 18, duration: .65, stagger: .08, ease: "power2.out", clearProps: "opacity,transform" });
      home.querySelectorAll(".reveal").forEach(node => {
        if (node.getBoundingClientRect().top < innerHeight) return;
        gsap.from(node, {
          opacity: .75, y: 24, duration: .65, ease: "power2.out", clearProps: "opacity,transform",
          scrollTrigger: { trigger: node, start: "top 88%", once: true },
        });
      });
    });
    media.add("(width > 900px)", () => {
      const section = home.querySelector("#workflow");
      const pin = section.querySelector(".workflow-pin");
      const track = pin.firstElementChild;
      section.classList.add("is-horizontal");
      const distance = () => Math.max(0, track.scrollWidth - pin.clientWidth);
      if (!distance()) {
        section.classList.remove("is-horizontal");
        return;
      }
      gsap.to(track, {
        x: () => -distance(), ease: "none",
        scrollTrigger: {
          trigger: section, start: "top top", end: () => "+=" + distance(),
          pin: true, scrub: .65, invalidateOnRefresh: true,
        },
      });
      return () => section.classList.remove("is-horizontal");
    });
  }

  const skip = link("跳到主要内容", "#main-content", "skip-link");
  const main = el("main", "site-main");
  main.id = "main-content";
  main.tabIndex = -1;
  skip.addEventListener("click", event => {
    event.preventDefault();
    main.focus({ preventScroll: true });
    main.scrollIntoView();
  });

  const header = el("header", "topbar");
  const bar = el("div", "topbar-inner");
  const brand = link(C.brand.name, "#/", "brand");
  const dot = el("span", "brand-dot", "✦");
  dot.setAttribute("aria-hidden", "true");
  brand.append(dot);
  const nav = el("nav", "nav");
  nav.id = "site-nav";
  nav.setAttribute("aria-label", "主导航");
  const navLinks = C.nav.map(item => link(item.label, item.hash));
  const menu = button("菜单", "menu-toggle");
  menu.setAttribute("aria-controls", nav.id);
  const motion = button(null, "motion-toggle");
  motion.setAttribute("aria-label", "页面动效");
  nav.append(...navLinks, link("GitHub ↗", github, "nav-github"), motion);
  bar.append(brand, menu, nav);
  header.append(bar);
  app.append(skip, header, main);

  function setMenu(open) {
    header.classList.toggle("menu-open", open);
    menu.setAttribute("aria-expanded", String(open));
  }

  setMenu(false);
  menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") === "false"));
  header.addEventListener("keydown", event => {
    if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      menu.focus();
    }
  });
  const mobileMenu = matchMedia("(max-width: 760px)");
  mobileMenu.addEventListener("change", () => setMenu(false));
  [brand, ...nav.querySelectorAll("a")].forEach(node => {
    node.addEventListener("click", () => {
      if (menu.getAttribute("aria-expanded") === "true" && nav.contains(node)) menu.focus();
      setMenu(false);
    });
  });

  let preference;
  try { preference = localStorage.getItem("study-buddy-motion"); } catch {}
  let view;
  let effects;
  function syncMotion() {
    effects?.abort();
    const enabled = preference ? preference === "on" : !reducedMotion.matches;
    root.dataset.motion = enabled ? "on" : "off";
    motion.textContent = enabled ? "页面动效：开" : "页面动效：关";
    motion.setAttribute("aria-pressed", String(enabled));
    if (!enabled || view !== "home") return;
    effects = new AbortController();
    const home = main.firstElementChild;
    setupMagnetic(home, effects.signal);
    setupSky(home, effects.signal);
    setupScroll(home, effects.signal);
  }

  motion.addEventListener("click", () => {
    preference = root.dataset.motion === "on" ? "off" : "on";
    try { localStorage.setItem("study-buddy-motion", preference); } catch {}
    syncMotion();
  });
  reducedMotion.addEventListener("change", syncMotion);

  function route() {
    const hash = location.hash;
    const key = hash.replace(/^#\/?/, "").replace(/\/$/, "");
    const next = key === "guide" ? "guide" : key === "changelog" ? "changelog" : "home";
    const changed = view !== next;
    if (changed) {
      const hadView = Boolean(view);
      effects?.abort();
      view = next;
      root.dataset.view = view;
      document.querySelector('meta[name="theme-color"]').content = view === "home" ? "#081116" : "#f5f7f3";
      const render = { home: renderHome, guide: renderGuide, changelog: renderChangelog }[view];
      main.replaceChildren(render());
      const item = C.nav.find(entry => entry.id === view);
      document.title = view === "home" ? C.meta.title : item.label + " · " + C.brand.name;
      navLinks.forEach(node => {
        if (node.getAttribute("href") === item.hash) node.setAttribute("aria-current", "page");
        else node.removeAttribute("aria-current");
      });
      setMenu(false);
      window.scrollTo(0, 0);
      if (hadView) main.focus({ preventScroll: true });
    }
    if (hash === "#workflow") {
      const workflow = document.getElementById("workflow");
      workflow.focus({ preventScroll: true });
      workflow.scrollIntoView();
    } else if (!changed) {
      window.scrollTo(0, 0);
    }
    if (changed) syncMotion();
  }

  addEventListener("hashchange", route);
  route();
})();

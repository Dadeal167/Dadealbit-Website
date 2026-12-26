const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = matchMedia("(any-pointer: fine)");
let ensureKaTeX = () => {};

function enableSiteMenu() {
  const trigger = document.querySelector(".site-menu-trigger");
  const menu = document.querySelector("#site-menu");
  if (!trigger || typeof menu?.showPopover !== "function") return;

  function align() {
    const bounds = trigger.getBoundingClientRect();
    menu.style.setProperty("--menu-top", `${bounds.top}px`);
    menu.style.setProperty("--menu-right", `${document.documentElement.clientWidth - bounds.right}px`);
  }

  menu.addEventListener("beforetoggle", (event) => {
    if (event.newState === "open") align();
  });
  function alignOpenMenu() {
    if (menu.matches(":popover-open")) align();
  }
  window.addEventListener("resize", alignOpenMenu);
  window.addEventListener("scroll", alignOpenMenu, { passive: true });
  menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) menu.hidePopover();
  });
}

function enablePreviewTabs() {
  const tabList = document.querySelector(".preview-tabs");
  if (!tabList) return;
  const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));

  function select(index) {
    tabs.forEach((tab, position) => {
      const active = position === index;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      const panel = panels[position];
      panel.inert = !active;
      panel.toggleAttribute("data-preview-active", active);
      panel.toggleAttribute("data-preview-before", position < index);
    });
    if (panels[index]?.id === "preview-quadratic") ensureKaTeX();
  }

  tabList.addEventListener("click", (event) => {
    const index = tabs.indexOf(event.target.closest('[role="tab"]'));
    if (index !== -1) select(index);
  });
  tabList.addEventListener("keydown", (event) => {
    const index = tabs.indexOf(event.target);
    if (index === -1) return;
    let next;
    if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    else return;
    event.preventDefault();
    select(next);
    tabs[next].focus();
  });

  const initial = panels.findIndex(panel => "#" + panel.id === window.location.hash);
  select(Math.max(0, initial));
  for (const panel of panels) panel.hidden = false;
  tabList.hidden = false;
}

function renderInlineFormula(formula) {
  if (!window.katex) return;
  const fallback = formula.textContent;
  try {
    window.katex.render(formula.dataset.latex, formula, { output: "mathml", trust: false });
  } catch {
    formula.textContent = fallback;
  }
}

function enableQuadraticPreview() {
  const panel = document.getElementById("preview-quadratic");
  if (!panel) return;
  const formula = panel.querySelector("[data-quadratic-formula]");
  const vertex = panel.querySelector("[data-quadratic-vertex]");
  const title = panel.querySelector("#quadratic-chart-title");
  const curve = panel.querySelector("[data-quadratic-curve]");
  const point = panel.querySelector("[data-quadratic-point]");
  const inputs = Array.from(panel.querySelectorAll("[data-quadratic-input]"));
  const outputs = Array.from(panel.querySelectorAll("[data-quadratic-value]"));

  function update() {
    const [direction, h, k] = inputs.map(input => input.valueAsNumber);
    const a = (direction < 0 ? direction : direction + 1) / 4;
    [a, h, k].forEach((value, index) => {
      outputs[index].value = String(value);
      inputs[index].setAttribute("aria-valuetext", String(value));
    });

    const factor = a === 1 ? "" : a === -1 ? "-" : String(a);
    const argument = h ? "(x " + (h > 0 ? "- " : "+ ") + Math.abs(h) + ")" : "x";
    const shift = k ? (k > 0 ? " + " : " - ") + Math.abs(k) : "";
    formula.dataset.latex = "y = " + factor + argument + "^2" + shift;
    formula.textContent = "y = " + factor + argument + "²" + shift;
    vertex.textContent = "顶点 (" + h + ", " + k + ")";
    title.textContent = "二次函数图像，" + vertex.textContent + "，开口向" + (a > 0 ? "上" : "下");
    renderInlineFormula(formula);

    const yPixel = x => 90 - 25 * (a * (x - h) ** 2 + k);
    const start = yPixel(-8);
    const end = yPixel(8);
    // A quadratic Bézier with x linear across the viewport matches this parabola.
    const control = 2 * yPixel(0) - (start + end) / 2;
    curve.setAttribute("d", "M0 " + start + " Q200 " + control + " 400 " + end);
    point.setAttribute("cx", String(200 + 25 * h));
    point.setAttribute("cy", String(90 - 25 * k));
  }

  panel.addEventListener("input", () => {
    ensureKaTeX();
    update();
  });
  update();
}

function renderInlineMath() {
  const formulas = Array.from(document.querySelectorAll(".inline-math[data-latex]"));
  if (!formulas.length) return;
  let katexLoading = false;

  function render() {
    for (const formula of formulas) renderInlineFormula(formula);
  }

  function loadRenderer() {
    if (window.katex) {
      render();
      return;
    }
    if (katexLoading) return;
    katexLoading = true;
    const script = document.createElement("script");
    script.src = "./image-to-formula/vendor/katex/katex.min.js";
    script.addEventListener("load", render, { once: true });
    script.addEventListener("error", () => { katexLoading = false; }, { once: true });
    document.head.append(script);
  }

  ensureKaTeX = loadRenderer;

  // Skip formulas inside hidden/inactive preview tabs so KaTeX (~273 KB)
  // doesn't eagerly download on initial paint before the user switches tabs or scrolls.
  const observable = formulas.filter((formula) => {
    const panel = formula.closest(".preview-panel");
    return !panel || panel.hasAttribute("data-preview-active");
  });

  if (!observable.length) return;
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      loadRenderer();
    }, { rootMargin: "240px" });
    for (const formula of observable) observer.observe(formula);
  } else loadRenderer();
}

function revealOnScroll() {
  if (motionPreference.matches || !("IntersectionObserver" in window)) return;

  const sections = Array.from(document.querySelectorAll("[data-reveal]"));
  const reveal = (el) => {
    el.classList.add("is-visible");
    observer.unobserve(el);
  };
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      reveal(entry.target);
    }
  }, { threshold: 0.01, rootMargin: "0px 0px 80px 0px" });

  for (const section of sections) {
    section.classList.add("reveal-ready");
    observer.observe(section);
  }

  // Reveal any section already above or entering the viewport (e.g. after pressing End or anchor jump).
  const sweepVisible = () => {
    const cutoff = window.innerHeight + 80;
    let remaining = 0;
    for (const section of sections) {
      if (section.classList.contains("is-visible")) continue;
      if (section.getBoundingClientRect().top <= cutoff) reveal(section);
      else remaining += 1;
    }
    if (remaining === 0) {
      window.removeEventListener("scroll", sweepVisible);
      window.removeEventListener("scrollend", sweepVisible);
      window.removeEventListener("resize", sweepVisible);
    }
  };
  window.addEventListener("scroll", sweepVisible, { passive: true });
  window.addEventListener("scrollend", sweepVisible, { passive: true });
  window.addEventListener("resize", sweepVisible, { passive: true });
  window.addEventListener("keydown", (event) => {
    if (event.key === "End" || event.key === "PageDown") {
      setTimeout(sweepVisible, 120);
      setTimeout(sweepVisible, 700);
    }
  }, { passive: true });
  requestAnimationFrame(sweepVisible);

  const tagline = document.querySelector("[data-word-reveal]");
  if (!tagline) return;

  const taglineObserver = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    taglineObserver.disconnect();
    const words = tagline.querySelectorAll("span");
    words.forEach((word, index) => {
      setTimeout(() => word.classList.add("is-visible"), index * 80);
    });
  }, { threshold: 0.4 });

  tagline.classList.add("word-reveal-ready");
  taglineObserver.observe(tagline);
}

function animateHero() {
  const canvas = document.querySelector(".hero-motion");
  const context = canvas?.getContext("2d");
  if (!context) return;

  const preview = canvas.closest(".preview");
  const root = document.documentElement;
  const lights = [
    { color: "#8eb7ff", token: "--season-color", x: .70, y: .34, phase: .2, opacity: .31 },
    { color: "#ffe3e8", token: "--season-color", x: .14, y: .76, phase: 2.0, opacity: .55 },
    { color: "#e7d6ff", token: "--season-paper", x: .77, y: .82, phase: 4.4, opacity: .20 },
  ];
  let colors;
  let width = 0;
  let height = 0;
  let directionX = 0;
  let directionY = 0;
  let tiltX = 0;
  let tiltY = 0;
  let elapsed = 0;
  let animationFrame = 0;
  let lastPaint = null;
  let visible = true;

  function updateColors() {
    const styles = getComputedStyle(root);
    colors = lights.map(({ color, token }) => styles.getPropertyValue(token).trim() || color);
    if (width && height) draw();
  }

  function draw() {
    context.clearRect(0, 0, width, height);
    lights.forEach(({ x, y, phase, opacity }, index) => {
      const time = elapsed * .42 + phase;
      const centerX = width * (x + Math.sin(time) * .17 + tiltX * .075);
      const centerY = height * (y + Math.cos(time * .8) * .27 + tiltY * .09);
      context.save();
      context.translate(centerX, centerY);
      context.scale(width * (.53 + Math.sin(time) * .09), height * .80);
      const light = context.createRadialGradient(0, 0, .08, 0, 0, 1);
      const withOpacity = (alpha) => colors[index] + Math.round(alpha * 255).toString(16).padStart(2, "0");
      light.addColorStop(0, withOpacity(opacity));
      light.addColorStop(.55, withOpacity(opacity * .55));
      light.addColorStop(1, withOpacity(0));
      context.fillStyle = light;
      context.fillRect(-1, -1, 2, 2);
      context.restore();
    });
  }

  const canAnimate = () => visible && !motionPreference.matches && !document.hidden;

  function schedule() {
    if (canAnimate() && !animationFrame) animationFrame = requestAnimationFrame(tick);
  }

  function tick(time) {
    animationFrame = 0;
    if (!canAnimate()) {
      lastPaint = null;
      return;
    }
    if (lastPaint === null || time - lastPaint >= 1000 / 40) {
      if (lastPaint !== null) elapsed += Math.min(50, time - lastPaint) / 1000;
      tiltX += (directionX - tiltX) * 0.16;
      tiltY += (directionY - tiltY) * 0.16;
      draw();
      lastPaint = time;
    }
    schedule();
  }

  function resize() {
    const scale = Math.min(devicePixelRatio || 1, 1.25);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    draw();
    schedule();
  }

  function clearTilt() {
    directionX = 0;
    directionY = 0;
  }

  function applyMotionSettings() {
    const disabled = motionPreference.matches;
    window.websitePointer?.apply(!disabled && finePointer.matches);
    if (disabled) {
      clearTilt();
      cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      lastPaint = null;
    }
    schedule();
  }

  preview.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" || !canAnimate()) return;
    const bounds = preview.getBoundingClientRect();
    directionX = 2 * (event.clientX - bounds.left) / bounds.width - 1;
    directionY = 2 * (event.clientY - bounds.top) / bounds.height - 1;
  }, { passive: true });
  preview.addEventListener("pointerleave", clearTilt);
  motionPreference.addEventListener("change", applyMotionSettings);
  finePointer.addEventListener("change", applyMotionSettings);
  document.addEventListener("visibilitychange", schedule);

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    }).observe(canvas);
  }
  updateColors();
  new MutationObserver(updateColors).observe(root, { attributeFilter: ["data-site-daylight", "data-home-season"] });
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener("resize", resize);
  applyMotionSettings();
  resize();
}

function enableEdgeGlow() {
  if (!CSS.supports("mask-composite", "exclude")) return;

  const main = document.querySelector("main");
  let activeCard = null;
  for (const card of main.querySelectorAll("[data-edge-glow]")) {
    const glow = document.createElement("span");
    glow.className = "edge-glow";
    glow.setAttribute("aria-hidden", "true");
    const container = card.parentElement.matches(".teaching-features") ? card.firstElementChild : card;
    container.prepend(glow);
  }

  function clearGlow() {
    activeCard?.style.removeProperty("--edge-glow-opacity");
    activeCard = null;
  }

  main.addEventListener("pointermove", (event) => {
    const card = event.target.closest("[data-edge-glow]");
    if (card !== activeCard) clearGlow();
    if (!card || !finePointer.matches || motionPreference.matches ||
      (event.pointerType !== "mouse" && event.pointerType !== "pen")) {
      clearGlow();
      return;
    }

    const bounds = card.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    const distance = Math.min(x, y, bounds.width - x, bounds.height - y);
    const band = Math.min(72, Math.min(bounds.width, bounds.height) * .35);
    const strength = Math.max(0, 1 - Math.max(0, distance - 5) / Math.max(1, band - 5));
    const peak = card.classList.contains("preview-shell") ? 1 : .66;
    const opacity = peak * strength * strength * (3 - 2 * strength);

    if (strength > 0) {
      card.style.setProperty("--edge-glow-x", `${x}px`);
      card.style.setProperty("--edge-glow-y", `${y}px`);
      const balance = Math.min(100, Math.max(0, x / bounds.width * 100));
      card.style.setProperty("--edge-glow-balance", `${balance}%`);
    }
    card.style.setProperty("--edge-glow-opacity", opacity);
    activeCard = card;
  }, { passive: true });

  main.addEventListener("pointerleave", clearGlow);
  main.addEventListener("pointercancel", clearGlow);
  window.addEventListener("blur", clearGlow);
  window.addEventListener("scroll", clearGlow, { passive: true });
  motionPreference.addEventListener("change", clearGlow);
  finePointer.addEventListener("change", clearGlow);
}

function openHashDetails() {
  const expand = (hash) => {
    const id = hash.replace(/^#/, "");
    if (!id) return;
    const target = document.getElementById(id);
    if (target instanceof HTMLDetailsElement) target.open = true;
  };
  expand(location.hash);
  window.addEventListener("hashchange", () => expand(location.hash));
  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (link) expand(link.getAttribute("href") || "");
  });
}

enableSiteMenu();
openHashDetails();
enablePreviewTabs();
enableQuadraticPreview();
renderInlineMath();
revealOnScroll();
animateHero();
enableEdgeGlow();

for (const link of document.querySelectorAll("[data-open-editor]")) {
  const label = link.querySelector("span");
  const idleText = label.textContent;
  link.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    link.setAttribute("aria-busy", "true");
    label.textContent = "正在打开…";
  });
  window.addEventListener("pageshow", () => {
    if (!link.hasAttribute("aria-busy")) return;
    link.removeAttribute("aria-busy");
    label.textContent = idleText;
  });
}

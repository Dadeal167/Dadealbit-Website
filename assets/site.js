const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = matchMedia("(any-pointer: fine)");

function enableNavigationLens() {
  const nav = document.querySelector(".site-nav");
  if (!nav) return;
  let hovered;

  function update() {
    const link = nav.querySelector("a:focus-visible") ?? hovered;
    const visible = Boolean(link?.offsetWidth);
    nav.toggleAttribute("data-lens-active", visible);
    if (!visible) return;
    nav.style.setProperty("--nav-lens-x", `${link.offsetLeft}px`);
    nav.style.setProperty("--nav-lens-width", `${link.offsetWidth}px`);
  }

  nav.addEventListener("pointerover", (event) => {
    if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
    hovered = event.target.closest("a");
    update();
  });
  nav.addEventListener("pointerleave", () => {
    hovered = null;
    update();
  });
  nav.addEventListener("focusin", update);
  nav.addEventListener("focusout", () => queueMicrotask(update));
  if ("ResizeObserver" in window) new ResizeObserver(update).observe(nav);
}

function revealOnScroll() {
  if (motionPreference.matches || !("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.12 });

  for (const section of document.querySelectorAll("[data-reveal]")) {
    section.classList.add("reveal-ready");
    observer.observe(section);
  }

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

  const toggle = document.querySelector("[data-motion-toggle]");
  const preview = canvas.closest(".preview");
  const lights = [
    { color: "142, 183, 255", x: .70, y: .34, phase: .2, opacity: .31 },
    { color: "255, 227, 232", x: .14, y: .76, phase: 2.0, opacity: .55 },
    { color: "231, 214, 255", x: .77, y: .82, phase: 4.4, opacity: .20 },
  ];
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
  let paused = false;

  function draw() {
    context.clearRect(0, 0, width, height);
    lights.forEach(({ color, x, y, phase, opacity }) => {
      const time = elapsed * .42 + phase;
      const centerX = width * (x + Math.sin(time) * .17 + tiltX * .075);
      const centerY = height * (y + Math.cos(time * .8) * .27 + tiltY * .09);
      context.save();
      context.translate(centerX, centerY);
      context.scale(width * (.53 + Math.sin(time) * .09), height * .80);
      const light = context.createRadialGradient(0, 0, .08, 0, 0, 1);
      light.addColorStop(0, `rgba(${color}, ${opacity})`);
      light.addColorStop(.55, `rgba(${color}, ${opacity * .55})`);
      light.addColorStop(1, `rgba(${color}, 0)`);
      context.fillStyle = light;
      context.fillRect(-1, -1, 2, 2);
      context.restore();
    });
  }

  const canAnimate = () => visible && !paused && !motionPreference.matches && !document.hidden;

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
    const disabled = paused || motionPreference.matches;
    document.documentElement.classList.toggle("motion-paused", disabled);
    toggle.hidden = motionPreference.matches;
    toggle.textContent = paused ? "播放动效" : "暂停动效";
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
  toggle.addEventListener("click", () => {
    paused = !paused;
    applyMotionSettings();
  });
  motionPreference.addEventListener("change", applyMotionSettings);
  finePointer.addEventListener("change", applyMotionSettings);
  document.addEventListener("visibilitychange", schedule);

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    }).observe(canvas);
  }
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
      document.documentElement.classList.contains("motion-paused") ||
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
  document.querySelector("[data-motion-toggle]")?.addEventListener("click", clearGlow);
}

enableNavigationLens();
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

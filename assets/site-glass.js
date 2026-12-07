const glassMotionPreference = matchMedia("(prefers-reduced-motion: reduce)");
const glassRoot = document.documentElement;

function glassMotionEnabled() {
  return !glassMotionPreference.matches && !glassRoot.classList.contains("motion-paused");
}

function addGlassLens(group) {
  const tracksSelection = group.dataset.glassLens === "selection";
  const lens = document.createElement("span");
  lens.className = "glass-lens";
  lens.setAttribute("aria-hidden", "true");
  group.prepend(lens);
  let hovered = null;

  function update() {
    const target = tracksSelection
      ? group.querySelector(':scope > :is([aria-pressed="true"], [aria-selected="true"])')
      : hovered ?? group.querySelector(":scope > a:focus-visible");
    const width = target?.offsetWidth ?? 0;
    group.toggleAttribute("data-lens-moving", width > 0 && group.hasAttribute("data-lens-active"));
    group.toggleAttribute("data-lens-active", width > 0);
    if (width === 0) return;
    lens.style.setProperty("--lens-x", `${target.offsetLeft}px`);
    lens.style.setProperty("--lens-y", `${target.offsetTop}px`);
    lens.style.setProperty("--lens-width", `${width}px`);
    lens.style.setProperty("--lens-height", `${target.offsetHeight}px`);
  }

  if (tracksSelection) {
    new MutationObserver(update).observe(group, { subtree: true, attributeFilter: ["aria-pressed", "aria-selected"] });
  } else {
    group.addEventListener("pointerover", (event) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      const link = event.target.closest("a");
      if (!link || hovered === link) return;
      hovered = link;
      update();
    });
    group.addEventListener("pointerleave", () => {
      hovered = null;
      update();
    });
    group.addEventListener("focusin", (event) => {
      if (event.target.matches(":focus-visible")) hovered = null;
      update();
    });
    group.addEventListener("focusout", () => queueMicrotask(update));
  }

  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(update);
    for (const child of group.children) {
      if (child !== lens) observer.observe(child);
    }
    observer.observe(group);
  }
  update();
}

function addGlassHighlights() {
  let control = null;
  let pointerX = 0;
  let pointerY = 0;
  let frame = 0;

  function clear() {
    control?.removeAttribute("data-glass-lit");
    control = null;
    cancelAnimationFrame(frame);
    frame = 0;
  }

  document.addEventListener("pointermove", (event) => {
    const next = event.target.closest("[data-glass-controls] > :is(a, button):not(:disabled)");
    if (next !== control) clear();
    if (!next || !glassMotionEnabled() || (event.pointerType !== "mouse" && event.pointerType !== "pen")) return;
    control = next;
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (frame) return;

    frame = requestAnimationFrame(() => {
      frame = 0;
      const bounds = control.getBoundingClientRect();
      control.style.setProperty("--glass-light-x", `${pointerX - bounds.left}px`);
      control.style.setProperty("--glass-light-y", `${pointerY - bounds.top}px`);
      control.setAttribute("data-glass-lit", "");
    });
  }, { passive: true });

  document.documentElement.addEventListener("pointerleave", clear);
  document.addEventListener("pointercancel", clear);
  window.addEventListener("blur", clear);
  window.addEventListener("scroll", clear, { passive: true });
  glassMotionPreference.addEventListener("change", clear);
  document.querySelector("[data-motion-toggle]")?.addEventListener("click", clear);
}

function addGlassRange(range) {
  function update() {
    const min = Number(range.min);
    const max = Number(range.max);
    range.style.setProperty("--range-progress", `${100 * (range.valueAsNumber - min) / (max - min)}%`);
  }
  range.addEventListener("input", update);
  update();
}

function addHeaderRefraction(header) {
  if (!CSS.supports("backdrop-filter", 'url("#glass-header-optics")') || !("ResizeObserver" in window)) return;

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) return;

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("glass-optics");
  svg.innerHTML = `
    <filter id="glass-header-optics" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feImage x="0%" y="0%" width="100%" height="100%" preserveAspectRatio="none" result="edge-map"/>
      <feDisplacementMap in="SourceGraphic" in2="edge-map" scale="18" xChannelSelector="R" yChannelSelector="G"/>
    </filter>`;
  header.before(svg);
  const map = svg.querySelector("feImage");

  new ResizeObserver(() => {
    const { offsetWidth: width, offsetHeight: height } = header;
    if (!width || !height) return;
    const radius = Math.min(parseFloat(getComputedStyle(header).borderTopLeftRadius), height / 2, width / 2);
    canvas.width = Math.ceil(width / 2);
    canvas.height = Math.ceil(height / 2);
    const pixels = context.createImageData(canvas.width, canvas.height);

    // Red and green encode the outward normal of the rounded bezel, with a neutral center.
    for (let y = 0; y < canvas.height; y++) {
      const offsetY = (y + .5) * height / canvas.height - height / 2;
      const edgeY = Math.abs(offsetY) - (height / 2 - radius);
      for (let x = 0; x < canvas.width; x++) {
        const offsetX = (x + .5) * width / canvas.width - width / 2;
        const edgeX = Math.abs(offsetX) - (width / 2 - radius);
        const cornerX = Math.max(edgeX, 0);
        const cornerY = Math.max(edgeY, 0);
        const cornerLength = Math.hypot(cornerX, cornerY);
        const inset = radius - cornerLength - Math.min(0, Math.max(edgeX, edgeY));
        const falloff = Math.max(0, 1 - Math.abs(inset - 5) / 10);
        const normalX = cornerLength ? cornerX / cornerLength : Number(edgeX >= edgeY);
        const normalY = cornerLength ? cornerY / cornerLength : Number(edgeY > edgeX);
        const index = (y * canvas.width + x) * 4;
        pixels.data[index] = 128 + Math.sign(offsetX) * normalX * falloff * 110;
        pixels.data[index + 1] = 128 + Math.sign(offsetY) * normalY * falloff * 110;
        pixels.data[index + 3] = 255;
      }
    }

    context.putImageData(pixels, 0, 0);
    map.setAttribute("href", canvas.toDataURL());
    header.setAttribute("data-glass-optics", "");
  }).observe(header);
}

for (const group of document.querySelectorAll("[data-glass-lens]")) addGlassLens(group);
for (const range of document.querySelectorAll('input[type="range"][data-glass-range]')) addGlassRange(range);
if (document.querySelector("[data-glass-controls]")) addGlassHighlights();

const glassHeader = document.querySelector(".home-page .header-content");
if (glassHeader) addHeaderRefraction(glassHeader);

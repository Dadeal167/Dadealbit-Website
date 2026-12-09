/* Stacked bars adapted from https://bencho.dev/blocks/stacked-bars

 MIT License

 Copyright (c) 2026 Lorenzo Cabra

 Permission is hereby granted, free of charge, to any person obtaining a copy
 of this software and associated documentation files (the "Software"), to deal
 in the Software without restriction, including without limitation the rights
 to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 copies of the Software, and to permit persons to whom the Software is
 furnished to do so, subject to the following conditions:

 The above copyright notice and this permission notice shall be included in all
 copies or substantial portions of the Software.

 THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 SOFTWARE.
 */

const CH = 104; // room above the baseline
const SEG_GAP = 2;
const LIFT = 2; // air between the baseline and the bars
const TIP_W = 152;
const format = new Intl.NumberFormat("zh-CN");
const chartCaptions = { day: "今日新增 · 每三小时", week: "本周新增 · 按日", month: "本月新增 · 按日", year: "今年新增 · 按月", total: "近 12 个月的新增字数" };

function labels(start, range) {
  const [year, month, day] = start.slice(0, 10).split("-").map(Number);
  const hour = start.slice(11);
  if (range === "day") return { short: hour, label: hour + " 起三小时" };
  if (range === "year" || range === "total") return { short: month + "月", label: year + "年" + month + "月" };
  return { short: month + "/" + day, label: month + "月" + day + "日" };
}

export function StackedBars(root) {
  const plot = root.querySelector(".stb-plot");
  const title = root.querySelector(".stb-title");
  const ring = root.querySelector(".stb-ring");
  const tip = root.querySelector(".stb-tip");
  const summary = root.querySelector(".stb-summary");
  const axis = root.querySelector(".stb-axis");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const columns = [];
  let data = [];
  let layout = [];
  let lastSeries;
  let lastRange;
  let seen = motion.matches || !("IntersectionObserver" in window);
  let active = -1;
  let focusIndex = 0;

  function place(element, x, y, width, height) {
    element.style.transform = "translate(" + x + "px, " + y + "px)";
    element.style.width = width + "px";
    if (height !== undefined) element.style.height = height + "px";
  }

  /* The ring and tooltip are placed at once when they appear, then glide
     beside the column on a spring. The rest mix toward the slab. */
  function show(index) {
    root.toggleAttribute("data-stb-glide", active >= 0 && index >= 0);
    columns[active]?.removeAttribute("data-on");
    active = index;
    root.toggleAttribute("data-scrub", active >= 0);
    if (active < 0) {
      summary.textContent = "";
      return;
    }
    columns[index].setAttribute("data-on", "");
    const { x, width, height } = layout[index];
    const bucket = data[index];
    const tooltipWidth = Math.min(TIP_W, plot.clientWidth);
    const right = x + width + 8;
    const left = x - 8 - tooltipWidth;
    const tipX = right + tooltipWidth <= plot.clientWidth || left < 0
      ? Math.min(plot.clientWidth - tooltipWidth, right)
      : left;
    place(ring, x - 3, CH - LIFT - height - 3, width + 6, height + LIFT + 7);
    place(tip, tipX, 0, tooltipWidth);
    tip.querySelector(".stb-tip-head").textContent = bucket.label + "  ·  " + format.format(bucket.total) + " 字";
    tip.querySelector("[data-stb-first]").textContent = format.format(bucket.first);
    tip.querySelector("[data-stb-later]").textContent = format.format(bucket.later);
    summary.textContent = columns[index].getAttribute("aria-label");
  }

  function size() {
    if (!data.length || !plot.clientWidth) return;
    /* The gap gives way before bars become too narrow on a small screen. */
    const plotWidth = plot.clientWidth;
    const length = data.length;
    const gap = length > 1 ? Math.max(1, Math.min(6, (plotWidth - 3 * length) / (length - 1))) : 0;
    const pitch = (plotWidth + gap) / length;
    const width = Math.min(32, pitch - gap);
    const scale = (CH - LIFT - SEG_GAP - 6) / Math.max(1, ...data.map(({ total }) => total));
    root.style.setProperty("--stb-r", Math.min(2.5, width / 2) + "px");
    layout = data.map((bucket, index) => {
      const column = columns[index];
      const x = index * pitch + (pitch - gap - width) / 2;
      const first = bucket.first > 0 ? Math.max(2, bucket.first * scale) : 0;
      const later = bucket.later > 0 ? Math.max(2, bucket.later * scale) : 0;
      const separation = first && later ? SEG_GAP : 0;
      column.style.left = x + "px";
      column.style.width = width + "px";
      // Grow in from the baseline and stagger each column after its neighbor.
      column.children[0].style.height = (seen ? first : 0) + "px";
      column.children[1].style.height = (seen ? later : 0) + "px";
      column.children[1].style.bottom = (seen ? LIFT + first + separation : LIFT) + "px";
      return { x, width, height: seen ? first + later + separation : 0 };
    });
    if (active >= 0) show(active);
  }

  function focusColumn(index) {
    columns[focusIndex]?.setAttribute("tabindex", "-1");
    focusIndex = index;
    columns[index]?.setAttribute("tabindex", "0");
  }

  function pick(event) {
    if (!data.length || (event.pointerType !== "mouse" && event.buttons === 0 && event.type !== "pointerdown")) return;
    const bounds = plot.getBoundingClientRect();
    const index = Math.max(0, Math.min(data.length - 1, Math.floor((event.clientX - bounds.left) / bounds.width * data.length)));
    if (index !== active && bounds.width) show(index);
  }

  plot.addEventListener("pointermove", pick);
  plot.addEventListener("pointerdown", pick);
  plot.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse" && !plot.contains(document.activeElement)) show(-1);
  });
  plot.addEventListener("pointercancel", () => show(-1));
  plot.addEventListener("focusin", (event) => {
    const index = columns.indexOf(event.target);
    if (index >= 0) {
      focusColumn(index);
      show(index);
    }
  });
  plot.addEventListener("focusout", (event) => {
    if (!plot.contains(event.relatedTarget)) show(-1);
  });
  plot.addEventListener("keydown", (event) => {
    if (event.key === "Escape") { show(-1); return; }
    const keys = { ArrowLeft: Math.max(0, focusIndex - 1), ArrowRight: Math.min(data.length - 1, focusIndex + 1),
      Home: 0, End: data.length - 1 };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    columns[keys[event.key]]?.focus();
  });
  new ResizeObserver(size).observe(plot);
  if (!seen) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      seen = true;
      size();
      observer.disconnect();
    }, { threshold: .3 });
    observer.observe(root);
  }
  motion.addEventListener("change", () => {
    if (!motion.matches) return;
    seen = true;
    size();
  });

  return function render(series, range) {
    if (series === lastSeries && range === lastRange) return;
    lastSeries = series;
    lastRange = range;
    show(-1);
    root.hidden = !series?.length;
    if (root.hidden) {
      data = [];
      return;
    }
    data = series.map(({ start, first, later }) => ({ ...labels(start, range), first, later, total: first + later }));
    title.textContent = chartCaptions[range];
    while (columns.length > data.length) columns.pop().remove();
    data.forEach((bucket, index) => {
      let column = columns[index];
      if (!column) {
        column = document.createElement("button");
        column.className = "stb-col";
        column.type = "button";
        column.style.setProperty("--i", String(index));
        for (const kind of ["first", "later"]) {
          const segment = document.createElement("span");
          segment.className = "stb-bar";
          segment.dataset.kind = kind;
          segment.setAttribute("aria-hidden", "true");
          column.append(segment);
        }
        plot.insertBefore(column, ring);
        columns.push(column);
      }
      column.tabIndex = -1;
      column.setAttribute("aria-label", bucket.label + "，" + format.format(bucket.total) + " 字，"
        + "新稿首同步 " + format.format(bucket.first) + " 字，后续新增 " + format.format(bucket.later) + " 字");
    });
    focusColumn(data.length - 1);
    axis.firstElementChild.textContent = data[0].short;
    axis.lastElementChild.textContent = data.length > 1 ? data.at(-1).short : "";
    size();
  };
}

/* Eye projection and spring adapted from https://github.com/cabralorenzo/bencho/tree/main/blocks/eye-tracker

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

const pet = document.querySelector("[data-eye-pet]");
const watcher = document.querySelector("[data-eye-tracker]");
const bubble = document.querySelector("[data-eye-bubble]");
const eyes = Array.from(watcher.querySelectorAll("ellipse"));
const motion = matchMedia("(prefers-reduced-motion: no-preference) and (pointer: fine) and (min-width: 40.01rem)");
const follow = 0.65;
const bounce = 1;
const face = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 };
let frame = 0;
let previous = 0;

// 桌宠点击提示词列表（可直接在这里增删台词）
const LINES = [
  "今天打算写点什么？Markdown 和 LaTeX 公式我都准备好了～",
  "按住鼠标到处晃，我眼睛可是会一直跟着你的哦。",
  "写累了的话，可以去逛逛记忆大厅歇一会儿～",
  "公式打着麻烦？试试图片转公式，拍一下就能出 LaTeX。",
  "右上角还能切换春夏秋冬主题，每个季节的小特效都不一样！",
  "别光戳我啦，编辑器点开就能直接写，导出知乎排版也超顺手。",
  "虽然我只是个小方块，但我也在认真盯着你的光标呢。",
  "写完记得保存呀——不过本地草稿也会乖乖帮你留着的。",
  "要是不小心把公式写歪了，实时预览一眼就能看出来哦。",
  "今天的灵感进度条加载到百分之多少啦？"
];

function timeGreeting() {
  const hour = new Date().getHours();
  if (hour < 6) return "这么晚还在折腾吗？注意保护眼睛，早点休息呀。";
  if (hour < 11) return "早安！新的一天，从敲下第一行字开始吧～";
  if (hour < 14) return "午休时间到啦，记得先好好吃饭再继续写哦。";
  if (hour < 18) return "下午容易犯困，喝口水伸个懒腰再接着干吧！";
  return "晚上好！安静的夜里最适合写点长文或整理笔记了。";
}

let deck = [];
let lastLine = "";
let greeted = false;
let streak = 0;
let lastClickAt = 0;
let hideTimer = 0;
let removeTimer = 0;
let blinkTimer = 0;

function pickLine() {
  const now = Date.now();
  streak = now - lastClickAt < 1800 ? streak + 1 : 1;
  lastClickAt = now;

  if (streak === 5) return "诶诶，再戳我就要晕掉啦……";
  if (streak === 10) return "好吧好吧，既然你这么闲，那我就陪你多眨几下眼！";
  if (!greeted) {
    greeted = true;
    return timeGreeting();
  }
  if (!deck.length) {
    deck = LINES.slice();
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    if (deck[deck.length - 1] === lastLine && deck.length > 1) {
      [deck[0], deck[deck.length - 1]] = [deck[deck.length - 1], deck[0]];
    }
  }
  const next = deck.pop();
  lastLine = next;
  return next;
}

function hideBubble() {
  if (!bubble || bubble.hidden) return;
  clearTimeout(hideTimer);
  bubble.classList.remove("is-open");
  clearTimeout(removeTimer);
  removeTimer = setTimeout(() => {
    bubble.hidden = true;
  }, 220);
}

function showBubble(text) {
  if (!bubble) return;
  clearTimeout(hideTimer);
  clearTimeout(removeTimer);
  bubble.textContent = text;
  bubble.hidden = false;
  requestAnimationFrame(() => bubble.classList.add("is-open"));
  hideTimer = setTimeout(hideBubble, 4200);
}

function blinkAndPop() {
  watcher.classList.remove("is-pop");
  void watcher.offsetWidth;
  watcher.classList.add("is-pop");
  clearTimeout(blinkTimer);
  watcher.classList.add("is-blink");
  blinkTimer = setTimeout(() => watcher.classList.remove("is-blink"), 140);
}

function draw() {
  const yaw = Math.asin(Math.max(-0.92, Math.min(0.92, face.x)));
  const pitch = -Math.asin(Math.max(-0.92, Math.min(0.92, face.y)));
  for (const [i, eye] of eyes.entries()) {
    const x = i === 0 ? -0.19 : 0.19;
    const z = Math.sqrt(1 - x * x);
    const horizontal = x * Math.cos(yaw) + z * Math.sin(yaw);
    const turnedZ = z * Math.cos(yaw) - x * Math.sin(yaw);
    const depth = Math.max(0, turnedZ * Math.cos(pitch));
    const size = 5.5 * (0.45 + 0.55 * depth);
    eye.setAttribute("cx", (50 + horizontal * 50).toFixed(2));
    eye.setAttribute("cy", (50 - turnedZ * Math.sin(pitch) * 50).toFixed(2));
    eye.setAttribute("rx", (size * (0.7 + 0.3 * depth)).toFixed(2));
    eye.setAttribute("ry", size.toFixed(2));
  }
}

function tick(now) {
  const dt = previous ? Math.min(2.5, (now - previous) / 16.67) : 1;
  previous = now;
  const damping = 0.34 - bounce * 0.22;
  face.vx += ((face.tx - face.x) * 0.06 - face.vx * damping) * dt;
  face.vy += ((face.ty - face.y) * 0.06 - face.vy * damping) * dt;
  face.x += face.vx * dt;
  face.y += face.vy * dt;
  const settled = Math.hypot(face.tx - face.x, face.ty - face.y, face.vx, face.vy) < 0.003;
  if (settled) {
    Object.assign(face, { x: face.tx, y: face.ty, vx: 0, vy: 0 });
    frame = 0;
    previous = 0;
  } else {
    frame = requestAnimationFrame(tick);
  }
  draw();
}

function aim(x, y) {
  face.tx = x;
  face.ty = y;
  if (!frame && motion.matches && !document.hidden) frame = requestAnimationFrame(tick);
}

function track(event) {
  if (event.pointerType === "touch" || document.hidden || !motion.matches) return;
  const bounds = watcher.getBoundingClientRect();
  const dx = event.clientX - (bounds.left + bounds.width / 2);
  const dy = event.clientY - (bounds.top + bounds.height / 2);
  const distance = Math.hypot(dx, dy) || 1;
  const reach = Math.max(60, Math.min(innerWidth, innerHeight) * 0.28);
  const travel = Math.min(0.85, Math.tanh(distance / reach) * follow * 1.5);
  aim(dx * travel / distance, dy * travel / distance);
}

function reset() {
  cancelAnimationFrame(frame);
  frame = 0;
  previous = 0;
  Object.assign(face, { x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0 });
  draw();
}

watcher.addEventListener("click", (event) => {
  event.stopPropagation();
  blinkAndPop();
  showBubble(pickLine());
});

document.addEventListener("click", (event) => {
  if (pet && !pet.contains(event.target)) hideBubble();
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") hideBubble();
});

window.addEventListener("pointermove", track, { passive: true });
document.documentElement.addEventListener("pointerleave", () => aim(0, 0));
window.addEventListener("blur", () => aim(0, 0));
motion.addEventListener("change", reset);
document.addEventListener("visibilitychange", reset);

import { readLocalWritingCount, readWritingPeriods, syncWritingTotal } from "./writing-stats.js?v=3";

const rangeCaptions = {
  day: "今天同步的新增字数",
  week: "本周同步的新增字数",
  month: "本月同步的新增字数",
  year: "今年同步的新增字数",
  total: "全部已同步的草稿字数",
};

function createRollingCount(output) {
  const flow = output.querySelector("[data-writing-flow]");
  const fallback = output.querySelector("[data-writing-fallback]");
  const accessibleText = output.querySelector("[data-writing-a11y]");
  const formatter = new Intl.NumberFormat("zh-CN");
  let slots = [];

  function makeSlot(symbol) {
    const element = document.createElement("span");
    const numeric = /^[0-9]$/.test(symbol);
    if (!numeric) {
      element.textContent = symbol;
      return { element, symbol };
    }

    element.className = "writing-digit";
    const track = document.createElement("span");
    track.className = "writing-digit-strip";
    for (let digit = 0; digit < 10; digit++) {
      const glyph = document.createElement("span");
      glyph.textContent = digit;
      track.append(glyph);
    }
    element.append(track);
    return { element, track };
  }

  return function render(value) {
    const formatted = value == null ? "—" : formatter.format(value);
    if (fallback.textContent !== formatted) fallback.textContent = formatted;
    const announcement = value == null ? "暂无统计" : `${formatted} 字`;
    if (accessibleText.textContent !== announcement) accessibleText.textContent = announcement;
    if (value == null) {
      flow.hidden = true;
      fallback.hidden = false;
      flow.replaceChildren();
      slots = [];
      return;
    }

    const symbols = Array.from(formatted).reverse();
    const next = symbols.map((symbol, index) => {
      const old = slots[index];
      const numeric = /^[0-9]$/.test(symbol);
      const slot = old && (numeric ? old.track : old.symbol === symbol) ? old : makeSlot(symbol);
      if (slot.track) slot.track.style.setProperty("--writing-digit", symbol);
      return slot;
    });
    // Reuse tracks at the same place value so an interrupted transition can continue.
    const order = next.slice().reverse().map(({ element }) => element);
    const visibleSlots = new Set(order);
    for (const element of Array.from(flow.children)) {
      if (!visibleSlots.has(element)) element.remove();
    }
    order.forEach((element, index) => {
      if (flow.children[index] !== element) flow.insertBefore(element, flow.children[index] ?? null);
    });

    slots = next;
    flow.hidden = false;
    fallback.hidden = true;
  };
}

export function createWritingCard(card) {
  const tabList = card.querySelector("[data-writing-tabs]");
  const tabs = Array.from(tabList.querySelectorAll("[data-writing-range]"));
  const panel = card.querySelector("#writing-stats-panel");
  const caption = card.querySelector("[data-writing-caption]");
  const output = card.querySelector("[data-writing-count]");
  const status = card.querySelector("[data-writing-status]");
  const syncButton = card.querySelector("[data-writing-sync]");
  const retryButton = card.querySelector("[data-writing-retry]");
  const renderCount = createRollingCount(output);

  let client;
  let userId;
  let requestId = 0;
  let activeRequest;
  let activeTab = tabs.find((tab) => tab.dataset.writingRange === "total");
  let periods = null;
  let localTotal = null;

  function renderMetric() {
    const range = activeTab.dataset.writingRange;
    const value = periods?.[range];
    const showLocal = range === "total" && value == null && localTotal != null;
    caption.textContent = showLocal ? "本浏览器的草稿字数"
      : periods && value == null ? "分时统计暂不可用" : rangeCaptions[range];
    renderCount(showLocal ? localTotal : value);
  }

  function select(tab) {
    if (!tab || tab === activeTab) return;
    activeTab = tab;
    for (const option of tabs) {
      const active = option === tab;
      option.setAttribute("aria-selected", String(active));
      option.tabIndex = active ? 0 : -1;
    }
    panel.setAttribute("aria-labelledby", tab.id);
    renderMetric();
  }

  function tabAt(element) {
    const tab = element?.closest("[data-writing-range]");
    return tabs.includes(tab) ? tab : null;
  }

  let press;
  let dragged = false;
  tabList.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0 || !tabAt(event.target)) return;
    press = { id: event.pointerId, x: event.clientX, y: event.clientY };
    dragged = false;
  });
  tabList.addEventListener("pointermove", (event) => {
    if (press?.id !== event.pointerId) return;
    if (!dragged) {
      const distanceX = Math.abs(event.clientX - press.x);
      if (distanceX < 7 || distanceX <= Math.abs(event.clientY - press.y)) return;
      dragged = true;
      tabList.setPointerCapture(event.pointerId);
    }
    select(tabAt(document.elementFromPoint(event.clientX, event.clientY)));
  });
  tabList.addEventListener("pointerup", (event) => {
    if (press?.id !== event.pointerId) return;
    if (dragged && event.pointerType === "mouse") activeTab.focus({ preventScroll: true });
    press = null;
  });
  tabList.addEventListener("pointercancel", () => { press = null; });
  tabList.addEventListener("pointerleave", () => { if (!dragged) press = null; });
  tabList.addEventListener("lostpointercapture", () => { press = null; });
  tabList.addEventListener("click", (event) => {
    if (event.detail === 0 || !dragged) select(tabAt(event.target));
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
    select(tabs[next]);
    tabs[next].focus({ preventScroll: true });
  });

  async function refresh(sync = false) {
    if (!userId) return;
    const id = ++requestId;
    activeRequest?.abort();
    activeRequest = new AbortController();
    const signal = AbortSignal.any([activeRequest.signal, AbortSignal.timeout(12000)]);
    syncButton.disabled = true;
    retryButton.disabled = true;
    status.textContent = sync ? "正在同步本机字数…" : "正在读取写作统计…";
    let result;
    const localCount = readLocalWritingCount(signal).catch((error) => {
      if (sync) throw error;
      return null;
    });
    // A local count can still be displayed when the cloud API is unavailable.
    void localCount.then((count) => {
      if (id !== requestId) return;
      localTotal = count;
      renderMetric();
    }, () => {});

    try {
      if (sync) result = await syncWritingTotal(client, userId, signal, localCount);
      if (id !== requestId) return;
      const next = await readWritingPeriods(client, result?.total, signal);
      if (id !== requestId) return;
      periods = next;
      renderMetric();
      const message = sync ? (result.synced ? "本机字数已同步。" : "此浏览器暂无可同步的草稿。") : "";
      status.textContent = next.day == null ? [message, "分时统计暂不可用。"].filter(Boolean).join(" ") : message;
      retryButton.hidden = next.day != null;
    } catch (error) {
      if (id !== requestId) return;
      retryButton.hidden = false;
      if (result?.synced) {
        periods = { ...periods, total: result.total };
        renderMetric();
        status.textContent = "本机字数已同步，暂时无法刷新分时统计。";
      } else if (error?.code === "PGRST202") {
        status.textContent = "写作统计尚未启用。";
      } else {
        status.textContent = sync ? "本机字数未能同步，请稍后重试。" : "暂时无法读取写作统计。";
      }
    } finally {
      if (id === requestId) {
        syncButton.disabled = false;
        retryButton.disabled = false;
      }
    }
  }

  syncButton.addEventListener("click", () => void refresh(true));
  retryButton.addEventListener("click", () => void refresh());
  window.addEventListener("pageshow", (event) => {
    if (event.persisted && userId && !syncButton.disabled) void refresh();
  });

  return {
    setSession(nextClient, nextUserId) {
      client = nextClient;
      if (userId === nextUserId) return;
      userId = nextUserId;
      activeRequest?.abort();
      const sessionRequest = ++requestId;
      periods = null;
      localTotal = null;
      card.hidden = !userId;
      syncButton.disabled = true;
      retryButton.hidden = true;
      status.textContent = "";
      select(tabs.find((tab) => tab.dataset.writingRange === "total"));
      renderMetric();
      if (userId) {
        // Leave Supabase's auth notification before starting an authenticated query.
        setTimeout(() => {
          if (sessionRequest === requestId) void refresh();
        }, 0);
      }
    },
  };
}

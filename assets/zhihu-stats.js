import { zhihuRequest } from "./zhihu-auth.js?v=2";

function safeZhihuUrl(value) {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const parsed = new URL(value.trim());
    const host = parsed.hostname.toLowerCase();
    if (parsed.protocol === "https:" && (host === "zhihu.com" || host.endsWith(".zhihu.com"))) {
      return parsed.href;
    }
  } catch { /* ignore */ }
  return "";
}

function formatCompact(n) {
  if (typeof n !== "number" || !Number.isFinite(n) || n < 0) return "0";
  if (n >= 10000) return `${(n / 10000).toFixed(1).replace(/\.0$/, "")}万`;
  return String(Math.round(n));
}

export function createZhihuStatsCard(card) {
  if (!card) return { setSession() {} };
  const countNode = card.querySelector("[data-zhihu-stat-count]");
  const likesNode = card.querySelector("[data-zhihu-stat-likes]");
  const favsNode = card.querySelector("[data-zhihu-stat-favs]");
  const listNode = card.querySelector("[data-zhihu-top-list]");
  const statusNode = card.querySelector("[data-zhihu-stats-status]");
  const refreshBtn = card.querySelector("[data-zhihu-stats-refresh]");

  let activeClient = null;
  let activeUserId = null;
  let seq = 0;

  async function load() {
    if (!activeClient || !activeUserId) return;
    const req = ++seq;
    if (refreshBtn) refreshBtn.disabled = true;
    statusNode.textContent = "正在同步知乎公开创作数据…";
    try {
      const { data } = await activeClient.auth.getSession();
      const token = data.session?.access_token;
      if (!token || req !== seq) return;
      const st = await zhihuRequest({ action: "status" }, token);
      if (req !== seq) return;
      if (!st?.connected || !st.dataAvailable) {
        card.hidden = true;
        return;
      }
      if (st.expired) {
        card.hidden = false;
        statusNode.textContent = "知乎授权已过期，重新登录后可更新创作概览。";
        return;
      }
      const seen = new Set();
      const items = [];
      let cursor = undefined;
      let hasMore = false;
      const seenOffsets = new Set();

      const renderStats = (stillLoading) => {
        let likes = 0;
        let favs = 0;
        for (const item of items) {
          if (typeof item?.LikeCount === "number" && Number.isFinite(item.LikeCount)) likes += item.LikeCount;
          if (typeof item?.FavoriteCount === "number" && Number.isFinite(item.FavoriteCount)) favs += item.FavoriteCount;
        }
        countNode.textContent = `${items.length}${hasMore ? "+" : ""}`;
        likesNode.textContent = formatCompact(likes);
        favsNode.textContent = formatCompact(favs);

        listNode.replaceChildren();
        const top = [...items]
          .sort((a, b) => (Number(b?.LikeCount) || 0) - (Number(a?.LikeCount) || 0))
          .slice(0, 5);
        for (let i = 0; i < top.length; i++) {
          const item = top[i];
          const li = document.createElement("li");
          const rank = document.createElement("span");
          rank.className = "zhihu-top-rank";
          rank.textContent = String(i + 1);
          const titleText = (typeof item?.Title === "string" && item.Title.trim()) || "知乎内容";
          const href = safeZhihuUrl(item?.Url);
          let titleEl;
          if (href) {
            titleEl = document.createElement("a");
            titleEl.href = href;
            titleEl.target = "_blank";
            titleEl.rel = "noopener noreferrer";
          } else {
            titleEl = document.createElement("span");
          }
          titleEl.className = "zhihu-top-title";
          titleEl.textContent = titleText;
          const metric = document.createElement("span");
          metric.className = "zhihu-top-likes";
          metric.textContent = `赞 ${formatCompact(item?.LikeCount)}`;
          li.append(rank, titleEl, metric);
          listNode.append(li);
        }
        statusNode.textContent = stillLoading
          ? `已同步 ${items.length} 篇，正在继续读取全部创作…`
          : top.length
            ? "按获赞排序展示前 5 篇代表作"
            : "暂无公开知乎创作内容。";
        card.hidden = false;
      };

      for (let pageIndex = 0; pageIndex < 10; pageIndex++) {
        const payload = { action: "list", kind: "contents", contentType: "all", sortField: "like_count", sortOrder: "desc", limit: 50 };
        if (cursor) payload.offset = cursor;
        const page = await zhihuRequest(payload, token);
        if (req !== seq) return;
        const batch = Array.isArray(page?.items) ? page.items : [];
        const before = items.length;
        for (const item of batch) {
          const key = (typeof item?.Url === "string" && item.Url.trim()) || `${item?.Title || ""}:${item?.CreatedAt || items.length}`;
          if (!seen.has(key)) {
            seen.add(key);
            items.push(item);
          }
        }
        const rawNext = typeof page?.nextOffset === "string" && page.nextOffset.trim() ? page.nextOffset.trim() : null;
        if (!rawNext || seenOffsets.has(rawNext) || (batch.length === 0 && items.length === before)) {
          hasMore = false;
          renderStats(false);
          break;
        }
        seenOffsets.add(rawNext);
        cursor = rawNext;
        hasMore = true;
        renderStats(pageIndex < 9);
      }
      if (hasMore) renderStats(false);
    } catch {
      if (req !== seq) return;
      statusNode.textContent = "暂时无法读取知乎创作统计。";
    } finally {
      if (req === seq && refreshBtn) refreshBtn.disabled = false;
    }
  }

  refreshBtn?.addEventListener("click", () => void load());

  return {
    setSession(client, user) {
      activeClient = client;
      const meta = user?.user_metadata ?? {};
      const isZhihu = Boolean(user?.email?.endsWith("@login.dadealbit.invalid")) || meta.provider === "zhihu" || Boolean(meta.zhihu_name);
      const nextId = user && isZhihu ? user.id : null;
      if (nextId === activeUserId) return;
      activeUserId = nextId;
      seq++;
      if (!activeUserId) {
        card.hidden = true;
        listNode.replaceChildren();
        statusNode.textContent = "";
        return;
      }
      card.hidden = false;
      const cur = seq;
      setTimeout(() => {
        if (cur === seq) void load();
      }, 60);
    },
  };
}

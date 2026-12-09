(() => {
  const root = document.documentElement;
  const theme = document.querySelector('meta[name="theme-color"]');
  const originalColor = theme?.content;
  let timeout;

  function refresh() {
    clearTimeout(timeout);
    const now = new Date();
    const hour = now.getHours();
    const day = hour >= 6 && hour < 18;
    root.toggleAttribute("data-site-daylight", day);
    if (theme) theme.content = day ? "#ffedf4" : originalColor;
    const next = new Date(now);
    next.setHours(day ? 18 : 6, 0, 0, 0);
    if (next <= now) next.setDate(next.getDate() + 1);
    timeout = setTimeout(refresh, next - now);
  }

  refresh();
  window.addEventListener("pageshow", refresh);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refresh();
  });
})();

(() => {
  const root = document.documentElement;
  const theme = document.querySelector('meta[name="theme-color"]');
  const originalColor = theme?.content;
  const hasSeasonalTheme = root.hasAttribute("data-home-season");
  const seasons = ["winter", "spring", "summer", "autumn"];
  const daylightThemeColors = { winter: "#C9DDF3", spring: "#F8C8DA", summer: "#A8DFD0", autumn: "#F5CAA9" };
  let timeout;

  function refresh() {
    clearTimeout(timeout);
    const now = new Date();
    const hour = now.getHours();
    const day = hour >= 6 && hour < 18;
    root.toggleAttribute("data-site-daylight", day);
    const month = now.getMonth();
    const season = seasons[Math.floor(((month + 1) % 12) / 3)];
    if (hasSeasonalTheme && root.dataset.homeSeason !== season) root.dataset.homeSeason = season;
    if (theme) theme.content = day ? (hasSeasonalTheme ? daylightThemeColors[season] : "#ffedf4") : originalColor;
    const next = new Date(now);
    next.setHours(day ? 18 : 6, 0, 0, 0);
    if (next <= now) next.setDate(next.getDate() + 1);
    const nextMonth = new Date(now.getFullYear(), month + 1, 1);
    const nextUpdate = hasSeasonalTheme ? Math.min(next.getTime(), nextMonth.getTime()) : next.getTime();
    timeout = setTimeout(refresh, nextUpdate - now);
  }

  refresh();
  window.addEventListener("pageshow", refresh);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refresh();
  });
})();

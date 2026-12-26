/** biome-ignore-all lint/suspicious/noDocumentCookie: <ignoring extension> */
(() => {
  const match = document.cookie.match(/(?:^|; )watchly-theme=(light|dark)/);
  let theme = match ? match[1] : null;

  if (theme) {
    // Refresh 7-day sliding expiry on every visit
    document.cookie = `watchly-theme=${theme}; path=/; max-age=604800; samesite=lax`;
  } else {
    // First visit with no cookie: follow OS preference
    theme = window.matchMedia("(prefers-color-scheme: light)").matches
      ? "light"
      : "dark";
  }

  document.documentElement.setAttribute("data-theme", theme);
})();

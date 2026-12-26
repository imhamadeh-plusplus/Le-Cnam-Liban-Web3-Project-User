/** biome-ignore-all lint/suspicious/noDocumentCookie: <ignoring extension> */
export type Theme = "light" | "dark";

export const THEME_COOKIE = "watchly-theme";
const SEVEN_DAYS = 60 * 60 * 24 * 7;

export function setThemeCookie(theme: Theme) {
  document.cookie = `${THEME_COOKIE}=${theme}; path=/; max-age=${SEVEN_DAYS}; samesite=lax`;
}

export function applyTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
  setThemeCookie(theme);
}

export function readThemeCookie(): Theme | null {
  const match = document.cookie.match(
    new RegExp(`(?:^|; )${THEME_COOKIE}=(light|dark)`),
  );
  return match ? (match[1] as Theme) : null;
}

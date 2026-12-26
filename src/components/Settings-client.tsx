"use client";

import {
  MoonIcon,
  SlidersHorizontalIcon,
  SunIcon,
} from "@phosphor-icons/react/dist/ssr";
import { useEffect, useState } from "react";
import { applyTheme, readThemeCookie, type Theme } from "@/lib/theme";

export function SettingsClient() {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    const saved = readThemeCookie();
    if (saved) {
      setTheme(saved);
    } else {
      const osLight = window.matchMedia(
        "(prefers-color-scheme: light)",
      ).matches;
      setTheme(osLight ? "light" : "dark");
    }
  }, []);

  function handleThemeChange(next: Theme) {
    setTheme(next);
    applyTheme(next);
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-6 py-8 md:flex-row md:gap-10">
      <aside className="w-full shrink-0 md:w-56">
        <h1 className="px-3 text-xl font-bold tracking-tight text-foreground">
          Settings
        </h1>
        <nav
          aria-label="Settings sections"
          className="mt-4 flex flex-col gap-1"
        >
          <button
            type="button"
            aria-current="page"
            className="flex items-center gap-2.5 rounded-xl border border-accent/30 bg-accent-soft px-3 py-2 text-left text-sm font-semibold text-accent-soft-fg"
          >
            <SlidersHorizontalIcon size={17} />
            <span>Preferences</span>
          </button>
        </nav>
      </aside>

      <section className="min-w-0 flex-1">
        <div className="border-b border-border-subtle pb-4">
          <h2 className="text-lg font-semibold text-foreground">Preferences</h2>
          <p className="mt-1 text-xs text-muted">
            Appearance controls for Watchly.
          </p>
        </div>

        <fieldset className="mt-6 flex items-center justify-between gap-4 rounded-2xl border border-border-subtle bg-surface p-5">
          <legend className="sr-only">Theme preference</legend>
          <div>
            <p className="text-sm font-semibold text-foreground">Theme</p>
            <p className="mt-0.5 text-xs text-muted">
              Switch between dark and light appearance.
            </p>
          </div>

          <div className="inline-flex rounded-full border border-border-subtle bg-canvas p-1">
            <button
              type="button"
              onClick={() => handleThemeChange("dark")}
              aria-pressed={theme === "dark"}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                theme === "dark"
                  ? "bg-accent text-accent-ink"
                  : "text-secondary hover:text-foreground"
              }`}
            >
              <MoonIcon size={14} weight="fill" />
              <span>Dark</span>
            </button>
            <button
              type="button"
              onClick={() => handleThemeChange("light")}
              aria-pressed={theme === "light"}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                theme === "light"
                  ? "bg-accent text-accent-ink"
                  : "text-secondary hover:text-foreground"
              }`}
            >
              <SunIcon size={14} weight="fill" />
              <span>Light</span>
            </button>
          </div>
        </fieldset>
      </section>
    </div>
  );
}

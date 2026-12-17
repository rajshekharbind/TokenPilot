"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

const THEME_KEY = "tokenpilot:theme";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("tokenpilot-theme-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("tokenpilot-theme-change", callback);
  };
}

function getSnapshot(): "dark" | "light" {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") {
      document.documentElement.dataset.theme = saved;
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function getServerSnapshot(): "dark" | "light" {
  return "dark";
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {
      // Ignore storage access errors
    }
    window.dispatchEvent(new Event("tokenpilot-theme-change"));
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
      title={`Switch to ${theme === "dark" ? "light (white)" : "dark"} mode`}
      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-card)] bg-[var(--bg-secondary)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-main)] hover:border-[var(--accent-primary)] transition-colors"
    >
      {theme === "dark" ? (
        <>
          <Sun className="h-3.5 w-3.5 text-[#D6A84B]" aria-hidden="true" />
          <span className="hidden sm:inline">Light</span>
        </>
      ) : (
        <>
          <Moon className="h-3.5 w-3.5 text-[#9A6D16]" aria-hidden="true" />
          <span className="hidden sm:inline">Dark</span>
        </>
      )}
    </button>
  );
}

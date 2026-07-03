"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

type Theme = "light" | "dark";

function getStoredTheme(): Theme {
  if (typeof window === "undefined") {
    return "light";
  }

  return window.localStorage.getItem("inventorybox_theme") === "dark"
    ? "dark"
    : "light";
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(() => getStoredTheme());

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  function switchTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    window.localStorage.setItem("inventorybox_theme", nextTheme);
  }

  return (
    <button
      type="button"
      onClick={switchTheme}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
      className="inline-flex size-10 items-center justify-center rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] text-[var(--app-text)] shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#3381B1] hover:bg-[var(--app-surface-muted)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#3381B1]/25"
    >
      {theme === "dark" ? (
        <Sun className="size-4 text-[#F3BC3C]" aria-hidden="true" />
      ) : (
        <Moon className="size-4 text-[#0C2C5B]" aria-hidden="true" />
      )}
    </button>
  );
}

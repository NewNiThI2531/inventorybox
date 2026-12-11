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
      className="inline-flex size-9 cursor-pointer items-center justify-center rounded border border-[var(--app-border-strong)] bg-[var(--app-surface-soft)] text-[var(--app-text)] transition duration-200 hover:bg-[var(--app-surface-muted)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1A477A]/20"
    >
      {theme === "dark" ? (
        <Sun className="size-4 text-[#F3BC3C]" aria-hidden="true" />
      ) : (
        <Moon className="size-4 text-[#0C2C5B]" aria-hidden="true" />
      )}
    </button>
  );
}

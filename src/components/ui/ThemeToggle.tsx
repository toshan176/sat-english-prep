"use client";

import { useAppTheme } from "@/components/providers/ThemeProvider";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const { theme, setTheme } = useAppTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <div
        className="h-9 min-w-[7.5rem] rounded-lg border border-ink-200 bg-ink-50 dark:border-ink-700 dark:bg-ink-900"
        aria-hidden
      />
    );
  }

  return (
    <div className="flex items-center gap-2">
      <span className="sr-only" id="theme-label">
        Color theme
      </span>
      <select
        aria-labelledby="theme-label"
        value={theme}
        onChange={(e) => setTheme(e.target.value as "light" | "dark" | "system")}
        className="h-9 cursor-pointer rounded-lg border border-ink-200 bg-white px-2 py-1.5 text-sm text-ink-900 shadow-sm outline-none transition hover:border-ink-300 focus-visible:ring-2 focus-visible:ring-accent dark:border-ink-600 dark:bg-ink-900 dark:text-ink-100 dark:hover:border-ink-500"
      >
        <option value="system">System</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </div>
  );
}

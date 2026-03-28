import Link from "next/link";
import type { ReactNode } from "react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const nav = [
  { href: "/", label: "Home" },
  { href: "/practice", label: "Practice" },
  { href: "/test", label: "Mini test" },
  { href: "/review", label: "Review" },
  { href: "/vocab", label: "Vocab" },
];

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-ink-200/80 bg-white/80 backdrop-blur-md dark:border-ink-800/80 dark:bg-ink-950/80">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/" className="group flex items-baseline gap-2">
            <span className="text-lg font-semibold tracking-tight text-ink-950 dark:text-ink-50">
              SAT English Lab
            </span>
            <span className="text-xs font-medium text-ink-400 group-hover:text-accent dark:text-ink-500 dark:group-hover:text-accent-muted">
              Reading & Writing
            </span>
          </Link>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <nav className="flex flex-wrap gap-1 sm:gap-2" aria-label="Main">
              {nav.map((item) => (
                <Link key={item.href} href={item.href} className="ui-nav-link">
                  {item.label}
                </Link>
              ))}
            </nav>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
      <footer className="border-t border-ink-200/60 bg-white/60 py-6 text-center text-xs text-ink-500 dark:border-ink-800/60 dark:bg-ink-950/60 dark:text-ink-400">
        Practice-only mock content — not affiliated with College Board.
      </footer>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useProgress } from "@/components/providers/ProgressProvider";
import { ProgressSummary } from "@/components/ui/ProgressSummary";
import { buildPerformanceSummary } from "@/lib/analytics";
import { heroWelcomeFallback, sessionEncouragement } from "@/lib/encouragement";
import { useEffect, useMemo, useState } from "react";

const tileClass =
  "group ui-card block p-6 transition hover:border-accent hover:shadow-lg dark:hover:border-accent-muted";

export default function HomePage() {
  const { progress, resetProgress } = useProgress();
  const summary = useMemo(() => buildPerformanceSummary(progress), [progress]);
  const [welcome, setWelcome] = useState(heroWelcomeFallback);
  useEffect(() => {
    setWelcome(sessionEncouragement());
  }, []);

  return (
    <div className="space-y-10">
      <section className="ui-hero">
        <p className="text-sm font-medium text-accent-dark dark:text-accent-muted">Welcome back</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink-950 dark:text-ink-50 sm:text-4xl">
          Let&apos;s sharpen Reading &amp; Writing.
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-600 dark:text-ink-300">{welcome}</p>
        <p className="mt-4 text-sm text-ink-500 dark:text-ink-400">
          Pick up where you left off — short sessions beat marathon cramming.
        </p>
      </section>

      <ProgressSummary summary={summary} />

      <section className="grid gap-3 sm:grid-cols-2">
        <Link href="/practice" className={tileClass}>
          <h2 className="text-lg font-semibold text-ink-950 group-hover:text-accent-dark dark:text-ink-50 dark:group-hover:text-accent-muted">
            Quick practice
          </h2>
          <p className="mt-2 text-sm text-ink-600 dark:text-ink-400">One question at a time with instant explanations.</p>
        </Link>
        <Link href="/test" className={tileClass}>
          <h2 className="text-lg font-semibold text-ink-950 group-hover:text-accent-dark dark:text-ink-50 dark:group-hover:text-accent-muted">
            Timed mini test
          </h2>
          <p className="mt-2 text-sm text-ink-600 dark:text-ink-400">10 questions · 12 minutes · score breakdown by skill.</p>
        </Link>
        <Link href="/review" className={tileClass}>
          <h2 className="text-lg font-semibold text-ink-950 group-hover:text-accent-dark dark:text-ink-50 dark:group-hover:text-accent-muted">
            Review mistakes
          </h2>
          <p className="mt-2 text-sm text-ink-600 dark:text-ink-400">Retry misses and track whether you improved.</p>
        </Link>
        <Link href="/vocab" className={tileClass}>
          <h2 className="text-lg font-semibold text-ink-950 group-hover:text-accent-dark dark:text-ink-50 dark:group-hover:text-accent-muted">
            Vocabulary practice
          </h2>
          <p className="mt-2 text-sm text-ink-600 dark:text-ink-400">Words in context plus a quick flashcard review.</p>
        </Link>
        <Link
          href="/practice?focus=weak"
          className="group rounded-2xl border border-dashed border-accent/50 bg-accent/5 p-6 transition hover:border-accent hover:bg-accent/10 dark:border-accent/40 dark:bg-accent/10 dark:hover:bg-accent/15 sm:col-span-2"
        >
          <h2 className="text-lg font-semibold text-accent-dark dark:text-accent-muted">Focus on weak areas</h2>
          <p className="mt-2 text-sm text-ink-600 dark:text-ink-400">
            Uses your recent performance to prioritize question types that need reps.
          </p>
        </Link>
      </section>

      <section className="ui-card flex flex-wrap items-center justify-between gap-3 p-4 text-sm text-ink-600 dark:text-ink-400">
        <span>Progress is stored on this device only (localStorage).</span>
        <button
          type="button"
          onClick={() => {
            if (window.confirm("Reset all progress on this device?")) resetProgress();
          }}
          className="rounded-lg border border-ink-200 px-3 py-1.5 font-medium text-ink-700 hover:bg-ink-50 dark:border-ink-600 dark:text-ink-200 dark:hover:bg-ink-800"
        >
          Reset progress
        </button>
      </section>
    </div>
  );
}

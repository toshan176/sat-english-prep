import type { PerformanceSummary } from "@/lib/analytics";

interface ProgressSummaryProps {
  summary: PerformanceSummary;
}

function Bar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs font-medium text-ink-600 dark:text-ink-400">
        <span>{label}</span>
        <span>{value}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-ink-100 dark:bg-ink-800">
        <div
          className="h-full rounded-full bg-gradient-to-r from-accent to-accent-muted transition-all"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

export function ProgressSummary({ summary }: ProgressSummaryProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="ui-card p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-400 dark:text-ink-500">Overall</p>
        <p className="mt-1 text-3xl font-semibold text-ink-950 dark:text-ink-50">{summary.overallAccuracy}%</p>
        <p className="text-sm text-ink-500 dark:text-ink-400">accuracy across everything you&apos;ve tried</p>
        <p className="mt-3 text-sm text-ink-600 dark:text-ink-300">
          <span className="font-semibold text-ink-900 dark:text-ink-100">{summary.totalAttempted}</span> questions
          attempted
        </p>
      </div>
      <div className="ui-card p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-400 dark:text-ink-500">Streak</p>
        <p className="mt-1 text-3xl font-semibold text-ink-950 dark:text-ink-50">{summary.streak}</p>
        <p className="text-sm text-ink-500 dark:text-ink-400">
          day{summary.streak === 1 ? "" : "s"} practicing in a row
        </p>
        <p className="mt-3 text-xs text-ink-400 dark:text-ink-500">Practice any day to keep it growing.</p>
      </div>
      <div className="ui-card p-5 sm:col-span-2">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-ink-400 dark:text-ink-500">By area</p>
        <div className="grid gap-4 sm:grid-cols-3">
          <Bar label="Grammar" value={summary.grammarAccuracy} />
          <Bar label="Reading" value={summary.readingAccuracy} />
          <Bar label="Vocab" value={summary.vocabAccuracy} />
        </div>
      </div>
    </div>
  );
}

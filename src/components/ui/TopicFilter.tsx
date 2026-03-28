"use client";

import type { QuestionTopicBucket } from "@/types/question";

const topics: { id: QuestionTopicBucket; label: string; hint: string }[] = [
  { id: "grammar", label: "Grammar & conventions", hint: "rules, boundaries, agreement" },
  { id: "reading", label: "Reading & revision", hint: "passages, rhetoric" },
  { id: "vocab", label: "Vocabulary in context", hint: "meaning from clues" },
];

interface TopicFilterProps {
  /** Empty set = all topics */
  selected: Set<QuestionTopicBucket>;
  onChange: (next: Set<QuestionTopicBucket>) => void;
}

export function TopicFilter({ selected, onChange }: TopicFilterProps) {
  const allTopics = selected.size === 0;

  const toggle = (id: QuestionTopicBucket) => {
    if (selected.size === 0) {
      onChange(new Set([id]));
      return;
    }
    const next = new Set(selected);
    if (next.has(id)) {
      next.delete(id);
      onChange(next.size === 0 ? new Set() : next);
    } else {
      next.add(id);
      onChange(next);
    }
  };

  const selectAll = () => onChange(new Set());

  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium text-ink-700 dark:text-ink-300">Topics</legend>
      <button
        type="button"
        onClick={selectAll}
        className="mb-1 text-xs font-medium text-accent hover:underline dark:text-accent-muted"
      >
        Use all topics
      </button>
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        {topics.map((t) => {
          const active = allTopics || selected.has(t.id);
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => toggle(t.id)}
              className={
                active
                  ? "flex flex-1 flex-col rounded-xl border-2 border-accent bg-accent/10 px-3 py-2 text-left sm:min-w-[140px] dark:bg-accent/15"
                  : "flex flex-1 flex-col rounded-xl border border-ink-200 bg-white px-3 py-2 text-left opacity-60 sm:min-w-[140px] dark:border-ink-600 dark:bg-ink-900"
              }
            >
              <span className="text-sm font-semibold text-ink-900 dark:text-ink-100">{t.label}</span>
              <span className="text-xs text-ink-500 dark:text-ink-400">{t.hint}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

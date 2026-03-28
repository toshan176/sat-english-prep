"use client";

import type { QuestionDifficulty } from "@/types/question";

export type DifficultyFilterValue = QuestionDifficulty | "mixed";

const options: { value: DifficultyFilterValue; label: string }[] = [
  { value: "mixed", label: "Mixed" },
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
];

interface DifficultySelectorProps {
  value: DifficultyFilterValue;
  onChange: (v: DifficultyFilterValue) => void;
  id?: string;
}

export function DifficultySelector({ value, onChange, id }: DifficultySelectorProps) {
  return (
    <fieldset id={id} className="space-y-2">
      <legend className="text-sm font-medium text-ink-700 dark:text-ink-300">Difficulty</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const active = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              className={
                active
                  ? "rounded-full bg-ink-900 px-3 py-1.5 text-sm font-medium text-white shadow-sm dark:bg-ink-100 dark:text-ink-950"
                  : "rounded-full border border-ink-200 bg-white px-3 py-1.5 text-sm font-medium text-ink-600 transition hover:border-ink-300 hover:text-ink-900 dark:border-ink-600 dark:bg-ink-900 dark:text-ink-300 dark:hover:border-ink-500 dark:hover:text-white"
              }
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

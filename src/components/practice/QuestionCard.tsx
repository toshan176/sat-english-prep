"use client";

import type { EnglishQuestion } from "@/types/question";
import { ENGLISH_QUESTION_TYPE_LABELS } from "@/types/question";
import { PassagePanel } from "@/components/ui/PassagePanel";

type Confidence = "low" | "medium" | "high";

interface QuestionCardProps {
  question: EnglishQuestion;
  index: number;
  total: number;
  selectedId: string | null;
  onSelect: (id: string) => void;
  revealed: boolean;
  onCheck: () => void;
  onNext: () => void;
  confidence: Confidence | null;
  onConfidence: (c: Confidence) => void;
  encouragement?: string;
}

export function QuestionCard({
  question,
  index,
  total,
  selectedId,
  onSelect,
  revealed,
  onCheck,
  onNext,
  confidence,
  onConfidence,
  encouragement,
}: QuestionCardProps) {
  const canCheck = Boolean(selectedId && confidence);

  return (
    <article className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-ink-900 px-2.5 py-0.5 text-xs font-semibold text-white dark:bg-ink-100 dark:text-ink-950">
            {index + 1} / {total}
          </span>
          <span className="rounded-full bg-ink-100 px-2.5 py-0.5 text-xs font-medium text-ink-700 dark:bg-ink-800 dark:text-ink-200">
            {ENGLISH_QUESTION_TYPE_LABELS[question.type]}
          </span>
          <span className="rounded-full border border-ink-200 px-2.5 py-0.5 text-xs font-medium capitalize text-ink-600 dark:border-ink-600 dark:text-ink-300">
            {question.difficulty}
          </span>
        </div>
      </header>

      <PassagePanel question={question} />

      <div className="ui-card p-5">
        <p className="text-base font-medium leading-relaxed text-ink-950 dark:text-ink-50 sm:text-lg">{question.prompt}</p>

        <ul className="mt-4 space-y-2" role="listbox" aria-label="Answer choices">
          {question.choices.map((c) => {
            const selected = selectedId === c.id;
            const isCorrect = c.id === question.correctAnswer;
            let choiceClass =
              "w-full rounded-xl border px-4 py-3 text-left text-sm transition sm:text-base ";
            if (!revealed) {
              choiceClass += selected
                ? "border-accent bg-accent/10 ring-2 ring-accent/30 dark:bg-accent/20"
                : "border-ink-200 hover:border-ink-300 hover:bg-ink-50 dark:border-ink-600 dark:hover:border-ink-500 dark:hover:bg-ink-800/50";
            } else {
              if (isCorrect)
                choiceClass +=
                  "border-success bg-green-50 text-ink-900 dark:border-green-600 dark:bg-green-950/40 dark:text-green-50";
              else if (selected && !isCorrect)
                choiceClass +=
                  "border-danger bg-red-50 text-ink-900 dark:border-red-600 dark:bg-red-950/40 dark:text-red-50";
              else
                choiceClass +=
                  "border-ink-100 text-ink-500 dark:border-ink-700 dark:bg-ink-900/50 dark:text-ink-500";
            }

            return (
              <li key={c.id}>
                <button
                  type="button"
                  disabled={revealed}
                  onClick={() => onSelect(c.id)}
                  className={choiceClass}
                >
                  <span className="font-semibold text-accent-dark dark:text-accent-muted">{c.id}.</span>{" "}
                  <span className="text-ink-800 dark:text-ink-200">{c.label}</span>
                </button>
              </li>
            );
          })}
        </ul>

        {!revealed ? (
          <div className="mt-5 space-y-3 border-t border-ink-100 pt-4 dark:border-ink-700">
            <p className="text-sm font-medium text-ink-700 dark:text-ink-300">How sure are you?</p>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["low", "Still guessing"],
                  ["medium", "Pretty sure"],
                  ["high", "Very sure"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => onConfidence(key)}
                  className={
                    confidence === key
                      ? "rounded-full bg-ink-900 px-3 py-1.5 text-xs font-semibold text-white dark:bg-ink-100 dark:text-ink-950"
                      : "rounded-full border border-ink-200 px-3 py-1.5 text-xs font-medium text-ink-600 hover:bg-ink-50 dark:border-ink-600 dark:text-ink-300 dark:hover:bg-ink-800"
                  }
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              type="button"
              disabled={!canCheck}
              onClick={onCheck}
              className="mt-2 w-full rounded-xl bg-accent py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-accent-dark disabled:cursor-not-allowed disabled:bg-ink-300 dark:disabled:bg-ink-700"
            >
              Check answer
            </button>
          </div>
        ) : (
          <div className="mt-5 space-y-3 border-t border-ink-100 pt-4 dark:border-ink-700">
            {encouragement ? (
              <p className="rounded-xl bg-ink-50 px-3 py-2 text-sm font-medium text-ink-800 dark:bg-ink-800/60 dark:text-ink-100">
                {encouragement}
              </p>
            ) : null}
            <div className="rounded-xl bg-ink-50 p-4 dark:bg-ink-800/40">
              <p className="text-xs font-semibold uppercase text-ink-500 dark:text-ink-400">
                Why it&apos;s right / what to remember
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-800 dark:text-ink-200">{question.explanation}</p>
              <p className="mt-3 text-sm text-ink-600 dark:text-ink-400">
                <span className="font-semibold text-ink-800 dark:text-ink-200">Quick tip: </span>
                {question.secondaryTip}
              </p>
            </div>
            <div className="rounded-xl border border-ink-200 p-4 text-sm text-ink-700 dark:border-ink-600 dark:bg-ink-900/30 dark:text-ink-300">
              <p className="font-semibold text-ink-900 dark:text-ink-100">Why other answers are weaker</p>
              <ul className="mt-2 list-inside list-disc space-y-1">
                {question.choices
                  .filter((c) => c.id !== question.correctAnswer)
                  .map((c) => (
                    <li key={c.id}>
                      <span className="font-medium">{c.id}:</span> doesn&apos;t match the rule or evidence as
                      cleanly as the correct choice.
                    </li>
                  ))}
              </ul>
            </div>
            <button
              type="button"
              onClick={onNext}
              className="w-full rounded-xl bg-ink-900 py-3 text-sm font-semibold text-white hover:bg-ink-800 dark:bg-ink-100 dark:text-ink-950 dark:hover:bg-white"
            >
              Next question
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

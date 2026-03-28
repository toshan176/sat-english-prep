import type { EnglishQuestion } from "@/types/question";

interface PassagePanelProps {
  question: EnglishQuestion;
}

export function PassagePanel({ question }: PassagePanelProps) {
  if (!question.passage) return null;

  const sentences = question.passage.split("\n").map((s) => s.trim()).filter(Boolean);
  const hi = question.highlightedSentenceIndex;

  return (
    <section aria-label="Passage" className="ui-card p-5">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-ink-400 dark:text-ink-500">Passage</p>
      <div className="space-y-3 text-[15px] leading-relaxed text-ink-800 dark:text-ink-200 sm:text-base sm:leading-8">
        {sentences.map((line, i) => {
          const highlighted = hi !== undefined && hi === i;
          return (
            <p
              key={i}
              className={
                highlighted
                  ? "rounded-lg border-l-4 border-accent bg-accent/10 px-3 py-2 font-medium text-ink-950 dark:bg-accent/20 dark:text-ink-50"
                  : "px-1"
              }
            >
              {highlighted ? (
                <span className="text-xs font-semibold uppercase text-accent-dark dark:text-accent-muted">
                  Test sentence —{" "}
                </span>
              ) : null}
              {line}
            </p>
          );
        })}
      </div>
    </section>
  );
}

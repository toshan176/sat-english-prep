"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useMemo, useRef, useState } from "react";
import { useProgress } from "@/components/providers/ProgressProvider";
import { QuestionCard } from "@/components/practice/QuestionCard";
import { DifficultySelector, type DifficultyFilterValue } from "@/components/ui/DifficultySelector";
import { TopicFilter } from "@/components/ui/TopicFilter";
import { afterAnswerMessage } from "@/lib/encouragement";
import { recommendedFocus } from "@/lib/analytics";
import { getAllQuestions } from "@/lib/questionsRegistry";
import { buildPracticeQueue } from "@/lib/practiceSession";
import type { QuestionTopicBucket } from "@/types/question";

function PracticeInner() {
  const searchParams = useSearchParams();
  const focusWeak = searchParams.get("focus") === "weak";

  const { progress, recordAnswer, addSession } = useProgress();
  const all = useMemo(() => getAllQuestions(), []);

  const [topics, setTopics] = useState<Set<QuestionTopicBucket>>(new Set());
  const [difficulty, setDifficulty] = useState<DifficultyFilterValue>("mixed");
  const [queue, setQueue] = useState(() =>
    buildPracticeQueue(all, new Set(), "mixed", focusWeak, progress),
  );
  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<"low" | "medium" | "high" | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [encouragement, setEncouragement] = useState<string | undefined>();
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const sessionCorrectRef = useRef(0);
  const [done, setDone] = useState(false);

  const current = queue[index];
  const total = queue.length;

  const rebuildQueue = useCallback(() => {
    setQueue(buildPracticeQueue(all, topics, difficulty, focusWeak, progress));
    setIndex(0);
    setSelectedId(null);
    setConfidence(null);
    setRevealed(false);
    setEncouragement(undefined);
    setSessionCorrect(0);
    sessionCorrectRef.current = 0;
    setDone(false);
  }, [all, topics, difficulty, focusWeak, progress]);

  const handleCheck = () => {
    if (!current || !selectedId || !confidence) return;
    const correct = selectedId === current.correctAnswer;
    recordAnswer(current, correct);
    setEncouragement(afterAnswerMessage(correct, current.topic));
    setRevealed(true);
    if (correct) {
      sessionCorrectRef.current += 1;
      setSessionCorrect((c) => c + 1);
    }
  };

  const handleNext = () => {
    if (index + 1 >= queue.length) {
      addSession({
        id: crypto.randomUUID(),
        mode: "practice",
        at: new Date().toISOString(),
        correct: sessionCorrectRef.current,
        total: queue.length,
      });
      setDone(true);
      return;
    }
    setIndex((i) => i + 1);
    setSelectedId(null);
    setConfidence(null);
    setRevealed(false);
    setEncouragement(undefined);
  };

  if (done) {
    const tip = recommendedFocus(progress.typeStats);
    return (
      <div className="mx-auto max-w-xl space-y-6 text-center">
        <h1 className="text-2xl font-semibold text-ink-950 dark:text-ink-50">Session complete</h1>
        <p className="text-ink-600 dark:text-ink-400">
          You got{" "}
          <span className="font-semibold text-ink-900 dark:text-ink-100">
            {sessionCorrect}/{queue.length}
          </span>{" "}
          correct this set.
        </p>
        <div className="ui-card-muted p-4 text-left text-sm text-ink-700 dark:text-ink-300">
          <p className="font-semibold text-ink-900 dark:text-ink-100">Study tip</p>
          <p className="mt-2">{tip}</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={rebuildQueue}
            className="rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-white"
          >
            New practice set
          </button>
          <Link
            href="/"
            className="rounded-xl border border-ink-200 px-5 py-3 text-sm font-semibold text-ink-800 dark:border-ink-600 dark:text-ink-200"
          >
            Back home
          </Link>
        </div>
      </div>
    );
  }

  if (!current) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold text-ink-950 dark:text-ink-50">Practice</h1>
        <p className="text-ink-600 dark:text-ink-400">No questions match your filters. Try including more topics.</p>
        <button type="button" onClick={rebuildQueue} className="text-accent-dark underline dark:text-accent-muted">
          Reset filters
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="no-print flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink-950 dark:text-ink-50">Quick practice</h1>
          {focusWeak ? (
            <p className="mt-1 text-sm text-accent-dark dark:text-accent-muted">
              Weak-area focus is on — we&apos;re weighting your stats.
            </p>
          ) : (
            <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">Instant feedback, teen-friendly explanations.</p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={rebuildQueue}
            className="rounded-xl border border-ink-200 px-4 py-2 text-sm font-medium text-ink-800 hover:bg-ink-50 dark:border-ink-600 dark:text-ink-200 dark:hover:bg-ink-800"
          >
            New shuffled set
          </button>
          <Link
            href="/"
            className="rounded-xl px-4 py-2 text-sm font-medium text-accent hover:underline dark:text-accent-muted"
          >
            Home
          </Link>
        </div>
      </div>

      <div className="no-print ui-card grid gap-6 p-5 lg:grid-cols-2">
        <TopicFilter selected={topics} onChange={setTopics} />
        <DifficultySelector value={difficulty} onChange={setDifficulty} />
        <div className="lg:col-span-2">
          <button
            type="button"
            onClick={rebuildQueue}
            className="rounded-xl bg-ink-900 px-4 py-2 text-sm font-semibold text-white hover:bg-ink-800 dark:bg-ink-100 dark:text-ink-950 dark:hover:bg-white"
          >
            Apply filters &amp; new set
          </button>
        </div>
      </div>

      <QuestionCard
        question={current}
        index={index}
        total={total}
        selectedId={selectedId}
        onSelect={setSelectedId}
        revealed={revealed}
        onCheck={handleCheck}
        onNext={handleNext}
        confidence={confidence}
        onConfidence={setConfidence}
        encouragement={encouragement}
      />
    </div>
  );
}

export default function PracticePage() {
  return (
    <Suspense
      fallback={<p className="ui-card p-8 text-ink-600 dark:text-ink-400">Loading practice…</p>}
    >
      <PracticeInner />
    </Suspense>
  );
}

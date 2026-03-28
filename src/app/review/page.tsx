"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useProgress } from "@/components/providers/ProgressProvider";
import { QuestionCard } from "@/components/practice/QuestionCard";
import { afterAnswerMessage } from "@/lib/encouragement";
import { getQuestionsByIds } from "@/lib/questionsRegistry";
import { shuffle } from "@/lib/questionFilters";
import type { EnglishQuestion } from "@/types/question";

export default function ReviewPage() {
  const { progress, recordAnswer, recordReview, addSession } = useProgress();
  const missedIds = progress.missedQuestionIds;

  const [queue, setQueue] = useState<EnglishQuestion[]>([]);

  useEffect(() => {
    if (missedIds.length === 0) return;
    setQueue((prev) => (prev.length > 0 ? prev : shuffle(getQuestionsByIds(missedIds))));
  }, [missedIds]);

  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<"low" | "medium" | "high" | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [encouragement, setEncouragement] = useState<string | undefined>();
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const sessionCorrectRef = useRef(0);
  const [done, setDone] = useState(false);

  const current = queue[index];

  const handleCheck = () => {
    if (!current || !selectedId || !confidence) return;
    const correct = selectedId === current.correctAnswer;
    recordAnswer(current, correct);
    recordReview(current.id, correct);
    setEncouragement(afterAnswerMessage(correct, current.topic));
    setRevealed(true);
    if (correct) {
      sessionCorrectRef.current += 1;
      setSessionCorrect((n) => n + 1);
    }
  };

  const handleNext = () => {
    if (!current) return;
    if (index + 1 >= queue.length) {
      addSession({
        id: crypto.randomUUID(),
        mode: "review",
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

  if (missedIds.length === 0 && queue.length === 0) {
    return (
      <div className="ui-card space-y-4 p-8 text-center">
        <h1 className="text-2xl font-semibold text-ink-950 dark:text-ink-50">Nothing to review yet</h1>
        <p className="text-ink-600 dark:text-ink-400">Missed questions from practice will show up here automatically.</p>
        <Link href="/practice" className="inline-block rounded-xl bg-accent px-5 py-2 text-sm font-semibold text-white">
          Go practice
        </Link>
      </div>
    );
  }

  if (done) {
    const improvedInQueue = queue.some((q) => progress.missedDetails[q.id]?.improved);
    return (
      <div className="mx-auto max-w-lg space-y-4 text-center">
        <h1 className="text-2xl font-semibold text-ink-950 dark:text-ink-50">Review round complete</h1>
        <p className="text-ink-600 dark:text-ink-400">
          You answered{" "}
          <span className="font-semibold text-ink-900 dark:text-ink-100">{sessionCorrect}</span> correctly in this review
          pass.
        </p>
        <p className="text-sm text-ink-500 dark:text-ink-400">
          {improvedInQueue
            ? "You’re improving — clearing a miss counts. Run review again to keep shrinking the list."
            : "Keep going; second tries are how patterns stick."}
        </p>
        <Link
          href="/"
          className="inline-block rounded-xl border border-ink-200 px-5 py-2 text-sm font-semibold dark:border-ink-600 dark:text-ink-200"
        >
          Home
        </Link>
      </div>
    );
  }

  if (!current) {
    return <p className="text-ink-600 dark:text-ink-400">Loading review…</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-ink-950 dark:text-ink-50">Review mistakes</h1>
        <p className="text-sm text-ink-500 dark:text-ink-400">
          {queue.length} question{queue.length === 1 ? "" : "s"} in this round · retry for credit
        </p>
      </div>
      <QuestionCard
        question={current}
        index={index}
        total={queue.length}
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

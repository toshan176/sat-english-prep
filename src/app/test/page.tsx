"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useProgress } from "@/components/providers/ProgressProvider";
import { PassagePanel } from "@/components/ui/PassagePanel";
import { ResultsModal } from "@/components/ui/ResultsModal";
import { Timer } from "@/components/ui/Timer";
import { ENGLISH_QUESTION_TYPE_LABELS } from "@/types/question";
import type { EnglishQuestionType } from "@/types/question";
import { getAllQuestions } from "@/lib/questionsRegistry";
import { buildTestQueue, MINI_TEST_QUESTIONS, MINI_TEST_SECONDS } from "@/lib/practiceSession";
import { typeBreakdown, accuracyPercent, recommendedFocus } from "@/lib/analytics";
import type { TopicStats } from "@/types/progress";

export default function TestPage() {
  const { progress, recordAnswersBatch, addSession } = useProgress();
  const all = useMemo(() => getAllQuestions(), []);

  const [queue] = useState(() => buildTestQueue(all, MINI_TEST_QUESTIONS));
  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [running, setRunning] = useState(true);
  const [finished, setFinished] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [finalAnswers, setFinalAnswers] = useState<Record<string, string> | null>(null);

  const current = queue[index];

  const expireRef = useRef({ answers, current, selectedId, finished });
  useEffect(() => {
    expireRef.current = { answers, current, selectedId, finished };
  });

  const finalize = useCallback(
    (map: Record<string, string>) => {
      const batch = queue.map((q) => ({
        question: q,
        correct: map[q.id] === q.correctAnswer,
      }));
      recordAnswersBatch(batch);
      const correctCount = batch.filter((b) => b.correct).length;
      addSession({
        id: crypto.randomUUID(),
        mode: "test",
        at: new Date().toISOString(),
        correct: correctCount,
        total: queue.length,
        durationSeconds: MINI_TEST_SECONDS,
      });
      setFinalAnswers(map);
      setRunning(false);
      setFinished(true);
      setShowModal(true);
    },
    [queue, recordAnswersBatch, addSession],
  );

  const handleNext = () => {
    if (!current || !selectedId) return;
    const merged = { ...answers, [current.id]: selectedId };
    setAnswers(merged);
    if (index + 1 >= queue.length) {
      finalize(merged);
      return;
    }
    setIndex((i) => i + 1);
    setSelectedId(null);
  };

  const handleExpire = useCallback(() => {
    const { answers: a, current: c, selectedId: s, finished: f } = expireRef.current;
    if (f) return;
    const merged = { ...a };
    if (c && s) merged[c.id] = s;
    finalize(merged);
  }, [finalize]);

  const score = useMemo(() => {
    if (!finalAnswers) return { correct: 0, total: queue.length };
    let c = 0;
    for (const q of queue) {
      if (finalAnswers[q.id] === q.correctAnswer) c += 1;
    }
    return { correct: c, total: queue.length };
  }, [queue, finalAnswers]);

  const rows = useMemo(() => {
    if (!finalAnswers) return [];
    const scratch: Partial<Record<EnglishQuestionType, TopicStats>> = {};
    for (const q of queue) {
      const pick = finalAnswers[q.id];
      const ok = Boolean(pick) && pick === q.correctAnswer;
      const prev = scratch[q.type] ?? { attempted: 0, correct: 0 };
      scratch[q.type] = {
        attempted: prev.attempted + 1,
        correct: prev.correct + (ok ? 1 : 0),
      };
    }
    return typeBreakdown(scratch);
  }, [queue, finalAnswers]);

  if (!current && !finished) {
    return <p className="text-ink-600 dark:text-ink-400">No questions available.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink-950 dark:text-ink-50">Timed mini test</h1>
          <p className="text-sm text-ink-500 dark:text-ink-400">{MINI_TEST_QUESTIONS} questions · 12 minutes · mixed skills</p>
        </div>
        <Timer initialSeconds={MINI_TEST_SECONDS} running={running && !finished} onExpire={handleExpire} />
      </div>

      {!finished && current ? (
        <div className="space-y-6">
          <div className="flex items-center gap-2 text-sm text-ink-500 dark:text-ink-400">
            <span className="rounded-full bg-ink-900 px-2 py-0.5 text-xs font-semibold text-white dark:bg-ink-100 dark:text-ink-950">
              {index + 1}/{queue.length}
            </span>
            <span>{ENGLISH_QUESTION_TYPE_LABELS[current.type]}</span>
          </div>
          <PassagePanel question={current} />
          <div className="ui-card p-5">
            <p className="text-base font-medium text-ink-950 dark:text-ink-50 sm:text-lg">{current.prompt}</p>
            <ul className="mt-4 space-y-2">
              {current.choices.map((c) => {
                const selected = selectedId === c.id;
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(c.id)}
                      className={
                        selected
                          ? "w-full rounded-xl border-2 border-accent bg-accent/10 px-4 py-3 text-left text-sm ring-2 ring-accent/20 dark:bg-accent/20 sm:text-base"
                          : "w-full rounded-xl border border-ink-200 px-4 py-3 text-left text-sm hover:bg-ink-50 dark:border-ink-600 dark:hover:bg-ink-800/50 sm:text-base"
                      }
                    >
                      <span className="font-semibold text-accent-dark dark:text-accent-muted">{c.id}.</span> {c.label}
                    </button>
                  </li>
                );
              })}
            </ul>
            <button
              type="button"
              disabled={!selectedId}
              onClick={handleNext}
              className="mt-6 w-full rounded-xl bg-ink-900 py-3 text-sm font-semibold text-white disabled:bg-ink-300 dark:bg-ink-100 dark:text-ink-950 dark:disabled:bg-ink-700"
            >
              {index + 1 >= queue.length ? "Finish" : "Next question"}
            </button>
          </div>
        </div>
      ) : null}

      {finished && finalAnswers ? (
        <p className="text-sm text-ink-600 dark:text-ink-400">
          Test complete.{" "}
          <button
            type="button"
            className="font-medium text-accent underline dark:text-accent-muted"
            onClick={() => setShowModal(true)}
          >
            Open results
          </button>
        </p>
      ) : null}

      <ResultsModal
        open={showModal}
        title="Mini test results"
        onClose={() => setShowModal(false)}
        footer={
          <div className="no-print flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-xl border border-ink-200 px-4 py-2 text-sm font-semibold text-ink-800 dark:border-ink-600 dark:text-ink-200"
            >
              Print summary
            </button>
            <Link
              href="/practice"
              className="rounded-xl bg-accent px-4 py-2 text-center text-sm font-semibold text-white dark:text-white"
            >
              Review in practice mode
            </Link>
          </div>
        }
      >
        <div id="print-summary" className="space-y-4">
          <p className="text-lg font-semibold text-ink-950 dark:text-ink-50">
            Score: {score.correct}/{score.total} ({accuracyPercent(score.correct, score.total)}%)
          </p>
          <p className="dark:text-ink-300">{recommendedFocus(progress.typeStats)}</p>
          <div>
            <p className="mb-2 font-semibold text-ink-900 dark:text-ink-100">By skill area</p>
            <ul className="space-y-2">
              {rows.map((r) => (
                <li
                  key={r.type}
                  className="flex justify-between rounded-lg bg-ink-50 px-3 py-2 text-sm dark:bg-ink-800/50"
                >
                  <span>{r.label}</span>
                  <span className="font-medium">
                    {r.correct}/{r.attempted} ({r.accuracy}%)
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </ResultsModal>
    </div>
  );
}

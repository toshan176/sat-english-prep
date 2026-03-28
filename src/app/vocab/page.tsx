"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { useProgress } from "@/components/providers/ProgressProvider";
import { QuestionCard } from "@/components/practice/QuestionCard";
import { afterAnswerMessage } from "@/lib/encouragement";
import { getAllQuestions } from "@/lib/questionsRegistry";
import { filterQuestions, shuffle } from "@/lib/questionFilters";

const VOCAB_SESSION = 8;

export default function VocabPage() {
  const { recordAnswer, addSession } = useProgress();
  const all = useMemo(() => getAllQuestions(), []);
  const [queue, setQueue] = useState(() =>
    shuffle(filterQuestions(all, { types: ["vocab_context"], mixedDifficulty: true })).slice(0, VOCAB_SESSION),
  );

  const [mode, setMode] = useState<"practice" | "cards">("practice");
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<"low" | "medium" | "high" | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [encouragement, setEncouragement] = useState<string | undefined>();
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const sessionCorrectRef = useRef(0);
  const [done, setDone] = useState(false);

  const current = queue[index];
  const cardQ = queue[cardIndex];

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
    if (!current) return;
    if (index + 1 >= queue.length) {
      addSession({
        id: crypto.randomUUID(),
        mode: "vocab",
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

  if (queue.length === 0) {
    return <p className="text-ink-600 dark:text-ink-400">No vocabulary items found.</p>;
  }

  if (done && mode === "practice") {
    return (
      <div className="mx-auto max-w-lg space-y-4 text-center">
        <h1 className="text-2xl font-semibold text-ink-950 dark:text-ink-50">Vocab set complete</h1>
        <p className="text-ink-600 dark:text-ink-400">
          Score:{" "}
          <span className="font-semibold text-ink-900 dark:text-ink-100">
            {sessionCorrect}/{queue.length}
          </span>
        </p>
        <button
          type="button"
          onClick={() => {
            setQueue(
              shuffle(filterQuestions(all, { types: ["vocab_context"], mixedDifficulty: true })).slice(
                0,
                VOCAB_SESSION,
              ),
            );
            setDone(false);
            setIndex(0);
            setSessionCorrect(0);
            sessionCorrectRef.current = 0;
            setSelectedId(null);
            setConfidence(null);
            setRevealed(false);
          }}
          className="rounded-xl bg-accent px-5 py-2 text-sm font-semibold text-white"
        >
          Another set
        </button>
        <div>
          <Link href="/" className="text-sm text-accent underline dark:text-accent-muted">
            Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink-950 dark:text-ink-50">Vocabulary in context</h1>
          <p className="text-sm text-ink-500 dark:text-ink-400">Meaning from clues — not memorized definitions only.</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setMode("practice")}
            className={
              mode === "practice"
                ? "rounded-full bg-ink-900 px-4 py-2 text-xs font-semibold text-white dark:bg-ink-100 dark:text-ink-950"
                : "rounded-full border border-ink-200 px-4 py-2 text-xs font-medium text-ink-600 dark:border-ink-600 dark:text-ink-300"
            }
          >
            Multiple choice
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("cards");
              setCardIndex(0);
              setFlipped(false);
            }}
            className={
              mode === "cards"
                ? "rounded-full bg-ink-900 px-4 py-2 text-xs font-semibold text-white dark:bg-ink-100 dark:text-ink-950"
                : "rounded-full border border-ink-200 px-4 py-2 text-xs font-medium text-ink-600 dark:border-ink-600 dark:text-ink-300"
            }
          >
            Flashcards
          </button>
        </div>
      </div>

      {mode === "cards" && cardQ ? (
        <div className="mx-auto max-w-lg space-y-4">
          <div
            role="button"
            tabIndex={0}
            onClick={() => setFlipped((f) => !f)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setFlipped((f) => !f);
              }
            }}
            className="ui-card min-h-[200px] cursor-pointer p-8 text-center transition hover:border-accent dark:hover:border-accent-muted"
          >
            {!flipped ? (
              <div className="space-y-3 text-left">
                <p className="text-xs font-semibold uppercase text-ink-400 dark:text-ink-500">Context</p>
                <p className="text-base leading-relaxed text-ink-800 dark:text-ink-200">
                  {cardQ.passage ?? cardQ.prompt}
                </p>
                <p className="text-sm text-ink-500 dark:text-ink-400">Tap to reveal meaning &amp; explanation</p>
              </div>
            ) : (
              <div className="space-y-3 text-left">
                <p className="text-xs font-semibold uppercase text-ink-400 dark:text-ink-500">Answer</p>
                <p className="text-lg font-semibold text-ink-950 dark:text-ink-50">
                  {cardQ.choices.find((c) => c.id === cardQ.correctAnswer)?.label}
                </p>
                <p className="text-sm text-ink-700 dark:text-ink-300">{cardQ.explanation}</p>
                <p className="text-sm text-ink-500 dark:text-ink-400">{cardQ.secondaryTip}</p>
              </div>
            )}
          </div>
          <div className="flex justify-between gap-2">
            <button
              type="button"
              disabled={cardIndex === 0}
              onClick={() => {
                setCardIndex((i) => Math.max(0, i - 1));
                setFlipped(false);
              }}
              className="rounded-xl border border-ink-200 px-4 py-2 text-sm disabled:opacity-40 dark:border-ink-600 dark:text-ink-200"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => {
                if (cardIndex + 1 >= queue.length) {
                  setCardIndex(0);
                } else {
                  setCardIndex((i) => i + 1);
                }
                setFlipped(false);
              }}
              className="rounded-xl bg-ink-900 px-4 py-2 text-sm font-semibold text-white dark:bg-ink-100 dark:text-ink-950"
            >
              Next card
            </button>
          </div>
        </div>
      ) : null}

      {mode === "practice" && current ? (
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
      ) : null}
    </div>
  );
}

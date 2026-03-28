"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { AppProgressState, SessionRecord } from "@/types/progress";
import { createEmptyProgress } from "@/types/progress";
import type { EnglishQuestion } from "@/types/question";
import {
  loadProgress,
  recordAnswer as recordAnswerUtil,
  recordReviewRetry,
  saveProgress,
  pushSession,
  resetProgress as resetProgressUtil,
} from "@/lib/progressStorage";

interface ProgressContextValue {
  progress: AppProgressState;
  recordAnswer: (question: EnglishQuestion, correct: boolean) => void;
  recordAnswersBatch: (items: { question: EnglishQuestion; correct: boolean }[]) => void;
  recordReview: (questionId: string, nowCorrect: boolean) => void;
  addSession: (session: SessionRecord) => void;
  resetProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<AppProgressState>(createEmptyProgress);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setProgress(loadProgress());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) saveProgress(progress);
  }, [progress, hydrated]);

  const recordAnswer = useCallback((question: EnglishQuestion, correct: boolean) => {
    setProgress((p) => recordAnswerUtil(p, question, correct));
  }, []);

  const recordAnswersBatch = useCallback((items: { question: EnglishQuestion; correct: boolean }[]) => {
    setProgress((p) => items.reduce((acc, it) => recordAnswerUtil(acc, it.question, it.correct), p));
  }, []);

  const recordReview = useCallback((questionId: string, nowCorrect: boolean) => {
    setProgress((p) => recordReviewRetry(p, questionId, nowCorrect));
  }, []);

  const addSession = useCallback((session: SessionRecord) => {
    setProgress((p) => pushSession(p, session));
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(resetProgressUtil());
  }, []);

  const value = useMemo(
    () => ({
      progress,
      recordAnswer,
      recordAnswersBatch,
      recordReview,
      addSession,
      resetProgress,
    }),
    [progress, recordAnswer, recordAnswersBatch, recordReview, addSession, resetProgress],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error("useProgress must be used within ProgressProvider");
  return ctx;
}

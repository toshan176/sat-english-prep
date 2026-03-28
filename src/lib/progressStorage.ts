"use client";

import type { AppProgressState, SessionRecord } from "@/types/progress";
import { createEmptyProgress } from "@/types/progress";
import type { EnglishQuestion, EnglishQuestionType } from "@/types/question";

const STORAGE_KEY = "sat-english-prep-progress-v1";

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function loadProgress(): AppProgressState {
  if (!isBrowser()) return createEmptyProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyProgress();
    const parsed = JSON.parse(raw) as AppProgressState;
    if (parsed?.version !== 1) return createEmptyProgress();
    return mergeWithDefaults(parsed);
  } catch {
    return createEmptyProgress();
  }
}

function mergeWithDefaults(p: AppProgressState): AppProgressState {
  const base = createEmptyProgress();
  return {
    ...base,
    ...p,
    topicStats: { ...base.topicStats, ...p.topicStats },
    typeStats: { ...base.typeStats, ...p.typeStats },
    missedDetails: p.missedDetails ?? {},
    recentSessions: Array.isArray(p.recentSessions) ? p.recentSessions.slice(-20) : [],
    missedQuestionIds: Array.isArray(p.missedQuestionIds) ? p.missedQuestionIds : [],
  };
}

export function saveProgress(state: AppProgressState): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* quota or private mode */
  }
}

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function updateStreak(state: AppProgressState, dateStr: string): AppProgressState {
  const last = state.lastPracticeDate;
  if (!last) {
    return { ...state, streak: 1, lastPracticeDate: dateStr };
  }
  if (last === dateStr) {
    return state;
  }
  const lastD = new Date(last + "T12:00:00");
  const todayD = new Date(dateStr + "T12:00:00");
  const diffDays = Math.round((todayD.getTime() - lastD.getTime()) / 86400000);
  if (diffDays === 1) {
    return { ...state, streak: state.streak + 1, lastPracticeDate: dateStr };
  }
  if (diffDays > 1) {
    return { ...state, streak: 1, lastPracticeDate: dateStr };
  }
  return state;
}

function ensureTypeStats(state: AppProgressState, type: EnglishQuestionType): AppProgressState {
  if (state.typeStats[type]) return state;
  return {
    ...state,
    typeStats: { ...state.typeStats, [type]: { attempted: 0, correct: 0 } },
  };
}

export function recordAnswer(
  state: AppProgressState,
  question: EnglishQuestion,
  correct: boolean,
): AppProgressState {
  const dateStr = todayISO();
  let next = updateStreak({ ...state }, dateStr);
  next = ensureTypeStats(next, question.type);

  const topicKey = question.topic;
  const topic = next.topicStats[topicKey] ?? { attempted: 0, correct: 0 };
  const typeStat = next.typeStats[question.type]!;

  next = {
    ...next,
    questionsAttempted: next.questionsAttempted + 1,
    correctCount: next.correctCount + (correct ? 1 : 0),
    incorrectCount: next.incorrectCount + (correct ? 0 : 1),
    topicStats: {
      ...next.topicStats,
      [topicKey]: {
        attempted: topic.attempted + 1,
        correct: topic.correct + (correct ? 1 : 0),
      },
    },
    typeStats: {
      ...next.typeStats,
      [question.type]: {
        attempted: typeStat.attempted + 1,
        correct: typeStat.correct + (correct ? 1 : 0),
      },
    },
  };

  if (!correct) {
    const id = question.id;
    const ids = new Set(next.missedQuestionIds);
    ids.add(id);
    const existing = next.missedDetails[id];
    next = {
      ...next,
      missedQuestionIds: Array.from(ids),
      missedDetails: {
        ...next.missedDetails,
        [id]: {
          questionId: id,
          firstWrongAt: existing?.firstWrongAt ?? new Date().toISOString(),
          retryAttempts: existing?.retryAttempts ?? 0,
          improved: existing?.improved ?? false,
        },
      },
    };
  }

  return next;
}

export function recordReviewRetry(state: AppProgressState, questionId: string, nowCorrect: boolean): AppProgressState {
  const detail = state.missedDetails[questionId];
  if (!detail) return state;
  const retryAttempts = detail.retryAttempts + 1;
  const improved = detail.improved || nowCorrect;
  let missedQuestionIds = state.missedQuestionIds;
  if (nowCorrect) {
    missedQuestionIds = missedQuestionIds.filter((id) => id !== questionId);
  }
  return {
    ...state,
    missedQuestionIds,
    missedDetails: {
      ...state.missedDetails,
      [questionId]: { ...detail, retryAttempts, improved },
    },
  };
}

export function pushSession(state: AppProgressState, session: SessionRecord): AppProgressState {
  const recentSessions = [...state.recentSessions, session].slice(-20);
  return { ...state, recentSessions };
}

export function resetProgress(): AppProgressState {
  const empty = createEmptyProgress();
  saveProgress(empty);
  return empty;
}

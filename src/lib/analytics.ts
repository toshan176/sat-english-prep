import type { TopicStats } from "@/types/progress";
import type { EnglishQuestionType } from "@/types/question";
import { ENGLISH_QUESTION_TYPE_LABELS } from "@/types/question";

export function accuracyPercent(correct: number, attempted: number): number {
  if (attempted <= 0) return 0;
  return Math.round((100 * correct) / attempted);
}

export function topicAccuracy(stats: TopicStats): number {
  return accuracyPercent(stats.correct, stats.attempted);
}

export interface PerformanceSummary {
  totalAttempted: number;
  overallAccuracy: number;
  grammarAccuracy: number;
  readingAccuracy: number;
  vocabAccuracy: number;
  streak: number;
}

export function buildPerformanceSummary(input: {
  questionsAttempted: number;
  correctCount: number;
  topicStats: Record<string, TopicStats>;
  streak: number;
}): PerformanceSummary {
  const g = input.topicStats.grammar ?? { attempted: 0, correct: 0 };
  const r = input.topicStats.reading ?? { attempted: 0, correct: 0 };
  const v = input.topicStats.vocab ?? { attempted: 0, correct: 0 };
  return {
    totalAttempted: input.questionsAttempted,
    overallAccuracy: accuracyPercent(input.correctCount, input.questionsAttempted),
    grammarAccuracy: topicAccuracy(g),
    readingAccuracy: topicAccuracy(r),
    vocabAccuracy: topicAccuracy(v),
    streak: input.streak,
  };
}

export interface TypeBreakdownRow {
  type: EnglishQuestionType;
  label: string;
  attempted: number;
  correct: number;
  accuracy: number;
}

export function typeBreakdown(
  typeStats: Partial<Record<EnglishQuestionType, TopicStats>>,
): TypeBreakdownRow[] {
  return (Object.entries(typeStats) as [EnglishQuestionType, TopicStats][])
    .filter(([, s]) => s.attempted > 0)
    .map(([type, s]) => ({
      type,
      label: ENGLISH_QUESTION_TYPE_LABELS[type],
      attempted: s.attempted,
      correct: s.correct,
      accuracy: topicAccuracy(s),
    }))
    .sort((a, b) => a.accuracy - b.accuracy);
}

export function weakestTypeLabel(typeStats: Partial<Record<EnglishQuestionType, TopicStats>>): string | null {
  const rows = typeBreakdown(typeStats);
  if (rows.length === 0) return null;
  const min = rows[0]!;
  if (min.attempted < 3) {
    const moreData = rows.find((r) => r.attempted >= 3);
    return (moreData ?? min).label;
  }
  return min.label;
}

export function recommendedFocus(typeStats: Partial<Record<EnglishQuestionType, TopicStats>>): string {
  const label = weakestTypeLabel(typeStats);
  if (!label) return "Complete a few practice sets — we’ll pinpoint your strongest focus areas next.";
  return `Your results suggest extra practice on ${label} would give you the fastest gains.`;
}

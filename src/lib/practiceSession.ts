import type { QuestionTopicBucket, QuestionDifficulty } from "@/types/question";
import type { QuestionFilter } from "@/lib/questionFilters";
import { filterQuestions, shuffle, takeRandomUnique } from "@/lib/questionFilters";
import type { EnglishQuestion } from "@/types/question";
import type { AppProgressState } from "@/types/progress";
import { questionsForWeakAreas } from "@/lib/weakAreas";

export type DifficultyFilterValue = QuestionDifficulty | "mixed";

export const PRACTICE_SESSION_SIZE = 12;
export const MINI_TEST_QUESTIONS = 10;
export const MINI_TEST_SECONDS = 12 * 60;

export function buildQuestionFilter(
  topics: Set<QuestionTopicBucket>,
  difficulty: DifficultyFilterValue,
): QuestionFilter {
  return {
    topics: topics.size > 0 ? Array.from(topics) : undefined,
    mixedDifficulty: difficulty === "mixed",
    difficulties: difficulty === "mixed" ? undefined : [difficulty],
  };
}

export function buildPracticeQueue(
  pool: EnglishQuestion[],
  topics: Set<QuestionTopicBucket>,
  difficulty: DifficultyFilterValue,
  focusWeak: boolean,
  progress: AppProgressState,
  size: number = PRACTICE_SESSION_SIZE,
): EnglishQuestion[] {
  const filter = buildQuestionFilter(topics, difficulty);
  let filtered = filterQuestions(pool, filter);
  if (focusWeak) {
    filtered = questionsForWeakAreas(filtered, progress);
  }
  return takeRandomUnique(filtered, size);
}

export function buildTestQueue(pool: EnglishQuestion[], count: number = MINI_TEST_QUESTIONS): EnglishQuestion[] {
  return takeRandomUnique(shuffle(pool), count);
}

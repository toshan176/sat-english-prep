import type {
  EnglishQuestion,
  EnglishQuestionType,
  QuestionDifficulty,
  QuestionTopicBucket,
} from "@/types/question";

export interface QuestionFilter {
  topics?: QuestionTopicBucket[];
  types?: EnglishQuestionType[];
  difficulties?: QuestionDifficulty[];
  /** If true, ignore difficulty filter and pick any. */
  mixedDifficulty?: boolean;
  excludeIds?: Set<string>;
  onlyIds?: Set<string>;
}

export function matchesFilter(q: EnglishQuestion, f: QuestionFilter): boolean {
  if (f.onlyIds && f.onlyIds.size > 0 && !f.onlyIds.has(q.id)) return false;
  if (f.excludeIds?.has(q.id)) return false;
  if (f.topics?.length && !f.topics.includes(q.topic)) return false;
  if (f.types?.length && !f.types.includes(q.type)) return false;
  if (!f.mixedDifficulty && f.difficulties?.length && !f.difficulties.includes(q.difficulty)) {
    return false;
  }
  return true;
}

export function filterQuestions(pool: EnglishQuestion[], f: QuestionFilter): EnglishQuestion[] {
  return pool.filter((q) => matchesFilter(q, f));
}

export function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

export function takeRandomUnique(pool: EnglishQuestion[], count: number, exclude: Set<string> = new Set()): EnglishQuestion[] {
  const eligible = shuffle(pool.filter((q) => !exclude.has(q.id)));
  return eligible.slice(0, count);
}

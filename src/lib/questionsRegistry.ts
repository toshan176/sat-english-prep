import { ALL_QUESTIONS } from "@/data/questions";
import type { EnglishQuestion } from "@/types/question";

const byId = new Map<string, EnglishQuestion>(ALL_QUESTIONS.map((q) => [q.id, q]));

export function getAllQuestions(): EnglishQuestion[] {
  return ALL_QUESTIONS;
}

export function getQuestionById(id: string): EnglishQuestion | undefined {
  return byId.get(id);
}

export function getQuestionsByIds(ids: string[]): EnglishQuestion[] {
  return ids.map((id) => byId.get(id)).filter((q): q is EnglishQuestion => Boolean(q));
}

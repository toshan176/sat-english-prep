import type { AppProgressState } from "@/types/progress";
import type { EnglishQuestion, EnglishQuestionType } from "@/types/question";
import { typeBreakdown } from "@/lib/analytics";

const MIN_ATTEMPTS = 2;

/** Returns up to two weakest types with enough data; otherwise empty (caller falls back to full pool). */
export function weakTypesFromProgress(progress: AppProgressState): EnglishQuestionType[] {
  const rows = typeBreakdown(progress.typeStats).filter((r) => r.attempted >= MIN_ATTEMPTS);
  if (rows.length === 0) return [];
  return rows.slice(0, 2).map((r) => r.type);
}

export function questionsForWeakAreas(
  pool: EnglishQuestion[],
  progress: AppProgressState,
): EnglishQuestion[] {
  const weak = weakTypesFromProgress(progress);
  if (weak.length === 0) return pool;
  const filtered = pool.filter((q) => weak.includes(q.type));
  return filtered.length > 0 ? filtered : pool;
}

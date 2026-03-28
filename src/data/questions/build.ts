import type { EnglishQuestion } from "@/types/question";

/** Compact tuple form for authoring; expands to `choices` objects. */
export type QuestionSeed = Omit<EnglishQuestion, "choices"> & {
  choices: [string, string][];
};

export function toQuestions(seeds: QuestionSeed[]): EnglishQuestion[] {
  return seeds.map((s) => {
    const { choices: tuples, ...rest } = s;
    return {
      ...rest,
      choices: tuples.map(([id, label]) => ({ id, label })),
    };
  });
}

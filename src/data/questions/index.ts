import { grammarPart1 } from "./grammarPart1";
import { grammarPart2 } from "./grammarPart2";
import { vocabQuestions } from "./vocab";
import { readingQuestions } from "./reading";
import type { EnglishQuestion } from "@/types/question";

/** Single import point — swap this array for API-fed data later. */
export const ALL_QUESTIONS: EnglishQuestion[] = [
  ...grammarPart1,
  ...grammarPart2,
  ...vocabQuestions,
  ...readingQuestions,
];

export { grammarPart1, grammarPart2, vocabQuestions, readingQuestions };

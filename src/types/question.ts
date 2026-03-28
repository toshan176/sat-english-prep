/** Difficulty tier for filtering and analytics. */
export type QuestionDifficulty = "easy" | "medium" | "hard";

/** Broad bucket for progress rollups (grammar vs reading vs vocab). */
export type QuestionTopicBucket = "grammar" | "reading" | "vocab";

/** SAT Reading & Writing–style question categories. */
export type EnglishQuestionType =
  | "grammar_punctuation"
  | "sentence_boundaries"
  | "verb_tense_agreement"
  | "pronouns_modifiers"
  | "transitions_flow"
  | "vocab_context"
  | "reading_comprehension"
  | "revising_editing";

export interface QuestionChoice {
  id: string;
  label: string;
}

export interface EnglishQuestion {
  id: string;
  type: EnglishQuestionType;
  topic: QuestionTopicBucket;
  difficulty: QuestionDifficulty;
  prompt: string;
  /** Full passage text; sentences separated by newlines for highlight index. */
  passage?: string;
  /** Zero-based index into passage.split("\n") for editing-style highlights. */
  highlightedSentenceIndex?: number;
  choices: QuestionChoice[];
  /** Must match one choice `id`. */
  correctAnswer: string;
  explanation: string;
  secondaryTip: string;
}

export const ENGLISH_QUESTION_TYPE_LABELS: Record<EnglishQuestionType, string> = {
  grammar_punctuation: "Grammar & punctuation",
  sentence_boundaries: "Sentence boundaries",
  verb_tense_agreement: "Verb tense & agreement",
  pronouns_modifiers: "Pronouns & modifiers",
  transitions_flow: "Transitions & logical flow",
  vocab_context: "Vocabulary in context",
  reading_comprehension: "Reading comprehension",
  revising_editing: "Revising & editing passages",
};

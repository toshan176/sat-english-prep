import type { QuestionTopicBucket } from "@/types/question";

/** Stable line for SSR/first paint — `sessionEncouragement()` is random and must run only on the client. */
export const heroWelcomeFallback = "You’re building real skill, one question at a time.";

const GENERAL = [
  "Nice work — that’s the kind of focus that adds up.",
  "You’re building real skill, one question at a time.",
  "Solid effort. Keep the rhythm going.",
  "That’s how steady improvement feels.",
];

const AFTER_CORRECT = [
  "Nice work!",
  "You nailed the reasoning there.",
  "Clean answer — trust that instinct.",
];

const AFTER_WRONG = [
  "Totally fine — mistakes are where the SAT teaches you the most.",
  "Good try. Read the explanation once; you’ll spot this pattern next time.",
  "Almost there — one rule clicked wrong. You’ve got the next one.",
];

const TOPIC_HINTS: Partial<Record<QuestionTopicBucket, string[]>> = {
  grammar: [
    "Let’s clean up commas and boundaries next — small fixes, big points.",
    "Grammar rewards patterns: look for subject–verb pairs first.",
  ],
  reading: [
    "For reading, underline the question’s job before you hunt in the passage.",
    "Evidence questions want proof in the text, not a vibe.",
  ],
  vocab: [
    "Context is king: the sentence usually whispers the meaning.",
    "Swap your guess back in — if it sounds off, try another shade of meaning.",
  ],
};

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!;
}

export function sessionEncouragement(): string {
  return pick(GENERAL);
}

export function afterAnswerMessage(correct: boolean, topic: QuestionTopicBucket): string {
  const base = correct ? pick(AFTER_CORRECT) : pick(AFTER_WRONG);
  const hints = TOPIC_HINTS[topic];
  if (hints && Math.random() > 0.45) {
    return `${base} ${pick(hints)}`;
  }
  return base;
}

export function studyTipForWeakType(typeLabel: string): string {
  return `Spend 5 minutes on ${typeLabel} — short bursts beat long cram sessions.`;
}

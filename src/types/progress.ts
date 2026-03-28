import type { EnglishQuestionType, QuestionTopicBucket } from "./question";

export interface TopicStats {
  attempted: number;
  correct: number;
}

export interface SessionRecord {
  id: string;
  mode: "practice" | "test" | "review" | "vocab";
  at: string;
  correct?: number;
  total?: number;
  durationSeconds?: number;
}

export interface MissedQuestionRecord {
  questionId: string;
  firstWrongAt: string;
  retryAttempts: number;
  /** True once they answer correctly in review (or practice after miss). */
  improved: boolean;
}

export interface AppProgressState {
  version: 1;
  questionsAttempted: number;
  correctCount: number;
  incorrectCount: number;
  topicStats: Record<QuestionTopicBucket, TopicStats>;
  typeStats: Partial<Record<EnglishQuestionType, TopicStats>>;
  streak: number;
  lastPracticeDate: string | null;
  missedQuestionIds: string[];
  missedDetails: Record<string, MissedQuestionRecord>;
  recentSessions: SessionRecord[];
}

export const EMPTY_TOPIC_STATS: TopicStats = { attempted: 0, correct: 0 };

export function createEmptyProgress(): AppProgressState {
  return {
    version: 1,
    questionsAttempted: 0,
    correctCount: 0,
    incorrectCount: 0,
    topicStats: {
      grammar: { ...EMPTY_TOPIC_STATS },
      reading: { ...EMPTY_TOPIC_STATS },
      vocab: { ...EMPTY_TOPIC_STATS },
    },
    typeStats: {},
    streak: 0,
    lastPracticeDate: null,
    missedQuestionIds: [],
    missedDetails: {},
    recentSessions: [],
  };
}

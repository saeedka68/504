export interface WordEntry {
  lesson: number;
  number: number;
  word: string;
  pos: string;
  synonyms: string;
  meaning_fa: string;
  mnemonic_fa: string;
  example_en: string;
  example_fa: string;
}

export interface LessonGroup {
  lesson: number;
  words: WordEntry[];
}

export type WordStatus = 'known' | 'review';

export type ProgressMap = Record<string, WordStatus>;

export interface LessonQuizScore {
  correct: number;
  total: number;
  percent: number;
  updatedAt: string;
}

export type QuizScoresMap = Record<number, LessonQuizScore>;

export interface ReviewBoxItem {
  streakDays: string[];
  wrongCount: number;
  lastResult?: 'correct' | 'wrong' | 'idk';
  addedAt: string;
}

export type ReviewBoxMap = Record<string, ReviewBoxItem>;

export type ActiveScreen =
  | { type: 'lessons' }
  | { type: 'favorites' }
  | { type: 'review' }
  | { type: 'progress' }
  | { type: 'about' }
  | { type: 'search' }
  | { type: 'lesson'; lesson: number }
  | { type: 'flashcards'; lesson: number; reviewAll?: boolean }
  | { type: 'quiz'; lesson: number; reviewAll?: boolean }
  | {
      type: 'detail';
      lesson: number;
      number: number;
      fromSearch?: boolean;
      fromReview?: boolean;
      fromFavorites?: boolean;
    };

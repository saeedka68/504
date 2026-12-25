import type {
  LessonGroup,
  LessonQuizScore,
  ProgressMap,
  QuizScoresMap,
  ReviewBoxMap,
  WordEntry,
  WordStatus,
} from '../types/word';

const PROGRESS_STORAGE_KEY = 'vocabulary504_progress';
const FAVORITES_STORAGE_KEY = 'vocabulary504_favorites';
const QUIZ_SCORES_STORAGE_KEY = 'vocabulary504_quiz_scores';
const REVIEW_BOX_STORAGE_KEY = 'vocabulary504_review_box';
const VIEWED_WORDS_STORAGE_KEY = 'vocabulary504_viewed_words';
const DAILY_ACTIVITY_STORAGE_KEY = 'vocabulary504_daily_activity';

export const DEFAULT_DAILY_GOAL = 15;
export const MIN_DAILY_GOAL = 5;
export const MAX_DAILY_GOAL = 100;
export const DEFAULT_REMINDER_TIME = '20:00';
export const DAILY_GOAL_PRESETS = [5, 10, 15, 20, 30] as const;

export type DailyActivityMap = Record<string, string[]>;

export interface DailyHabitStats {
  todayCount: number;
  dailyGoal: number;
  goalReachedToday: boolean;
  progressPercent: number;
  currentStreak: number;
  longestStreak: number;
}

export function getWordKey(entry: Pick<WordEntry, 'lesson' | 'number'>): string {
  return `${entry.lesson}-${entry.number}`;
}

export function getTodayDateKey(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function shiftDateKey(dateKey: string, deltaDays: number): string {
  const parts = dateKey.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    return dateKey;
  }
  const date = new Date(parts[0], parts[1] - 1, parts[2] + deltaDays);
  return getTodayDateKey(date);
}

export function clampDailyGoal(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_DAILY_GOAL;
  return Math.max(MIN_DAILY_GOAL, Math.min(MAX_DAILY_GOAL, Math.round(value)));
}

export function loadDailyActivity(): DailyActivityMap {
  try {
    const raw = localStorage.getItem(DAILY_ACTIVITY_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const cleaned: DailyActivityMap = {};
    for (const [dateKey, list] of Object.entries(parsed as Record<string, unknown>)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateKey) && Array.isArray(list)) {
        cleaned[dateKey] = Array.from(
          new Set(list.filter((item): item is string => typeof item === 'string' && item.length > 0))
        );
      }
    }
    return cleaned;
  } catch {
    return {};
  }
}

export function saveDailyActivity(activity: DailyActivityMap): void {
  try {
    localStorage.setItem(DAILY_ACTIVITY_STORAGE_KEY, JSON.stringify(activity));
  } catch {
    // Ignore storage errors
  }
}

export function recordWordStudiedToday(
  activity: DailyActivityMap,
  wordKey: string,
  todayKey: string = getTodayDateKey()
): DailyActivityMap {
  const existing = activity[todayKey] ?? [];
  if (existing.includes(wordKey)) return activity;
  return {
    ...activity,
    [todayKey]: [...existing, wordKey],
  };
}

export function computeDailyHabitStats(
  activity: DailyActivityMap,
  rawDailyGoal: number = DEFAULT_DAILY_GOAL,
  todayDate: Date = new Date()
): DailyHabitStats {
  const dailyGoal = clampDailyGoal(rawDailyGoal);
  const todayKey = getTodayDateKey(todayDate);
  const todayCount = activity[todayKey]?.length ?? 0;
  const goalReachedToday = todayCount >= dailyGoal;
  const progressPercent = Math.min(100, Math.round((todayCount / dailyGoal) * 100));

  const qualifyingDays = new Set<string>();
  for (const [dateKey, keys] of Object.entries(activity)) {
    if (keys.length >= dailyGoal) {
      qualifyingDays.add(dateKey);
    }
  }

  let currentStreak = 0;
  let cursor = qualifyingDays.has(todayKey) ? todayKey : shiftDateKey(todayKey, -1);
  while (qualifyingDays.has(cursor)) {
    currentStreak += 1;
    cursor = shiftDateKey(cursor, -1);
  }

  const sortedQualifying = Array.from(qualifyingDays).sort();
  let longestStreak = 0;
  let run = 0;
  let prevKey: string | null = null;
  for (const dateKey of sortedQualifying) {
    if (prevKey && shiftDateKey(prevKey, 1) === dateKey) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > longestStreak) longestStreak = run;
    prevKey = dateKey;
  }

  return {
    todayCount,
    dailyGoal,
    goalReachedToday,
    progressPercent,
    currentStreak,
    longestStreak,
  };
}

export function loadProgress(): ProgressMap {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const cleaned: ProgressMap = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (value === 'known' || value === 'review') {
        cleaned[key] = value;
      }
    }
    return cleaned;
  } catch {
    return {};
  }
}

export function saveProgress(progress: ProgressMap): void {
  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function loadFavorites(): Set<string> {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((item): item is string => typeof item === 'string'));
  } catch {
    return new Set();
  }
}

export function saveFavorites(favorites: Set<string>): void {
  try {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(Array.from(favorites)));
  } catch {
    // Ignore storage errors
  }
}

export function loadViewedWords(): Set<string> {
  try {
    const raw = localStorage.getItem(VIEWED_WORDS_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((item): item is string => typeof item === 'string'));
  } catch {
    return new Set();
  }
}

export function saveViewedWords(viewed: Set<string>): void {
  try {
    localStorage.setItem(VIEWED_WORDS_STORAGE_KEY, JSON.stringify(Array.from(viewed)));
  } catch {
    // Ignore storage errors
  }
}

export function loadQuizScores(): QuizScoresMap {
  try {
    const raw = localStorage.getItem(QUIZ_SCORES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const cleaned: QuizScoresMap = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      const lesson = Number(k);
      if (!Number.isInteger(lesson) || !v || typeof v !== 'object') continue;
      const candidate = v as Partial<LessonQuizScore>;
      if (
        typeof candidate.correct === 'number' &&
        typeof candidate.total === 'number' &&
        typeof candidate.percent === 'number'
      ) {
        cleaned[lesson] = {
          correct: candidate.correct,
          total: candidate.total,
          percent: candidate.percent,
          updatedAt:
            typeof candidate.updatedAt === 'string'
              ? candidate.updatedAt
              : new Date().toISOString(),
        };
      }
    }
    return cleaned;
  } catch {
    return {};
  }
}

export function saveQuizScores(scores: QuizScoresMap): void {
  try {
    localStorage.setItem(QUIZ_SCORES_STORAGE_KEY, JSON.stringify(scores));
  } catch {
    // Ignore storage errors
  }
}

export function loadReviewBox(legacyProgress?: ProgressMap): ReviewBoxMap {
  try {
    const raw = localStorage.getItem(REVIEW_BOX_STORAGE_KEY);
    const cleaned: ReviewBoxMap = {};
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
          if (!value || typeof value !== 'object') continue;
          const item = value as {
            streakDays?: unknown;
            wrongCount?: unknown;
            lastResult?: unknown;
            addedAt?: unknown;
          };
          const days = Array.isArray(item.streakDays)
            ? Array.from(
                new Set(
                  item.streakDays.filter((d): d is string => typeof d === 'string')
                )
              )
            : [];
          cleaned[key] = {
            streakDays: days,
            wrongCount: typeof item.wrongCount === 'number' ? item.wrongCount : 0,
            lastResult:
              item.lastResult === 'correct' ||
              item.lastResult === 'wrong' ||
              item.lastResult === 'idk'
                ? item.lastResult
                : undefined,
            addedAt:
              typeof item.addedAt === 'string'
                ? item.addedAt
                : new Date().toISOString(),
          };
        }
      }
    } else if (legacyProgress) {
      // Seed any previously flagged 'review' words into the new Review Box seamlessly
      for (const [key, status] of Object.entries(legacyProgress)) {
        if (status === 'review') {
          cleaned[key] = {
            streakDays: [],
            wrongCount: 1,
            lastResult: 'wrong',
            addedAt: new Date().toISOString(),
          };
        }
      }
    }
    return cleaned;
  } catch {
    return {};
  }
}

export function saveReviewBox(reviewBox: ReviewBoxMap): void {
  try {
    localStorage.setItem(REVIEW_BOX_STORAGE_KEY, JSON.stringify(reviewBox));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Adds a word to the Review Box or resets its 3-day streak if answered wrong / "نمی‌دانم".
 */
export function addOrResetReviewBoxWord(
  reviewBox: ReviewBoxMap,
  key: string,
  reason: 'wrong' | 'idk' = 'wrong'
): ReviewBoxMap {
  const existing = reviewBox[key];
  return {
    ...reviewBox,
    [key]: {
      streakDays: [],
      wrongCount: (existing?.wrongCount ?? 0) + 1,
      lastResult: reason,
      addedAt: existing?.addedAt ?? new Date().toISOString(),
    },
  };
}

/**
 * Records a correct answer for a word in the Review Box.
 * A word leaves the box ONLY after 3 correct answers on 3 different calendar days.
 */
export function recordReviewBoxCorrect(
  reviewBox: ReviewBoxMap,
  key: string,
  todayKey: string = getTodayDateKey()
): { nextReviewBox: ReviewBoxMap; graduated: boolean } {
  const existing = reviewBox[key];
  if (!existing) {
    return { nextReviewBox: reviewBox, graduated: false };
  }
  const uniqueDays = existing.streakDays.includes(todayKey)
    ? existing.streakDays
    : [...existing.streakDays, todayKey];

  if (uniqueDays.length >= 3) {
    const next = { ...reviewBox };
    delete next[key];
    return { nextReviewBox: next, graduated: true };
  }

  return {
    nextReviewBox: {
      ...reviewBox,
      [key]: {
        ...existing,
        streakDays: uniqueDays,
        lastResult: 'correct',
      },
    },
    graduated: false,
  };
}

export interface ProgressStats {
  known: number;
  review: number;
  total: number;
}

export function getLessonProgress(
  group: LessonGroup,
  progress: ProgressMap,
  reviewBox?: ReviewBoxMap
): ProgressStats {
  let known = 0;
  let review = 0;
  for (const word of group.words) {
    const key = getWordKey(word);
    const inBox = reviewBox ? Boolean(reviewBox[key]) : false;
    const status: WordStatus | undefined = progress[key];
    if (inBox || status === 'review') review += 1;
    else if (status === 'known') known += 1;
  }
  return { known, review, total: group.words.length };
}

export function getOverallProgress(
  words: WordEntry[],
  progress: ProgressMap,
  reviewBox?: ReviewBoxMap
): ProgressStats {
  let known = 0;
  let review = 0;
  for (const word of words) {
    const key = getWordKey(word);
    const inBox = reviewBox ? Boolean(reviewBox[key]) : false;
    const status: WordStatus | undefined = progress[key];
    if (inBox || status === 'review') review += 1;
    else if (status === 'known') known += 1;
  }
  return { known, review, total: words.length };
}

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

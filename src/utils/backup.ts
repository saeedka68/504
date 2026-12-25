import type {
  ProgressMap,
  QuizScoresMap,
  ReviewBoxMap,
} from '../types/word';
import { getTodayDateKey, type DailyActivityMap } from './progress';

export const BACKUP_SCHEMA_VERSION = 1;
export const BACKUP_APP_ID = 'vocabulary504';
export const MAX_BACKUP_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

const NOTES_STORAGE_KEY = 'vocabulary504_notes';
const SETTINGS_STORAGE_KEY = 'vocabulary504_settings';
const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export type NotesMap = Record<string, string>;

export interface AppSettingsBackup {
  theme: 'light' | 'dark' | 'system';
  fontScale?: number;
  dailyGoal?: number;
  reminderEnabled?: boolean;
  reminderTime?: string;
  speechRate?: number;
  [key: string]: unknown;
}

export interface AppBackupPayload {
  schemaVersion: number;
  app: string;
  exportedAt: string;
  progress: ProgressMap;
  favorites: string[];
  viewedWords: string[];
  quizScores: QuizScoresMap;
  reviewBox: ReviewBoxMap;
  notes: NotesMap;
  dailyActivity?: DailyActivityMap;
  settings: AppSettingsBackup;
}

export type BackupParseResult =
  | { ok: true; data: AppBackupPayload }
  | { ok: false; error: string };

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isSafeKey(key: string): boolean {
  return key.length > 0 && !UNSAFE_KEYS.has(key);
}

export function loadNotes(): NotesMap {
  try {
    const raw = localStorage.getItem(NOTES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!isPlainObject(parsed)) return {};
    const cleaned: NotesMap = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (isSafeKey(key) && typeof value === 'string') {
        cleaned[key] = value;
      }
    }
    return cleaned;
  } catch {
    return {};
  }
}

export function saveNotes(notes: NotesMap): void {
  try {
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
  } catch {
    // Ignore storage errors
  }
}

export function loadSettings(fallbackDark = false): AppSettingsBackup {
  const defaultTheme: 'light' | 'dark' = fallbackDark ? 'dark' : 'light';
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { theme: defaultTheme };
    const parsed = JSON.parse(raw) as unknown;
    if (!isPlainObject(parsed)) return { theme: defaultTheme };
    return sanitizeSettings(parsed, defaultTheme);
  } catch {
    return { theme: defaultTheme };
  }
}

export function saveSettings(settings: AppSettingsBackup): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}

function sanitizeSettings(
  input: Record<string, unknown>,
  defaultTheme: 'light' | 'dark' = 'light'
): AppSettingsBackup {
  const theme =
    input.theme === 'light' || input.theme === 'dark' || input.theme === 'system'
      ? input.theme
      : defaultTheme;
  const result: AppSettingsBackup = { theme };
  if (typeof input.fontScale === 'number' && Number.isFinite(input.fontScale)) {
    result.fontScale = input.fontScale;
  }
  if (typeof input.dailyGoal === 'number' && Number.isFinite(input.dailyGoal)) {
    result.dailyGoal = Math.round(input.dailyGoal);
  }
  if (typeof input.reminderEnabled === 'boolean') {
    result.reminderEnabled = input.reminderEnabled;
  }
  if (typeof input.reminderTime === 'string') {
    result.reminderTime = input.reminderTime;
  }
  if (typeof input.speechRate === 'number' && Number.isFinite(input.speechRate)) {
    result.speechRate = input.speechRate;
  }
  return result;
}

export function createBackupPayload(params: {
  progress: ProgressMap;
  favorites: Set<string>;
  viewedWords: Set<string>;
  quizScores: QuizScoresMap;
  reviewBox: ReviewBoxMap;
  notes: NotesMap;
  dailyActivity?: DailyActivityMap;
  settings: AppSettingsBackup;
}): AppBackupPayload {
  return {
    schemaVersion: BACKUP_SCHEMA_VERSION,
    app: BACKUP_APP_ID,
    exportedAt: new Date().toISOString(),
    progress: { ...params.progress },
    favorites: Array.from(params.favorites),
    viewedWords: Array.from(params.viewedWords),
    quizScores: { ...params.quizScores },
    reviewBox: { ...params.reviewBox },
    notes: { ...params.notes },
    dailyActivity: params.dailyActivity ? { ...params.dailyActivity } : {},
    settings: { ...params.settings },
  };
}

export function downloadBackupJson(payload: AppBackupPayload): string {
  const fileName = `vocabulary504-backup-${getTodayDateKey()}.json`;
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return fileName;
}

export function parseAndValidateBackupJson(rawText: string): BackupParseResult {
  if (!rawText || rawText.trim().length === 0) {
    return { ok: false, error: 'فایل انتخاب‌شده خالی است.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'ساختار فایل JSON معتبر نیست.' };
  }

  if (!isPlainObject(parsed)) {
    return { ok: false, error: 'محتوای فایل پشتیبان باید یک شیء JSON باشد.' };
  }

  if (parsed.app !== undefined && parsed.app !== BACKUP_APP_ID) {
    return { ok: false, error: 'این فایل متعلق به برنامه لغات ۵۰۴ نیست.' };
  }

  const hasKnownSection =
    'progress' in parsed ||
    'favorites' in parsed ||
    'viewedWords' in parsed ||
    'quizScores' in parsed ||
    'reviewBox' in parsed ||
    'notes' in parsed ||
    'dailyActivity' in parsed ||
    'settings' in parsed;

  if (!hasKnownSection) {
    return {
      ok: false,
      error: 'هیچ داده معتبری (پیشرفت، علاقه‌مندی‌ها، یادداشت‌ها یا تنظیمات) در فایل یافت نشد.',
    };
  }

  const progress: ProgressMap = {};
  if (isPlainObject(parsed.progress)) {
    for (const [key, value] of Object.entries(parsed.progress)) {
      if (isSafeKey(key) && (value === 'known' || value === 'review')) {
        progress[key] = value;
      }
    }
  }

  const favorites = Array.isArray(parsed.favorites)
    ? Array.from(
        new Set(parsed.favorites.filter((x): x is string => typeof x === 'string' && isSafeKey(x)))
      )
    : [];

  const viewedWords = Array.isArray(parsed.viewedWords)
    ? Array.from(
        new Set(parsed.viewedWords.filter((x): x is string => typeof x === 'string' && isSafeKey(x)))
      )
    : [];

  const quizScores: QuizScoresMap = {};
  if (isPlainObject(parsed.quizScores)) {
    for (const [key, value] of Object.entries(parsed.quizScores)) {
      const lesson = Number(key);
      if (!Number.isInteger(lesson) || lesson <= 0 || !isPlainObject(value)) continue;
      if (
        typeof value.correct === 'number' &&
        typeof value.total === 'number' &&
        typeof value.percent === 'number' &&
        Number.isFinite(value.correct) &&
        Number.isFinite(value.total) &&
        Number.isFinite(value.percent)
      ) {
        quizScores[lesson] = {
          correct: value.correct,
          total: value.total,
          percent: Math.max(0, Math.min(100, Math.round(value.percent))),
          updatedAt:
            typeof value.updatedAt === 'string'
              ? value.updatedAt
              : new Date().toISOString(),
        };
      }
    }
  }

  const reviewBox: ReviewBoxMap = {};
  if (isPlainObject(parsed.reviewBox)) {
    for (const [key, value] of Object.entries(parsed.reviewBox)) {
      if (!isSafeKey(key) || !isPlainObject(value)) continue;
      const streakDays = Array.isArray(value.streakDays)
        ? Array.from(
            new Set(value.streakDays.filter((d): d is string => typeof d === 'string'))
          )
        : [];
      reviewBox[key] = {
        streakDays,
        wrongCount:
          typeof value.wrongCount === 'number' && Number.isFinite(value.wrongCount)
            ? Math.max(0, Math.round(value.wrongCount))
            : 0,
        lastResult:
          value.lastResult === 'correct' ||
          value.lastResult === 'wrong' ||
          value.lastResult === 'idk'
            ? value.lastResult
            : undefined,
        addedAt:
          typeof value.addedAt === 'string'
            ? value.addedAt
            : new Date().toISOString(),
      };
    }
  }

  const notes: NotesMap = {};
  if (isPlainObject(parsed.notes)) {
    for (const [key, value] of Object.entries(parsed.notes)) {
      if (isSafeKey(key) && typeof value === 'string') {
        notes[key] = value;
      }
    }
  }

  const dailyActivity: DailyActivityMap = {};
  if (isPlainObject(parsed.dailyActivity)) {
    for (const [dateKey, list] of Object.entries(parsed.dailyActivity)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateKey) && Array.isArray(list)) {
        dailyActivity[dateKey] = Array.from(
          new Set(list.filter((item): item is string => typeof item === 'string' && isSafeKey(item)))
        );
      }
    }
  }

  const settings = isPlainObject(parsed.settings)
    ? sanitizeSettings(parsed.settings)
    : { theme: 'light' as const };

  return {
    ok: true,
    data: {
      schemaVersion:
        typeof parsed.schemaVersion === 'number'
          ? parsed.schemaVersion
          : BACKUP_SCHEMA_VERSION,
      app: BACKUP_APP_ID,
      exportedAt:
        typeof parsed.exportedAt === 'string'
          ? parsed.exportedAt
          : new Date().toISOString(),
      progress,
      favorites,
      viewedWords,
      quizScores,
      reviewBox,
      notes,
      dailyActivity,
      settings,
    },
  };
}

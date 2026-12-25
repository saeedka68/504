import type { LessonGroup, WordEntry } from '../types/word';

const WORDS_ASSET_URL = '/assets/aistudio/words_3d805b96.json';
const PERSIAN_CHAR_REGEX = /[\u0600-\u06FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

export async function loadWordsData(): Promise<WordEntry[]> {
  const response = await fetch(WORDS_ASSET_URL);
  if (!response.ok) {
    throw new Error(`Failed to load vocabulary data (${response.status})`);
  }
  const data = (await response.json()) as WordEntry[];
  return data;
}

export function groupWordsByLesson(words: WordEntry[]): LessonGroup[] {
  const map = new Map<number, WordEntry[]>();
  for (const entry of words) {
    const existing = map.get(entry.lesson);
    if (existing) {
      existing.push(entry);
    } else {
      map.set(entry.lesson, [entry]);
    }
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => a - b)
    .map(([lesson, lessonWords]) => ({
      lesson,
      words: [...lessonWords].sort((a, b) => a.number - b.number),
    }));
}

export function containsPersian(text: string): boolean {
  return PERSIAN_CHAR_REGEX.test(text);
}

/**
 * Normalizes Persian/Arabic variants and spacing ONLY for search matching.
 * Never modifies displayed word entries.
 */
export function normalizeForSearch(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u200c\u200d\u200e\u200f]/g, ' ')
    .replace(/ي/g, 'ی')
    .replace(/ى/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/ة/g, 'ه')
    .replace(/[أإآ]/g, 'ا')
    .replace(/[\u064b-\u065f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function searchWords(words: WordEntry[], rawQuery: string): WordEntry[] {
  const query = normalizeForSearch(rawQuery);
  if (!query) {
    return [];
  }

  const compactQuery = query.replace(/\s+/g, '');

  const ranked: Array<{ entry: WordEntry; rank: number }> = [];

  for (const entry of words) {
    const wordNorm = normalizeForSearch(entry.word);
    const meaningNorm = normalizeForSearch(entry.meaning_fa);
    const synonymsNorm = normalizeForSearch(entry.synonyms);
    const mnemonicNorm = normalizeForSearch(entry.mnemonic_fa);
    const exEnNorm = normalizeForSearch(entry.example_en);
    const exFaNorm = normalizeForSearch(entry.example_fa);
    const lessonLabel = `lesson ${entry.lesson}`;

    let rank = -1;

    if (wordNorm === query) {
      rank = 0;
    } else if (wordNorm.startsWith(query)) {
      rank = 1;
    } else if (wordNorm.includes(query)) {
      rank = 2;
    } else if (
      meaningNorm.includes(query) ||
      meaningNorm.replace(/\s+/g, '').includes(compactQuery)
    ) {
      rank = 3;
    } else if (synonymsNorm.includes(query)) {
      rank = 4;
    } else if (
      mnemonicNorm.includes(query) ||
      mnemonicNorm.replace(/\s+/g, '').includes(compactQuery)
    ) {
      rank = 5;
    } else if (
      exEnNorm.includes(query) ||
      exFaNorm.includes(query) ||
      exFaNorm.replace(/\s+/g, '').includes(compactQuery)
    ) {
      rank = 6;
    } else if (lessonLabel === query || String(entry.lesson) === query) {
      rank = 7;
    }

    if (rank !== -1) {
      ranked.push({ entry, rank });
    }
  }

  ranked.sort((a, b) => {
    if (a.rank !== b.rank) return a.rank - b.rank;
    if (a.entry.lesson !== b.entry.lesson) return a.entry.lesson - b.entry.lesson;
    return a.entry.number - b.entry.number;
  });

  return ranked.map((r) => r.entry);
}

export const SPEECH_RATE_NORMAL = 0.92;
export const SPEECH_RATE_SLOW = 0.58;

export type SpeechSpeed = 'normal' | 'slow';

export function canSpeak(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function speakEnglishText(
  text: string,
  speed: SpeechSpeed | number = 'normal'
): void {
  if (!canSpeak() || !text.trim()) return;
  const rate =
    typeof speed === 'number'
      ? Math.max(0.4, Math.min(1.5, speed))
      : speed === 'slow'
        ? SPEECH_RATE_SLOW
        : SPEECH_RATE_NORMAL;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = rate;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech synthesis errors on restricted platforms
  }
}

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
}


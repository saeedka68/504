import type { LessonGroup, WordEntry } from '../types/word';
import { shuffleArray } from './progress';

export type QuizMode = 'en_to_fa' | 'fa_to_en' | 'fill_blank' | 'spelling';

export interface QuizModeOption {
  id: QuizMode;
  label: string;
}

export const QUIZ_MODES: QuizModeOption[] = [
  { id: 'en_to_fa', label: 'انگلیسی به فارسی' },
  { id: 'fa_to_en', label: 'فارسی به انگلیسی' },
  { id: 'fill_blank', label: 'جای خالی' },
  { id: 'spelling', label: 'املای لغت' },
];

export interface QuizOption {
  text: string;
  isCorrect: boolean;
}

export interface QuizBlankParts {
  before: string;
  answer: string;
  after: string;
}

export interface QuizQuestion {
  entry: WordEntry;
  options: QuizOption[];
  blankParts: QuizBlankParts | null;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function damerauDistance(a: string, b: string): number {
  const al = a.length;
  const bl = b.length;
  if (Math.abs(al - bl) > 2) return 99;
  const dp: number[][] = Array.from({ length: al + 1 }, () =>
    new Array<number>(bl + 1).fill(0)
  );
  for (let i = 0; i <= al; i++) dp[i][0] = i;
  for (let j = 0; j <= bl; j++) dp[0][j] = j;
  for (let i = 1; i <= al; i++) {
    for (let j = 1; j <= bl; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  return dp[al][bl];
}

const IRREGULAR_FORMS: Record<string, string[]> = {
  kneel: ['knelt'],
  shrink: ['shrank', 'shrunk'],
  weave: ['wove', 'woven'],
  sweep: ['swept'],
  weep: ['wept'],
  creep: ['crept'],
  flee: ['fled'],
  forbid: ['forbade', 'forbidden'],
  slay: ['slew', 'slain'],
  sting: ['stung'],
  swing: ['swung'],
  wrung: ['wring'],
};

/**
 * Splits `example_en` around the target word (including inflections and minor
 * source-data variations) without modifying `words.json`.
 */
export function extractSentenceBlank(
  exampleEn: string,
  targetWord: string
): QuizBlankParts | null {
  const sentence = (exampleEn || '').trim();
  const word = (targetWord || '').trim();
  if (!sentence || !word) return null;

  const candidates: string[] = [word];
  const lower = word.toLowerCase();

  if (IRREGULAR_FORMS[lower]) {
    candidates.push(...IRREGULAR_FORMS[lower]);
  }
  if (word.length > 4 && (lower.endsWith('e') || lower.endsWith('y'))) {
    candidates.push(word.slice(0, -1));
  }
  if (word.length > 5 && lower.endsWith('er')) {
    candidates.push(word.slice(0, -2));
  }
  if (word.length > 4 && lower.endsWith('s')) {
    candidates.push(word.slice(0, -1));
  }
  if (word.length > 3 && /[bcdfgklmnprstvz]$/i.test(word)) {
    candidates.push(word + word.slice(-1));
  }

  // 1. Word-boundary stem match (covers exact word + plural/past/gerund/etc.)
  for (const stem of candidates) {
    const regex = new RegExp(`\\b(${escapeRegex(stem)}[a-zA-Z]*)\\b`, 'i');
    const match = regex.exec(sentence);
    if (match && match.index !== undefined) {
      return {
        before: sentence.slice(0, match.index),
        answer: match[1],
        after: sentence.slice(match.index + match[1].length),
      };
    }
  }

  // 2. Fallback for missing space before word in source text (e.g. "breadbeckoned")
  const embeddedRegex = new RegExp(`(${escapeRegex(word)}[a-zA-Z]*)`, 'i');
  const embeddedMatch = embeddedRegex.exec(sentence);
  if (embeddedMatch && embeddedMatch.index !== undefined) {
    return {
      before: sentence.slice(0, embeddedMatch.index),
      answer: embeddedMatch[1],
      after: sentence.slice(embeddedMatch.index + embeddedMatch[1].length),
    };
  }

  // 3. Fuzzy token match for minor typos in source text (e.g. "abrod", "mythodoly")
  if (lower.length >= 5) {
    const tokenRegex = /[a-zA-Z]+/g;
    let bestMatch: { start: number; end: number; text: string; dist: number } | null = null;
    let token: RegExpExecArray | null;
    while ((token = tokenRegex.exec(sentence)) !== null) {
      const dist = damerauDistance(lower, token[0].toLowerCase());
      const maxAllowed = lower.length >= 7 ? 2 : 1;
      if (dist <= maxAllowed && (!bestMatch || dist < bestMatch.dist)) {
        bestMatch = {
          start: token.index,
          end: token.index + token[0].length,
          text: token[0],
          dist,
        };
      }
    }
    if (bestMatch) {
      return {
        before: sentence.slice(0, bestMatch.start),
        answer: bestMatch.text,
        after: sentence.slice(bestMatch.end),
      };
    }
  }

  return null;
}

export function normalizeSpelling(input: string): string {
  return input.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function isSpellingMatch(input: string, targetWord: string): boolean {
  const normalizedInput = normalizeSpelling(input);
  const normalizedTarget = normalizeSpelling(targetWord);
  if (!normalizedInput) return false;
  return normalizedInput === normalizedTarget;
}

export function buildSpellingHint(targetWord: string): string {
  const trimmed = targetWord.trim();
  if (!trimmed) return '';
  let revealed = false;
  return trimmed
    .split('')
    .map((ch) => {
      if (ch === ' ' || ch === '-' || ch === "'") return ch;
      if (!revealed) {
        revealed = true;
        return ch;
      }
      return '_';
    })
    .join(' ');
}

export function buildQuizQuestions(
  group: LessonGroup,
  allWords: WordEntry[],
  isReviewQuiz: boolean,
  mode: QuizMode
): QuizQuestion[] {
  const ordered = shuffleArray(group.words);

  return ordered.map((entry) => {
    const blankParts =
      mode === 'fill_blank' ? extractSentenceBlank(entry.example_en, entry.word) : null;

    if (mode === 'spelling') {
      return { entry, options: [], blankParts: null };
    }

    const useEnglishChoices = mode === 'fa_to_en' || mode === 'fill_blank';
    const extractValue = (item: WordEntry) =>
      (useEnglishChoices ? item.word : item.meaning_fa).trim();

    const correctText = extractValue(entry);
    const seen = new Set<string>([correctText.toLowerCase()]);
    const distractors: string[] = [];

    // Wrong choices come strictly from the SAME lesson with no duplicates first
    const sameLessonWords = isReviewQuiz
      ? allWords.filter((candidate) => candidate.lesson === entry.lesson)
      : group.words;

    const sameLessonPool = shuffleArray(
      sameLessonWords.filter(
        (candidate) =>
          !(candidate.lesson === entry.lesson && candidate.number === entry.number) &&
          extractValue(candidate) !== ''
      )
    );

    for (const candidate of sameLessonPool) {
      const text = extractValue(candidate);
      const norm = text.toLowerCase();
      if (!seen.has(norm)) {
        seen.add(norm);
        distractors.push(text);
      }
      if (distractors.length === 3) break;
    }

    // Only fall back if a lesson literally has fewer than 4 distinct choices
    if (distractors.length < 3) {
      const globalPool = shuffleArray(allWords);
      for (const candidate of globalPool) {
        const text = extractValue(candidate);
        const norm = text.toLowerCase();
        if (text && !seen.has(norm)) {
          seen.add(norm);
          distractors.push(text);
        }
        if (distractors.length === 3) break;
      }
    }

    const options = shuffleArray([
      { text: correctText, isCorrect: true },
      ...distractors.map((text) => ({ text, isCorrect: false })),
    ]);

    return { entry, options, blankParts };
  });
}

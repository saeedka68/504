import { useMemo } from 'react';
import type { ProgressMap, ReviewBoxMap, WordEntry } from '../types/word';
import { getWordKey } from '../utils/progress';
import { searchWords, toPersianDigits } from '../utils/text';
import { SearchInput } from './SearchInput';
import { WordCard } from './WordCard';

interface SearchViewProps {
  allWords: WordEntry[];
  progress: ProgressMap;
  reviewBox: ReviewBoxMap;
  favorites: Set<string>;
  query: string;
  onQueryChange: (value: string) => void;
  onSelectWord: (entry: WordEntry) => void;
  onToggleFavorite: (entry: WordEntry) => void;
}

const SAMPLE_QUERIES = ['abandon', 'jealous', 'حسود', 'شجاع', 'صرفه‌جویی', 'lesson 1'];

export function SearchView({
  allWords,
  progress,
  reviewBox,
  favorites,
  query,
  onQueryChange,
  onSelectWord,
  onToggleFavorite,
}: SearchViewProps) {
  const trimmed = query.trim();
  const results = useMemo(
    () => (trimmed ? searchWords(allWords, trimmed) : []),
    [allWords, trimmed]
  );

  return (
    <div className="animate-view-enter mx-auto w-full max-w-6xl px-4 pb-28 pt-6 sm:px-6 sm:pb-16 sm:pt-8">
      <section className="max-w-2xl pb-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          جستجوی لغات
        </h1>
        <p className="mt-2 text-sm text-white/80 tabular-nums">
          جستجو در میان تمام {toPersianDigits(allWords.length)} لغت بر اساس واژه انگلیسی، مترادف، مثال، معنی فارسی یا رمز حافظه.
        </p>

        <div className="mt-5">
          <SearchInput
            value={query}
            onChange={onQueryChange}
            autoFocus
            placeholder="جستجوی انگلیسی یا فارسی..."
          />
        </div>

        {!trimmed ? (
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-white/80">
            <span>نمونه:</span>
            {SAMPLE_QUERIES.map((sample) => {
              const isFa = /[\u0600-\u06FF]/.test(sample);
              return (
                <button
                  key={sample}
                  type="button"
                  onClick={() => onQueryChange(sample)}
                  dir={isFa ? 'rtl' : 'ltr'}
                  lang={isFa ? 'fa' : 'en'}
                  className="min-h-[34px] rounded-full border border-white/25 bg-white/12 px-3 py-1 font-medium text-white transition-colors hover:bg-white/22"
                >
                  {sample}
                </button>
              );
            })}
          </div>
        ) : null}
      </section>

      {trimmed ? (
        <section aria-live="polite">
          <div className="mb-4 flex items-center justify-between text-white">
            <h2 className="text-sm font-bold">نتایج یافت‌شده</h2>
            <span className="text-xs text-white/80 tabular-nums">
              {toPersianDigits(results.length)} لغت
            </span>
          </div>

          {results.length === 0 ? (
            <div className="surface-card rounded-3xl px-6 py-14 text-center">
              <p className="text-base font-bold text-[var(--card-text)]">
                لغتی با این عبارت پیدا نشد
              </p>
              <p className="mt-1.5 text-sm text-[var(--card-muted)]">
                املای واژه را بررسی کنید یا عبارت کوتاه‌تری وارد نمایید.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((entry) => {
                const key = getWordKey(entry);
                return (
                  <WordCard
                    key={key}
                    entry={entry}
                    status={progress[key]}
                    inReviewBox={Boolean(reviewBox[key])}
                    isFavorite={favorites.has(key)}
                    onToggleFavorite={onToggleFavorite}
                    showLessonContext
                    onSelect={onSelectWord}
                  />
                );
              })}
            </div>
          )}
        </section>
      ) : null}
    </div>
  );
}

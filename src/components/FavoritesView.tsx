import { useMemo } from 'react';
import { Heart } from 'lucide-react';
import type { ProgressMap, ReviewBoxMap, WordEntry } from '../types/word';
import { getWordKey } from '../utils/progress';
import { toPersianDigits } from '../utils/text';
import { WordCard } from './WordCard';

interface FavoritesViewProps {
  allWords: WordEntry[];
  favorites: Set<string>;
  progress: ProgressMap;
  reviewBox: ReviewBoxMap;
  onSelectWord: (entry: WordEntry) => void;
  onToggleFavorite: (entry: WordEntry) => void;
  onGoLessons: () => void;
}

export function FavoritesView({
  allWords,
  favorites,
  progress,
  reviewBox,
  onSelectWord,
  onToggleFavorite,
  onGoLessons,
}: FavoritesViewProps) {
  const favoriteWords = useMemo(
    () =>
      allWords
        .filter((entry) => favorites.has(getWordKey(entry)))
        .sort((a, b) =>
          a.lesson !== b.lesson ? a.lesson - b.lesson : a.number - b.number
        ),
    [allWords, favorites]
  );

  return (
    <div className="animate-view-enter mx-auto w-full max-w-6xl px-4 pb-32 pt-6 sm:px-6 sm:pb-32 sm:pt-8">
      <section className="flex flex-col gap-2 pb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            علاقه‌مندی‌ها
          </h1>
          {favoriteWords.length > 0 ? (
            <span className="inline-flex h-8 min-w-[32px] items-center justify-center rounded-full bg-[#f43f5e] px-2.5 text-sm font-extrabold text-white shadow-md tabular-nums">
              {toPersianDigits(favoriteWords.length)}
            </span>
          ) : null}
        </div>
        <p className="text-sm text-white/80">
          تمامی لغاتی که با آیکون قلب نشانه‌گذاری کرده‌اید در این بخش ذخیره می‌شوند.
        </p>
      </section>

      {favoriteWords.length === 0 ? (
        <section className="surface-card rounded-[28px] px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f43f5e]/12 text-[#f43f5e]">
            <Heart className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-xl font-extrabold text-[var(--card-text)]">
            هنوز لغتی به علاقه‌مندی‌ها اضافه نشده است
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--card-muted)]">
            روی آیکون قلب در کارت‌های درس یا صفحه جزئیات لغت ضربه بزنید تا لغت اینجا نمایش داده شود.
          </p>
          <button
            type="button"
            onClick={onGoLessons}
            className="cta-primary-quiz mt-6 inline-flex min-h-[46px] items-center rounded-full px-7 text-sm font-bold text-white"
          >
            مشاهده درس‌ها
          </button>
        </section>
      ) : (
        <section aria-label="لغات علاقه‌مندی">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {favoriteWords.map((entry) => {
              const key = getWordKey(entry);
              return (
                <WordCard
                  key={key}
                  entry={entry}
                  status={progress[key]}
                  inReviewBox={Boolean(reviewBox[key])}
                  isFavorite
                  showLessonContext
                  onToggleFavorite={onToggleFavorite}
                  onSelect={onSelectWord}
                />
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

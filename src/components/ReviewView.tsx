import { useMemo } from 'react';
import {
  Check,
  Heart,
  Layers,
  Play,
  RotateCcw,
  X,
} from 'lucide-react';
import type { ReviewBoxMap, WordEntry } from '../types/word';
import { getTodayDateKey, getWordKey } from '../utils/progress';
import { toPersianDigits } from '../utils/text';
import { SpeechPairButtons } from './SpeechButtons';

interface ReviewViewProps {
  allWords: WordEntry[];
  reviewBox: ReviewBoxMap;
  favorites: Set<string>;
  onSelectWord: (entry: WordEntry) => void;
  onToggleFavorite: (entry: WordEntry) => void;
  onMarkCorrectToday: (entry: WordEntry) => void;
  onRemoveFromBox: (entry: WordEntry) => void;
  onStartReviewQuiz: () => void;
  onStartReviewFlashcards: () => void;
  onGoLessons: () => void;
}

export function ReviewView({
  allWords,
  reviewBox,
  favorites,
  onSelectWord,
  onToggleFavorite,
  onMarkCorrectToday,
  onRemoveFromBox,
  onStartReviewQuiz,
  onStartReviewFlashcards,
  onGoLessons,
}: ReviewViewProps) {
  const todayKey = getTodayDateKey();

  const reviewEntries = useMemo(
    () =>
      allWords
        .filter((entry) => Boolean(reviewBox[getWordKey(entry)]))
        .sort((a, b) =>
          a.lesson !== b.lesson ? a.lesson - b.lesson : a.number - b.number
        ),
    [allWords, reviewBox]
  );

  return (
    <div className="animate-view-enter mx-auto w-full max-w-6xl px-4 pb-28 pt-6 sm:px-6 sm:pb-16 sm:pt-8">
      <section className="flex flex-col gap-4 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              جعبه مرور
            </h1>
            {reviewEntries.length > 0 ? (
              <span className="inline-flex h-8 min-w-[32px] items-center justify-center rounded-full bg-[#f97316] px-2.5 text-sm font-extrabold text-white shadow-md tabular-nums">
                {toPersianDigits(reviewEntries.length)}
              </span>
            ) : null}
          </div>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/80">
            هر لغت پس از ۳ پاسخ درست در ۳ روز مختلف به‌صورت خودکار از این جعبه خارج می‌شود. پاسخ اشتباه یا «نمی‌دانم» شمارش را صفر می‌کند.
          </p>
        </div>

        {reviewEntries.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onStartReviewQuiz}
              className="cta-primary-quiz inline-flex min-h-[46px] items-center gap-2 rounded-2xl px-5 text-sm font-extrabold text-white"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>آزمون جعبه مرور</span>
            </button>

            <button
              type="button"
              onClick={onStartReviewFlashcards}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl border border-white/25 bg-white/14 px-5 text-sm font-bold text-white backdrop-blur-md transition-colors hover:bg-white/24"
            >
              <Layers className="h-4 w-4 text-[#5eead4]" />
              <span>فلش‌کارت</span>
            </button>
          </div>
        ) : null}
      </section>

      {reviewEntries.length === 0 ? (
        <section className="surface-card rounded-[28px] px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--card-subtle)] text-[#f97316]">
            <RotateCcw className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-xl font-extrabold text-[var(--card-text)]">
            جعبه مرور شما خالی است
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--card-muted)]">
            لغاتی که در آزمون‌ها اشتباه پاسخ دهید یا دکمه «نمی‌دانم» را بزنید، به‌صورت خودکار اینجا اضافه می‌شوند.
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
        <section aria-label="لغات داخل جعبه مرور">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {reviewEntries.map((entry) => {
              const key = getWordKey(entry);
              const boxItem = reviewBox[key];
              const streakCount = boxItem?.streakDays.length ?? 0;
              const checkedToday = boxItem?.streakDays.includes(todayKey) ?? false;
              const isFav = favorites.has(key);

              return (
                <article
                  key={key}
                  className="surface-card flex flex-col justify-between rounded-[24px] p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectWord(entry)}
                        className="min-w-0 flex-1 text-right"
                      >
                        <div className="flex flex-wrap items-center gap-x-2 text-[11px] font-medium text-[var(--card-muted)] tabular-nums">
                          <span>درس {toPersianDigits(entry.lesson)}</span>
                          <span aria-hidden="true">·</span>
                          <span>شماره {toPersianDigits(entry.number)}</span>
                          {entry.pos ? (
                            <>
                              <span aria-hidden="true">·</span>
                              <span dir="ltr" lang="en" className="italic">
                                {entry.pos}
                              </span>
                            </>
                          ) : null}
                        </div>
                        <h3
                          dir="ltr"
                          lang="en"
                          className="mt-1.5 text-right text-xl font-bold text-[var(--card-text)] hover:text-[var(--accent-blue)]"
                        >
                          {entry.word}
                        </h3>
                      </button>

                      <div className="flex shrink-0 items-center">
                        <button
                          type="button"
                          onClick={() => onToggleFavorite(entry)}
                          aria-label={isFav ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
                          className={`flex h-9 w-9 items-center justify-center rounded-full hover:bg-[var(--card-subtle)] ${
                            isFav ? 'text-[#f43f5e]' : 'text-[#94a3b8]'
                          }`}
                        >
                          <Heart
                            className="h-4 w-4"
                            fill={isFav ? 'currentColor' : 'none'}
                          />
                        </button>
                        <SpeechPairButtons
                          text={entry.word}
                          label={entry.word}
                          size="sm"
                          iconOnly
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectWord(entry)}
                      className="mt-3 w-full border-t border-[var(--card-divider)] pt-3 text-right"
                    >
                      <p dir="rtl" lang="fa" className="text-sm font-medium leading-[1.85] text-[var(--card-text)]">
                        {entry.meaning_fa}
                      </p>
                    </button>

                    {/* 3-Different-Days Mastery Progress Indicator */}
                    <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-[var(--card-subtle)] px-3 py-2">
                      <span className="text-[11px] font-bold text-[var(--card-muted)] tabular-nums">
                        {checkedToday
                          ? `${toPersianDigits(streakCount)} از ۳ روز (امروز ثبت شد)`
                          : `${toPersianDigits(streakCount)} از ۳ روز مختلف`}
                      </span>
                      <div className="flex items-center gap-1.5" aria-hidden="true">
                        {[0, 1, 2].map((dotIdx) => (
                          <span
                            key={dotIdx}
                            className={`h-2.5 w-2.5 rounded-full transition-colors ${
                              dotIdx < streakCount
                                ? 'bg-[#10b981]'
                                : 'bg-[#cbd5e1] dark:bg-[#334155]'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      disabled={checkedToday}
                      onClick={() => onMarkCorrectToday(entry)}
                      className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#10b981]/14 px-3 text-xs font-bold text-[#047857] transition-colors hover:bg-[#10b981]/24 disabled:opacity-55 dark:text-[#6ee7b7]"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>{checkedToday ? 'امروز مرور شد' : 'پاسخ درست امروز'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onRemoveFromBox(entry)}
                      aria-label={`حذف ${entry.word} از جعبه مرور`}
                      className="inline-flex min-h-[40px] w-10 shrink-0 items-center justify-center rounded-xl text-[var(--card-muted)] transition-colors hover:bg-[var(--card-subtle)] hover:text-[#ef4444]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

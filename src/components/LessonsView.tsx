import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  Flame,
  Heart,
  Layers,
  Play,
  RotateCcw,
} from 'lucide-react';
import type {
  LessonGroup,
  ProgressMap,
  QuizScoresMap,
  ReviewBoxMap,
  WordEntry,
} from '../types/word';
import {
  getLessonProgress,
  getOverallProgress,
  getWordKey,
  type DailyHabitStats,
} from '../utils/progress';
import { searchWords, toPersianDigits } from '../utils/text';
import { ProgressRing } from './ProgressRing';
import { SearchInput } from './SearchInput';
import { WordCard } from './WordCard';

interface LessonsViewProps {
  allWords: WordEntry[];
  lessons: LessonGroup[];
  progress: ProgressMap;
  reviewBox: ReviewBoxMap;
  favorites: Set<string>;
  quizScores: QuizScoresMap;
  query: string;
  onQueryChange: (value: string) => void;
  onSelectLesson: (lessonNumber: number) => void;
  onSelectWord: (entry: WordEntry, fromSearch: boolean) => void;
  onToggleFavorite: (entry: WordEntry) => void;
  onOpenReview: () => void;
  onStartReviewQuiz: () => void;
  onStartReviewFlashcards: () => void;
  dailyHabit: DailyHabitStats;
  onOpenProgress: () => void;
}

export function LessonsView({
  allWords,
  lessons,
  progress,
  reviewBox,
  favorites,
  quizScores,
  query,
  onQueryChange,
  onSelectLesson,
  onSelectWord,
  onToggleFavorite,
  onOpenReview,
  onStartReviewQuiz,
  onStartReviewFlashcards,
  dailyHabit,
  onOpenProgress,
}: LessonsViewProps) {
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  const hasQuery = query.trim().length > 0;
  const searchResults = useMemo(
    () => (hasQuery ? searchWords(allWords, query) : []),
    [allWords, query, hasQuery]
  );

  const favoriteWords = useMemo(
    () =>
      allWords.filter((entry) => favorites.has(getWordKey(entry))),
    [allWords, favorites]
  );

  const overall = useMemo(
    () => getOverallProgress(allWords, progress, reviewBox),
    [allWords, progress, reviewBox]
  );

  const reviewCount = useMemo(
    () => Object.keys(reviewBox).length,
    [reviewBox]
  );

  return (
    <div className="animate-view-enter mx-auto w-full max-w-6xl px-4 pb-28 pt-5 sm:px-6 sm:pb-16 sm:pt-8">
      {/* Hero Header & Search */}
      <section className="flex flex-col gap-5 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            لغات ۵۰۴
          </h1>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-white/80 tabular-nums">
            <span>{toPersianDigits(lessons.length)} درس</span>
            <span aria-hidden="true">·</span>
            <span>{toPersianDigits(allWords.length)} لغت</span>
            <span aria-hidden="true">·</span>
            <span>{toPersianDigits(overall.known)} یاد گرفته</span>
            {favorites.size > 0 ? (
              <>
                <span aria-hidden="true">·</span>
                <span>{toPersianDigits(favorites.size)} علاقه‌مندی</span>
              </>
            ) : null}
          </p>
        </div>

        <div className="w-full md:max-w-sm">
          <SearchInput
            value={query}
            onChange={onQueryChange}
            placeholder="جستجوی لغت انگلیسی یا معنی فارسی..."
          />
        </div>
      </section>

      {/* Review Box ("جعبه مرور") on the Home Screen */}
      {!hasQuery ? (
        <section
          aria-label="جعبه مرور"
          className="surface-card mb-7 rounded-[26px] p-5 sm:p-6"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={onOpenReview}
              className="flex min-w-0 flex-1 items-center gap-4 text-right"
            >
              <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#f97316] to-[#fb923c] text-white shadow-lg">
                <RotateCcw className="h-6 w-6" />
                {reviewCount > 0 ? (
                  <span className="absolute -left-2 -top-2 inline-flex h-6 min-w-[24px] items-center justify-center rounded-full bg-[#0f3d7a] px-1.5 text-xs font-extrabold text-white ring-2 ring-white tabular-nums">
                    {toPersianDigits(reviewCount)}
                  </span>
                ) : null}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-extrabold text-[var(--card-text)] sm:text-xl">
                    جعبه مرور
                  </h2>
                  <span className="text-xs font-bold text-[#ea580c] dark:text-[#fdba74] tabular-nums">
                    {reviewCount > 0
                      ? `${toPersianDigits(reviewCount)} لغت نیازمند مرور`
                      : 'خالی'}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--card-muted)] sm:text-sm">
                  {reviewCount > 0
                    ? 'هر لغت پس از ۳ پاسخ درست در ۳ روز مختلف از جعبه خارج می‌شود.'
                    : 'لغات اشتباه یا «نمی‌دانم» در آزمون‌ها خودکار به این جعبه اضافه می‌شوند.'}
                </p>
              </div>
            </button>

            <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
              {reviewCount > 0 ? (
                <>
                  <button
                    type="button"
                    onClick={onStartReviewQuiz}
                    className="cta-primary-quiz inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-2xl px-4 text-sm font-bold text-white sm:flex-initial"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>آزمون مرور</span>
                  </button>
                  <button
                    type="button"
                    onClick={onStartReviewFlashcards}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[var(--card-subtle)] px-4 text-sm font-semibold text-[var(--card-text)] transition-colors hover:bg-[var(--card-subtle-hover)] sm:flex-initial"
                  >
                    <Layers className="h-4 w-4 text-[var(--accent-blue)]" />
                    <span>فلش‌کارت</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={onOpenReview}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl bg-[var(--card-subtle)] px-4 text-sm font-semibold text-[var(--card-text)] transition-colors hover:bg-[var(--card-subtle-hover)]"
                >
                  <span>مشاهده جعبه</span>
                  <ChevronLeft className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </section>
      ) : null}

      {/* Daily Habit Summary Card ("هدف روزانه") */}
      {!hasQuery ? (
        <section aria-label="هدف روزانه" className="mb-7">
          <button
            type="button"
            onClick={onOpenProgress}
            className="surface-card-interactive flex w-full items-center justify-between gap-4 rounded-[26px] p-4 text-right sm:px-6 sm:py-5"
          >
            <div className="flex min-w-0 flex-1 items-center gap-4">
              <ProgressRing
                percent={dailyHabit.progressPercent}
                size={58}
                strokeWidth={5.5}
                trackColor="rgba(148, 163, 184, 0.24)"
                progressColor={dailyHabit.goalReachedToday ? '#10b981' : '#14b8a6'}
                textClassName="text-[var(--card-text)] !text-xs"
                label={`پیشرفت هدف روزانه: ${dailyHabit.progressPercent} درصد`}
              />

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-extrabold text-[var(--card-text)] sm:text-lg">
                    هدف روزانه
                  </h2>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums ${
                      dailyHabit.currentStreak > 0
                        ? 'bg-[#f97316]/15 text-[#ea580c] dark:text-[#fdba74]'
                        : 'bg-[var(--card-subtle)] text-[var(--card-muted)]'
                    }`}
                  >
                    <Flame className="h-3.5 w-3.5" />
                    <span>{toPersianDigits(dailyHabit.currentStreak)} روز پیاپی</span>
                  </span>
                </div>
                <p className="mt-1 text-xs text-[var(--card-muted)] tabular-nums sm:text-sm">
                  {dailyHabit.goalReachedToday
                    ? `آفرین! هدف امروز (${toPersianDigits(dailyHabit.dailyGoal)} لغت) کامل شد.`
                    : `${toPersianDigits(dailyHabit.todayCount)} از ${toPersianDigits(dailyHabit.dailyGoal)} لغت امروز خوانده شده · تنظیم هدف و یادآور`}
                </p>
              </div>
            </div>

            <ChevronLeft className="h-5 w-5 shrink-0 text-[var(--card-muted)]" />
          </button>
        </section>
      ) : null}

      {hasQuery ? (
        <section aria-live="polite">
          <div className="mb-4 flex items-center justify-between text-white">
            <h2 className="text-sm font-bold">نتایج جستجو</h2>
            <span className="text-xs text-white/80 tabular-nums">
              {toPersianDigits(searchResults.length)} لغت
            </span>
          </div>

          {searchResults.length === 0 ? (
            <div className="surface-card rounded-3xl px-6 py-14 text-center">
              <p className="text-base font-bold text-[var(--card-text)]">
                لغتی با این عبارت پیدا نشد
              </p>
              <p className="mt-1.5 text-sm text-[var(--card-muted)]">
                واژه انگلیسی یا معنی فارسی دیگری را امتحان کنید.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {searchResults.map((entry) => {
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
                    onSelect={(item) => onSelectWord(item, true)}
                  />
                );
              })}
            </div>
          )}
        </section>
      ) : (
        <section>
          {/* Toggle between All Lessons and Favorites */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-white">
              {showFavoritesOnly
                ? `علاقه‌مندی‌ها (${toPersianDigits(favoriteWords.length)})`
                : `درس‌های ۱ تا ${toPersianDigits(lessons.length)}`}
            </h2>

            <div className="inline-flex items-center gap-1 rounded-2xl border border-white/18 bg-white/10 p-1 backdrop-blur-md">
              <button
                type="button"
                onClick={() => setShowFavoritesOnly(false)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  !showFavoritesOnly
                    ? 'bg-white text-[#0f3d7a] shadow-sm'
                    : 'text-white/85 hover:text-white'
                }`}
              >
                همه درس‌ها
              </button>
              <button
                type="button"
                onClick={() => setShowFavoritesOnly(true)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  showFavoritesOnly
                    ? 'bg-white text-[#0f3d7a] shadow-sm'
                    : 'text-white/85 hover:text-white'
                }`}
              >
                <Heart
                  className="h-3.5 w-3.5"
                  fill={showFavoritesOnly ? '#f43f5e' : 'none'}
                  stroke={showFavoritesOnly ? '#f43f5e' : 'currentColor'}
                />
                <span>علاقه‌مندی ({toPersianDigits(favorites.size)})</span>
              </button>
            </div>
          </div>

          {showFavoritesOnly ? (
            favoriteWords.length === 0 ? (
              <div className="surface-card rounded-3xl px-6 py-14 text-center">
                <Heart className="mx-auto h-9 w-9 text-[#94a3b8]" />
                <p className="mt-3 text-base font-bold text-[var(--card-text)]">
                  هنوز لغتی را ذخیره نکرده‌اید
                </p>
                <p className="mt-1.5 text-sm text-[var(--card-muted)]">
                  با لمس آیکون قلب روی هر کارت لغت، آن را به لیست علاقه‌مندی‌ها اضافه کنید.
                </p>
              </div>
            ) : (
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
                      onToggleFavorite={onToggleFavorite}
                      showLessonContext
                      onSelect={(item) => onSelectWord(item, false)}
                    />
                  );
                })}
              </div>
            )
          ) : (
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {lessons.map((group) => {
                const previewWords = group.words
                  .slice(0, 3)
                  .map((w) => w.word)
                  .join(' · ');
                const stats = getLessonProgress(group, progress, reviewBox);
                const lastQuiz = quizScores[group.lesson];
                const ringPercent = lastQuiz ? lastQuiz.percent : 0;

                return (
                  <button
                    key={group.lesson}
                    type="button"
                    onClick={() => onSelectLesson(group.lesson)}
                    className="surface-card-interactive group flex min-h-[126px] flex-col justify-between rounded-[22px] p-4 text-right focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2dd4bf]"
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-2">
                          <span className="text-2xl font-extrabold text-[var(--accent-blue)] tabular-nums">
                            {toPersianDigits(group.lesson)}
                          </span>
                          <span className="text-sm font-bold text-[var(--card-text)]">
                            درس {toPersianDigits(group.lesson)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] font-medium text-[var(--card-muted)] tabular-nums">
                          {toPersianDigits(stats.known)} از {toPersianDigits(stats.total)} یاد گرفته
                          {stats.review > 0 ? ` · ${toPersianDigits(stats.review)} مرور` : ''}
                        </p>
                      </div>

                      <ProgressRing
                        percent={ringPercent}
                        size={48}
                        strokeWidth={4}
                        trackColor="rgba(148, 163, 184, 0.25)"
                        progressColor={
                          lastQuiz
                            ? ringPercent >= 80
                              ? '#10b981'
                              : ringPercent >= 50
                                ? '#14b8a6'
                                : '#f97316'
                            : '#94a3b8'
                        }
                        textClassName="text-[var(--card-text)]"
                        label={`نمره آخرین آزمون درس ${group.lesson}: ${ringPercent} درصد`}
                      />
                    </div>

                    <div className="mt-3 flex w-full items-center justify-between gap-2 border-t border-[var(--card-divider)] pt-2.5">
                      <p
                        dir="ltr"
                        lang="en"
                        className="truncate text-left text-xs font-medium text-[var(--card-muted)]"
                      >
                        {previewWords}
                      </p>
                      <ChevronLeft className="h-4 w-4 shrink-0 text-[var(--card-muted)] transition-transform group-hover:-translate-x-0.5 group-hover:text-[var(--accent-blue)]" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

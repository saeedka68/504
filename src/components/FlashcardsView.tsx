import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  RotateCcw,
  Shuffle,
} from 'lucide-react';
import type { LessonGroup, ProgressMap, ReviewBoxMap, WordEntry, WordStatus } from '../types/word';
import type { NotesMap } from '../utils/backup';
import {
  getLessonProgress,
  getWordKey,
  shuffleArray,
} from '../utils/progress';
import { toPersianDigits } from '../utils/text';
import { SpeechPairButtons } from './SpeechButtons';

interface FlashcardsViewProps {
  group: LessonGroup;
  progress: ProgressMap;
  reviewBox: ReviewBoxMap;
  notes?: NotesMap;
  isReviewDeck?: boolean;
  backLabel?: string;
  onMarkWord: (entry: WordEntry, status: WordStatus) => void;
  onWordViewed?: (entry: WordEntry) => void;
  onResetLessonProgress: (lessonNumber: number) => void;
  onBackToLesson: () => void;
}

export function FlashcardsView({
  group,
  progress,
  reviewBox,
  notes,
  isReviewDeck = false,
  backLabel,
  onMarkWord,
  onWordViewed,
  onResetLessonProgress,
  onBackToLesson,
}: FlashcardsViewProps) {
  const [deck, setDeck] = useState<WordEntry[]>(() => group.words);
  const [isShuffled, setIsShuffled] = useState(false);
  const [reviewOnly, setReviewOnly] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setDeck(group.words);
    setIsShuffled(false);
    setReviewOnly(false);
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsComplete(false);
    setConfirmReset(false);
  }, [group.lesson, group.words]);

  const stats = useMemo(
    () => getLessonProgress(group, progress, reviewBox),
    [group, progress, reviewBox]
  );

  const currentEntry = deck[currentIndex] ?? null;
  const currentKey = currentEntry ? getWordKey(currentEntry) : '';
  const currentBoxItem = currentEntry ? reviewBox[currentKey] : undefined;
  const currentNote = currentKey && notes ? (notes[currentKey] ?? '').trim() : '';
  const currentStatus: WordStatus | undefined = currentEntry
    ? progress[currentKey]
    : undefined;

  useEffect(() => {
    if (!isComplete && currentEntry && onWordViewed) {
      onWordViewed(currentEntry);
    }
  }, [currentEntry, isComplete, onWordViewed]);

  const progressRatio =
    stats.total > 0 ? Math.round((stats.known / stats.total) * 100) : 0;

  const handleFlip = useCallback(() => {
    if (!isComplete) {
      setIsFlipped((prev) => !prev);
    }
  }, [isComplete]);

  const handlePrev = useCallback(() => {
    if (isComplete) {
      setIsComplete(false);
      setIsFlipped(false);
      setCurrentIndex(Math.max(0, deck.length - 1));
      return;
    }
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      setIsFlipped(false);
    }
  }, [currentIndex, deck.length, isComplete]);

  const handleNext = useCallback(() => {
    if (isComplete) return;
    if (currentIndex < deck.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setIsFlipped(false);
    }
  }, [currentIndex, deck.length, isComplete]);

  const handleShuffle = () => {
    const base = reviewOnly
      ? group.words.filter((w) => Boolean(reviewBox[getWordKey(w)]))
      : group.words;
    const source = base.length > 0 ? base : group.words;
    setDeck(shuffleArray(source));
    setIsShuffled(true);
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsComplete(false);
  };

  const handleRestoreOrder = () => {
    setDeck(group.words);
    setIsShuffled(false);
    setReviewOnly(false);
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsComplete(false);
  };

  const handleRestartDeck = () => {
    setDeck(isShuffled ? shuffleArray(group.words) : group.words);
    setReviewOnly(false);
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsComplete(false);
  };

  const handlePracticeFlagged = () => {
    const flagged = group.words.filter(
      (w) => Boolean(reviewBox[getWordKey(w)]) || progress[getWordKey(w)] === 'review'
    );
    if (flagged.length === 0) return;
    setDeck(isShuffled ? shuffleArray(flagged) : flagged);
    setReviewOnly(true);
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsComplete(false);
  };

  const handleRate = (status: WordStatus) => {
    if (!currentEntry) return;
    onMarkWord(currentEntry, status);
    if (currentIndex < deck.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setIsFlipped(false);
    } else {
      setIsFlipped(false);
      setIsComplete(true);
    }
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA' ||
        document.activeElement?.tagName === 'BUTTON'
      ) {
        return;
      }
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        handleFlip();
      } else if (event.key === 'ArrowRight') {
        handlePrev();
      } else if (event.key === 'ArrowLeft') {
        handleNext();
      } else if (event.key === 'Escape') {
        onBackToLesson();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleFlip, handlePrev, handleNext, onBackToLesson]);

  return (
    <div className="animate-view-enter mx-auto w-full max-w-2xl px-4 pb-28 pt-5 sm:px-6 sm:pb-16 sm:pt-7">
      <div className="hidden pb-3 sm:block">
        <button
          type="button"
          onClick={onBackToLesson}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/80 transition-colors hover:text-white"
        >
          <ArrowRight className="h-3.5 w-3.5" />
          <span>{backLabel ?? `درس ${toPersianDigits(group.lesson)}`}</span>
        </button>
      </div>

      {/* Header & Progress */}
      <section className="pb-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl tabular-nums">
              {isReviewDeck
                ? 'فلش‌کارت جعبه مرور'
                : `فلش‌کارت درس ${toPersianDigits(group.lesson)}`}
            </h1>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-white/80 sm:text-sm tabular-nums">
              <span>{toPersianDigits(stats.known)} از {toPersianDigits(stats.total)} یاد گرفته</span>
              {stats.review > 0 ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#fdba74]">
                    {toPersianDigits(stats.review)} در جعبه مرور
                  </span>
                </>
              ) : null}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {isShuffled || reviewOnly ? (
              <button
                type="button"
                onClick={handleRestoreOrder}
                className="min-h-[38px] rounded-full px-3 text-xs font-semibold text-white/80 hover:bg-white/15 hover:text-white"
              >
                ترتیب اولیه
              </button>
            ) : null}

            <button
              type="button"
              onClick={handleShuffle}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold backdrop-blur-md transition-colors ${
                isShuffled
                  ? 'border-[#2dd4bf] bg-[#14b8a6]/30 text-white'
                  : 'border-white/25 bg-white/14 text-white hover:bg-white/24'
              }`}
            >
              <Shuffle className="h-4 w-4" />
              <span>بُر زدن</span>
            </button>
          </div>
        </div>

        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/22">
          <div
            className="h-full origin-right rounded-full bg-gradient-to-l from-[#2dd4bf] to-[#10b981] transition-transform duration-300"
            style={{ transform: `scaleX(${progressRatio / 100})` }}
          />
        </div>
      </section>

      {isComplete || !currentEntry ? (
        <section className="surface-card rounded-[28px] px-6 py-11 text-center sm:px-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#10b981]/18 text-[#059669] dark:text-[#34d399]">
            <Check className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-2xl font-extrabold text-[var(--card-text)]">
            دور مرور تمام شد
          </h2>
          <p className="mt-2 text-sm text-[var(--card-muted)] tabular-nums">
            {isReviewDeck
              ? 'پاسخ‌های درست امروز شما در جعبه مرور ثبت شدند.'
              : `${toPersianDigits(stats.known)} از ${toPersianDigits(stats.total)} لغت علامت‌گذاری شده‌اند.`}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            {stats.review > 0 ? (
              <button
                type="button"
                onClick={handlePracticeFlagged}
                className="cta-primary-quiz inline-flex min-h-[46px] items-center gap-2 rounded-full px-6 text-sm font-bold text-white"
              >
                <RotateCcw className="h-4 w-4" />
                <span>مرور دوباره ({toPersianDigits(stats.review)})</span>
              </button>
            ) : null}

            <button
              type="button"
              onClick={handleRestartDeck}
              className="inline-flex min-h-[46px] items-center rounded-full bg-[var(--card-subtle)] px-6 text-sm font-bold text-[var(--card-text)] hover:bg-[var(--card-subtle-hover)]"
            >
              شروع مجدد
            </button>

            <button
              type="button"
              onClick={onBackToLesson}
              className="inline-flex min-h-[46px] items-center rounded-full px-4 text-sm font-semibold text-[var(--card-muted)] hover:bg-[var(--card-subtle)]"
            >
              بازگشت
            </button>
          </div>
        </section>
      ) : (
        <>
          <div className="mb-3 flex items-center justify-between text-xs font-semibold text-white/85 tabular-nums">
            <span>
              کارت {toPersianDigits(currentIndex + 1)} از {toPersianDigits(deck.length)}
            </span>
            <span>
              {currentBoxItem
                ? `جعبه مرور · ${toPersianDigits(currentBoxItem.streakDays.length)} از ۳ روز`
                : currentStatus === 'known'
                  ? 'وضعیت: بلدم'
                  : 'بررسی‌نشده'}
            </span>
          </div>

          <div className="flashcard-perspective">
            <div
              role="button"
              tabIndex={0}
              onClick={handleFlip}
              onKeyDown={(event) => {
                if (event.key === ' ' || event.key === 'Enter') {
                  event.preventDefault();
                  handleFlip();
                }
              }}
              className={`flashcard-inner cursor-pointer select-none rounded-[28px] ${
                isFlipped ? 'is-flipped' : ''
              }`}
            >
              {/* Front */}
              <div className="flashcard-face surface-card flex min-h-[320px] flex-col justify-between rounded-[28px] p-6 sm:min-h-[360px] sm:p-9">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--card-muted)] tabular-nums">
                    درس {toPersianDigits(currentEntry.lesson)} · #{toPersianDigits(currentEntry.number)}
                  </span>

                  <SpeechPairButtons
                    text={currentEntry.word}
                    label={currentEntry.word}
                    size="sm"
                  />
                </div>

                <div className="my-auto py-6 text-center">
                  <h2
                    dir="ltr"
                    lang="en"
                    className="break-words text-4xl font-extrabold tracking-tight text-[var(--card-text)] sm:text-5xl"
                  >
                    {currentEntry.word}
                  </h2>
                  <p
                    dir="ltr"
                    lang="en"
                    className="mt-3 text-base italic text-[var(--card-muted)]"
                  >
                    {currentEntry.pos || '—'}
                  </p>
                </div>

                <p className="text-center text-xs font-medium text-[var(--card-muted)]">
                  برای دیدن معنی و مثال، کارت را لمس کنید
                </p>
              </div>

              {/* Back */}
              <div className="flashcard-face flashcard-back surface-card flex min-h-[320px] flex-col justify-between rounded-[28px] p-6 sm:min-h-[360px] sm:p-8">
                <div className="flex items-center justify-between gap-3 border-b border-[var(--card-divider)] pb-3">
                  <div className="min-w-0">
                    <span dir="ltr" lang="en" className="text-base font-bold text-[var(--card-text)]">
                      {currentEntry.word}
                    </span>
                    {currentEntry.pos ? (
                      <span dir="ltr" lang="en" className="mr-2 text-xs italic text-[var(--card-muted)]">
                        {currentEntry.pos}
                      </span>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-2">
                    <SpeechPairButtons
                      text={currentEntry.word}
                      label={currentEntry.word}
                      size="sm"
                      iconOnly
                    />
                    <span className="text-xs text-[var(--card-muted)]">بازگشت</span>
                  </div>
                </div>

                <div className="my-4 flex-1 space-y-3.5">
                  <div>
                    <p className="text-[11px] font-bold text-[var(--card-muted)]">معنی</p>
                    <p
                      dir="rtl"
                      lang="fa"
                      className="mt-1 text-xl font-extrabold leading-[1.7] text-[var(--accent-blue)] sm:text-2xl"
                    >
                      {currentEntry.meaning_fa || '—'}
                    </p>
                  </div>

                  <div
                    className="rounded-2xl p-3.5"
                    style={{ backgroundColor: 'var(--mnemonic-bg)' }}
                  >
                    <p className="text-[11px] font-bold opacity-80" style={{ color: 'var(--mnemonic-text)' }}>
                      رمز حافظه
                    </p>
                    <p
                      dir="rtl"
                      lang="fa"
                      className="mt-1 text-sm leading-[1.85]"
                      style={{ color: 'var(--mnemonic-text)' }}
                    >
                      {currentEntry.mnemonic_fa || '—'}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[var(--card-subtle)] p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[11px] font-bold text-[var(--card-muted)]">مثال</p>
                      {currentEntry.example_en ? (
                        <SpeechPairButtons
                          text={currentEntry.example_en}
                          label="مثال"
                          size="sm"
                        />
                      ) : null}
                    </div>
                    <p
                      dir="ltr"
                      lang="en"
                      className="mt-1.5 text-left text-sm leading-[1.65] text-[var(--card-text)]"
                    >
                      {currentEntry.example_en || '—'}
                    </p>
                    {currentEntry.example_fa ? (
                      <p
                        dir="rtl"
                        lang="fa"
                        className="mt-2 border-t border-[var(--card-divider)] pt-2 text-xs leading-[1.85] text-[var(--card-muted)]"
                      >
                        {currentEntry.example_fa}
                      </p>
                    ) : null}
                  </div>

                  {currentNote ? (
                    <div className="rounded-2xl border border-[#14b8a6]/30 bg-[#14b8a6]/10 p-3.5">
                      <p className="text-[11px] font-bold text-[#0f766e] dark:text-[#5eead4]">
                        یادداشت شخصی
                      </p>
                      <p
                        dir="auto"
                        className="mt-1 whitespace-pre-wrap text-sm leading-[1.85] text-[var(--card-text)]"
                      >
                        {currentNote}
                      </p>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </div>

          {/* Review again / I know it */}
          <div className="mt-5 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleRate('review')}
              className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border border-[#fb923c]/50 bg-[#f97316] px-4 text-sm font-extrabold text-white shadow-lg shadow-orange-600/25 transition-transform hover:brightness-105 active:scale-95"
            >
              <RotateCcw className="h-4 w-4 shrink-0" />
              <span>مرور دوباره</span>
            </button>

            <button
              type="button"
              onClick={() => handleRate('known')}
              className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-[#10b981] px-4 text-sm font-extrabold text-white shadow-lg shadow-emerald-600/25 transition-transform hover:brightness-105 active:scale-95"
            >
              <Check className="h-4 w-4 shrink-0" />
              <span>بلدم</span>
            </button>
          </div>

          <nav
            aria-label="جابه جایی بین کارت‌ها"
            className="mt-4 flex items-center justify-between gap-3"
          >
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={handlePrev}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-white/25 bg-white/14 px-4 text-xs font-bold text-white backdrop-blur-md hover:bg-white/24 disabled:opacity-35"
            >
              <ArrowRight className="h-4 w-4" />
              <span>قبلی</span>
            </button>

            <button
              type="button"
              onClick={handleFlip}
              className="min-h-[42px] rounded-full px-4 text-xs font-semibold text-white/85 hover:bg-white/15"
            >
              {isFlipped ? 'نمایش رو' : 'برگرداندن'}
            </button>

            <button
              type="button"
              disabled={currentIndex >= deck.length - 1}
              onClick={handleNext}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-white/25 bg-white/14 px-4 text-xs font-bold text-white backdrop-blur-md hover:bg-white/24 disabled:opacity-35"
            >
              <span>بعدی</span>
              <ArrowLeft className="h-4 w-4" />
            </button>
          </nav>

          {!isReviewDeck && (stats.known > 0 || stats.review > 0) ? (
            <div className="mt-7 flex justify-center">
              {confirmReset ? (
                <div className="flex items-center gap-3 text-xs text-white/90">
                  <span>پاک کردن پیشرفت درس {toPersianDigits(group.lesson)}؟</span>
                  <button
                    type="button"
                    onClick={() => {
                      onResetLessonProgress(group.lesson);
                      setConfirmReset(false);
                      setReviewOnly(false);
                      setDeck(group.words);
                      setIsShuffled(false);
                      setCurrentIndex(0);
                      setIsFlipped(false);
                      setIsComplete(false);
                    }}
                    className="font-extrabold text-[#5eead4] hover:underline"
                  >
                    بله، پاک کن
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="font-medium text-white/80 hover:text-white"
                  >
                    انصراف
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="text-xs font-medium text-white/70 hover:text-white"
                >
                  بازنشانی پیشرفت این درس
                </button>
              )}
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}

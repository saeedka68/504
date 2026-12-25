import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Layers,
  Play,
} from 'lucide-react';
import type {
  LessonGroup,
  LessonQuizScore,
  ProgressMap,
  ReviewBoxMap,
  WordEntry,
} from '../types/word';
import { getLessonProgress, getWordKey } from '../utils/progress';
import { toPersianDigits } from '../utils/text';
import { ProgressRing } from './ProgressRing';
import { WordCard } from './WordCard';

interface LessonWordsViewProps {
  group: LessonGroup;
  totalLessons: number;
  progress: ProgressMap;
  reviewBox: ReviewBoxMap;
  favorites: Set<string>;
  lastQuizScore?: LessonQuizScore;
  onSelectWord: (entry: WordEntry) => void;
  onToggleFavorite: (entry: WordEntry) => void;
  onOpenFlashcards: () => void;
  onOpenQuiz: () => void;
  onChangeLesson: (lessonNumber: number) => void;
  onBackToLessons: () => void;
}

export function LessonWordsView({
  group,
  totalLessons,
  progress,
  reviewBox,
  favorites,
  lastQuizScore,
  onSelectWord,
  onToggleFavorite,
  onOpenFlashcards,
  onOpenQuiz,
  onChangeLesson,
  onBackToLessons,
}: LessonWordsViewProps) {
  const [hideMeanings, setHideMeanings] = useState(false);
  const [revealedKeys, setRevealedKeys] = useState<Set<string>>(() => new Set());

  const stats = useMemo(
    () => getLessonProgress(group, progress, reviewBox),
    [group, progress, reviewBox]
  );

  const ringPercent = lastQuizScore ? lastQuizScore.percent : 0;
  const hasPrev = group.lesson > 1;
  const hasNext = group.lesson < totalLessons;

  const toggleReveal = (key: string) => {
    setRevealedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleToggleMode = (hide: boolean) => {
    setHideMeanings(hide);
    setRevealedKeys(new Set());
  };

  return (
    <div className="animate-view-enter mx-auto w-full max-w-4xl px-3 pb-28 pt-5 sm:px-6 sm:pb-16 sm:pt-7">
      {/* Top Lesson Header: Progress Ring with last quiz score */}
      <section className="flex items-center justify-between gap-4 pb-6">
        <div className="min-w-0">
          <button
            type="button"
            onClick={onBackToLessons}
            className="mb-2 hidden items-center gap-1.5 text-xs font-semibold text-white/80 transition-colors hover:text-white sm:inline-flex"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            <span>بازگشت به همه درس‌ها</span>
          </button>
          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl tabular-nums">
            درس {toPersianDigits(group.lesson)}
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

        {/* Circular Progress Ring ("نمودار آزمون این درس") */}
        <div className="flex shrink-0 items-center gap-3">
          <div className="text-left">
            <p className="text-xs font-bold text-white sm:text-sm">
              نمودار آزمون این درس
            </p>
            <p className="mt-0.5 text-[11px] text-white/75 tabular-nums">
              {lastQuizScore
                ? `آخرین نمره: ${toPersianDigits(lastQuizScore.correct)} از ${toPersianDigits(lastQuizScore.total)}`
                : 'هنوز آزمونی ثبت نشده'}
            </p>
          </div>
          <ProgressRing
            percent={ringPercent}
            size={68}
            strokeWidth={5.5}
            trackColor="rgba(255,255,255,0.24)"
            progressColor={
              lastQuizScore
                ? ringPercent >= 80
                  ? '#34d399'
                  : ringPercent >= 50
                    ? '#2dd4bf'
                    : '#fb923c'
                : 'rgba(255,255,255,0.45)'
            }
            textClassName="text-white"
            label={`نمودار آزمون درس ${group.lesson}: ${ringPercent} درصد`}
          />
        </div>
      </section>

      {/* Large Prominent "شروع آزمون" Button */}
      <section className="mx-auto flex max-w-md flex-col items-center gap-3 pb-7">
        <button
          type="button"
          onClick={onOpenQuiz}
          className="cta-primary-quiz flex min-h-[60px] w-full items-center justify-center gap-3 rounded-full border-2 border-white/80 px-8 text-lg font-extrabold text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2dd4bf]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/25">
            <Play className="h-5 w-5 fill-current -translate-x-0.5" />
          </span>
          <span>شروع آزمون</span>
        </button>

        {/* Secondary actions: Flashcards + Show/Hide Meanings */}
        <div className="flex w-full items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={onOpenFlashcards}
            className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-2xl border border-white/25 bg-white/14 px-4 text-xs font-bold text-white backdrop-blur-md transition-colors hover:bg-white/24 sm:text-sm"
          >
            <Layers className="h-4 w-4 text-[#5eead4]" />
            <span>فلش‌کارت</span>
          </button>

          <button
            type="button"
            onClick={() => handleToggleMode(!hideMeanings)}
            className={`inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-2xl border px-4 text-xs font-bold backdrop-blur-md transition-colors sm:text-sm ${
              hideMeanings
                ? 'border-[#fb923c] bg-[#f97316]/25 text-white'
                : 'border-white/25 bg-white/14 text-white hover:bg-white/24'
            }`}
          >
            {hideMeanings ? (
              <>
                <Eye className="h-4 w-4 text-[#fdba74]" />
                <span>نمایش معنی‌ها</span>
              </>
            ) : (
              <>
                <EyeOff className="h-4 w-4 text-white/85" />
                <span>مخفی کردن معنی</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* 3-Column Grid of Rounded White Cards */}
      <section aria-label={`لغات درس ${group.lesson}`}>
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5 md:gap-4">
          {group.words.map((entry) => {
            const key = getWordKey(entry);
            return (
              <WordCard
                key={key}
                entry={entry}
                compact
                status={progress[key]}
                inReviewBox={Boolean(reviewBox[key])}
                isFavorite={favorites.has(key)}
                onToggleFavorite={onToggleFavorite}
                hideMeaning={hideMeanings}
                isRevealed={revealedKeys.has(key)}
                onToggleReveal={() => toggleReveal(key)}
                onSelect={onSelectWord}
              />
            );
          })}
        </div>
      </section>

      {/* Previous / Next Lesson Navigation */}
      <nav
        aria-label="جابه جایی بین درس‌ها"
        className="mt-8 flex items-center justify-between gap-3"
      >
        <button
          type="button"
          disabled={!hasPrev}
          onClick={() => {
            if (hasPrev) {
              setRevealedKeys(new Set());
              onChangeLesson(group.lesson - 1);
            }
          }}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-white/22 bg-white/14 px-4 text-xs font-bold text-white backdrop-blur-md transition-colors hover:bg-white/24 disabled:opacity-35 sm:text-sm tabular-nums"
        >
          <ArrowRight className="h-4 w-4" />
          <span>درس {toPersianDigits(hasPrev ? group.lesson - 1 : 1)}</span>
        </button>

        <button
          type="button"
          disabled={!hasNext}
          onClick={() => {
            if (hasNext) {
              setRevealedKeys(new Set());
              onChangeLesson(group.lesson + 1);
            }
          }}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-white/22 bg-white/14 px-4 text-xs font-bold text-white backdrop-blur-md transition-colors hover:bg-white/24 disabled:opacity-35 sm:text-sm tabular-nums"
        >
          <span>درس {toPersianDigits(hasNext ? group.lesson + 1 : totalLessons)}</span>
          <ArrowLeft className="h-4 w-4" />
        </button>
      </nav>
    </div>
  );
}

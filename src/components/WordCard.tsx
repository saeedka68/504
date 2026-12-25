import { useState } from 'react';
import { ChevronLeft, Eye, Heart, Volume2 } from 'lucide-react';
import type { WordEntry, WordStatus } from '../types/word';
import { canSpeak, speakEnglishText, toPersianDigits } from '../utils/text';
import { SpeechPairButtons } from './SpeechButtons';

interface WordCardProps {
  entry: WordEntry;
  showLessonContext?: boolean;
  hideMeaning?: boolean;
  isRevealed?: boolean;
  status?: WordStatus;
  inReviewBox?: boolean;
  isFavorite?: boolean;
  onToggleFavorite?: (entry: WordEntry) => void;
  onToggleReveal?: () => void;
  onSelect: (entry: WordEntry) => void;
  compact?: boolean;
}

export function WordCard({
  entry,
  showLessonContext = false,
  hideMeaning = false,
  isRevealed = false,
  status,
  inReviewBox = false,
  isFavorite = false,
  onToggleFavorite,
  onToggleReveal,
  onSelect,
  compact = false,
}: WordCardProps) {
  const speechAvailable = canSpeak();
  const shouldHideMeaning = hideMeaning && !isRevealed;
  const [popping, setPopping] = useState(false);

  const handleHeartClick = (event: React.MouseEvent) => {
    event.stopPropagation();
    if (!onToggleFavorite) return;
    setPopping(true);
    onToggleFavorite(entry);
    window.setTimeout(() => setPopping(false), 300);
  };

  if (compact) {
    // 3-column Lesson Grid rounded white card (word, short Persian meaning, heart for favorites)
    return (
      <article className="surface-card-interactive group flex min-h-[144px] flex-col items-center justify-between rounded-[22px] p-3 text-center sm:min-h-[156px] sm:p-4">
        <button
          type="button"
          onClick={() => onSelect(entry)}
          className="flex w-full flex-1 flex-col items-center justify-between gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14b8a6]"
        >
          <span
            dir="ltr"
            lang="en"
            className="w-full break-words text-[13px] font-bold leading-snug tracking-tight text-[var(--card-text)] transition-colors group-hover:text-[var(--accent-blue)] sm:text-[16px]"
          >
            {entry.word}
          </span>

          {shouldHideMeaning ? (
            <span
              role="button"
              tabIndex={0}
              onClick={(event) => {
                event.stopPropagation();
                onToggleReveal?.();
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  event.stopPropagation();
                  onToggleReveal?.();
                }
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-[var(--card-subtle)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--accent-blue)] hover:bg-[var(--card-subtle-hover)]"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>نمایش</span>
            </span>
          ) : (
            <p
              dir="rtl"
              lang="fa"
              className="line-clamp-2 w-full text-[12px] font-medium leading-[1.65] text-[var(--card-muted)] sm:text-[13.5px]"
            >
              {entry.meaning_fa || '—'}
            </p>
          )}
        </button>

        <div className="mt-1.5 flex w-full items-center justify-center gap-1">
          {onToggleFavorite ? (
            <button
              type="button"
              onClick={handleHeartClick}
              aria-label={
                isFavorite
                  ? `حذف ${entry.word} از علاقه‌مندی‌ها`
                  : `افزودن ${entry.word} به علاقه‌مندی‌ها`
              }
              aria-pressed={isFavorite}
              className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-[var(--card-subtle)] ${
                isFavorite ? 'text-[#f43f5e]' : 'text-[#94a3b8] hover:text-[#f43f5e]'
              }`}
            >
              <Heart
                className={`h-[18px] w-[18px] ${popping ? 'animate-heart-pop' : ''}`}
                fill={isFavorite ? 'currentColor' : 'none'}
              />
            </button>
          ) : null}

          {speechAvailable ? (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                speakEnglishText(entry.word, 'normal');
              }}
              aria-label={`تلفظ عادی ${entry.word}`}
              title="تلفظ عادی"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#94a3b8] transition-colors hover:bg-[var(--card-subtle)] hover:text-[var(--accent-blue)]"
            >
              <Volume2 className="h-4 w-4" />
            </button>
          ) : null}
        </div>
      </article>
    );
  }

  return (
    <article className="surface-card-interactive group flex flex-col justify-between rounded-2xl p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={() => onSelect(entry)}
          className="min-w-0 flex-1 text-right focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14b8a6]"
        >
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-medium text-[var(--card-muted)] tabular-nums">
            {showLessonContext ? (
              <span>درس {toPersianDigits(entry.lesson)}</span>
            ) : (
              <span>لغت {toPersianDigits(entry.number)}</span>
            )}
            {entry.pos ? (
              <>
                <span aria-hidden="true">·</span>
                <span dir="ltr" lang="en" className="italic">
                  {entry.pos}
                </span>
              </>
            ) : null}
            {inReviewBox ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#ea580c] dark:text-[#fdba74]">
                  جعبه مرور
                </span>
              </>
            ) : status === 'known' ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#059669] dark:text-[#34d399]">
                  بلدم
                </span>
              </>
            ) : null}
          </div>

          <h3
            dir="ltr"
            lang="en"
            className="mt-1.5 text-right text-xl font-bold tracking-tight text-[var(--card-text)] group-hover:text-[var(--accent-blue)]"
          >
            {entry.word}
          </h3>
        </button>

        <div className="flex shrink-0 items-center gap-0.5">
          {onToggleFavorite ? (
            <button
              type="button"
              onClick={handleHeartClick}
              aria-label={isFavorite ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
              aria-pressed={isFavorite}
              className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-[var(--card-subtle)] ${
                isFavorite ? 'text-[#f43f5e]' : 'text-[#94a3b8] hover:text-[#f43f5e]'
              }`}
            >
              <Heart
                className={`h-[18px] w-[18px] ${popping ? 'animate-heart-pop' : ''}`}
                fill={isFavorite ? 'currentColor' : 'none'}
              />
            </button>
          ) : null}
          <SpeechPairButtons
            text={entry.word}
            label={entry.word}
            size="sm"
            iconOnly
          />
        </div>
      </div>

      <div className="mt-3 border-t border-[var(--card-divider)] pt-3">
        {shouldHideMeaning ? (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onToggleReveal?.();
            }}
            className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--card-subtle)] px-3 py-2 text-xs font-semibold text-[var(--accent-blue)] hover:bg-[var(--card-subtle-hover)]"
          >
            <Eye className="h-4 w-4" />
            <span>نمایش معنی</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onSelect(entry)}
            className="flex w-full items-center justify-between gap-2 text-right"
          >
            <p
              dir="rtl"
              lang="fa"
              className="line-clamp-2 min-w-0 flex-1 text-[14px] leading-[1.8] text-[var(--card-text)]"
            >
              {entry.meaning_fa || '—'}
            </p>
            <ChevronLeft className="h-4 w-4 shrink-0 text-[var(--card-muted)] transition-transform group-hover:-translate-x-0.5 group-hover:text-[var(--accent-blue)]" />
          </button>
        )}
      </div>
    </article>
  );
}

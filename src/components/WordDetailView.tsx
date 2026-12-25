import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Heart, PenLine, RotateCcw, Trash2 } from 'lucide-react';
import type { ReviewBoxItem, WordEntry } from '../types/word';
import { toPersianDigits } from '../utils/text';
import { SpeechPairButtons } from './SpeechButtons';

interface WordDetailViewProps {
  entry: WordEntry;
  lessonTotalWords: number;
  prevEntry: WordEntry | null;
  nextEntry: WordEntry | null;
  isFavorite: boolean;
  reviewBoxItem?: ReviewBoxItem;
  personalNote: string;
  backLabel: string;
  onBack: () => void;
  onToggleFavorite: (entry: WordEntry) => void;
  onSaveNote: (entry: WordEntry, note: string) => void;
  onNavigateWord: (entry: WordEntry) => void;
}

export function WordDetailView({
  entry,
  lessonTotalWords,
  prevEntry,
  nextEntry,
  isFavorite,
  reviewBoxItem,
  personalNote,
  backLabel,
  onBack,
  onToggleFavorite,
  onSaveNote,
  onNavigateWord,
}: WordDetailViewProps) {
  const [popping, setPopping] = useState(false);
  const [noteDraft, setNoteDraft] = useState(personalNote);
  const [noteSavedFeedback, setNoteSavedFeedback] = useState(false);

  useEffect(() => {
    setNoteDraft(personalNote);
    setNoteSavedFeedback(false);
  }, [entry.lesson, entry.number, personalNote]);

  const handleSaveCurrentNote = () => {
    onSaveNote(entry, noteDraft.trim());
    setNoteSavedFeedback(true);
    window.setTimeout(() => setNoteSavedFeedback(false), 1800);
  };

  const handleClearCurrentNote = () => {
    setNoteDraft('');
    onSaveNote(entry, '');
    setNoteSavedFeedback(false);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }
      if (event.key === 'ArrowRight' && prevEntry) {
        onNavigateWord(prevEntry);
      } else if (event.key === 'ArrowLeft' && nextEntry) {
        onNavigateWord(nextEntry);
      } else if (event.key === 'Escape') {
        onBack();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [prevEntry, nextEntry, onNavigateWord, onBack]);

  return (
    <div className="animate-view-enter mx-auto w-full max-w-3xl px-4 pb-28 pt-5 sm:px-6 sm:pb-16 sm:pt-7">
      <div className="hidden pb-4 sm:block">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/80 transition-colors hover:text-white"
        >
          <ArrowRight className="h-3.5 w-3.5" />
          <span>{backLabel}</span>
        </button>
      </div>

      <article className="surface-card rounded-[28px] p-6 sm:p-9">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-[var(--card-muted)] tabular-nums">
            <span>درس {toPersianDigits(entry.lesson)}</span>
            <span aria-hidden="true">·</span>
            <span>
              لغت {toPersianDigits(entry.number)} از {toPersianDigits(lessonTotalWords)}
            </span>
            {entry.pos ? (
              <>
                <span aria-hidden="true">·</span>
                <span dir="ltr" lang="en" className="italic">
                  {entry.pos}
                </span>
              </>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setPopping(true);
                onToggleFavorite(entry);
                window.setTimeout(() => setPopping(false), 300);
              }}
              aria-label={isFavorite ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
              className={`flex h-10 w-10 items-center justify-center rounded-full bg-[var(--card-subtle)] transition-colors ${
                isFavorite ? 'text-[#f43f5e]' : 'text-[var(--card-muted)] hover:text-[#f43f5e]'
              }`}
            >
              <Heart
                className={`h-5 w-5 ${popping ? 'animate-heart-pop' : ''}`}
                fill={isFavorite ? 'currentColor' : 'none'}
              />
            </button>

            <SpeechPairButtons text={entry.word} label={entry.word} />
          </div>
        </div>

        <h1
          dir="ltr"
          lang="en"
          className="mt-5 break-words text-left text-4xl font-extrabold tracking-tight text-[var(--card-text)] sm:text-5xl"
        >
          {entry.word}
        </h1>

        {reviewBoxItem ? (
          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#f97316]/14 px-3.5 py-1 text-xs font-bold text-[#ea580c] dark:text-[#fdba74] tabular-nums">
            <RotateCcw className="h-3.5 w-3.5" />
            <span>
              در جعبه مرور · {toPersianDigits(reviewBoxItem.streakDays.length)} از ۳ روز مختلف
            </span>
          </div>
        ) : null}

        <div className="mt-6 border-t border-[var(--card-divider)] pt-5">
          <p className="text-xs font-bold text-[var(--card-muted)]">معنی فارسی</p>
          <p
            dir="rtl"
            lang="fa"
            className="mt-2 text-right text-2xl font-extrabold leading-[1.75] text-[var(--accent-blue)]"
          >
            {entry.meaning_fa || '—'}
          </p>
        </div>

        <div className="mt-6 space-y-4">
          <section className="rounded-2xl bg-[var(--card-subtle)] p-4 sm:p-5">
            <h2 className="text-xs font-bold text-[var(--card-muted)]">مترادف‌ها</h2>
            <p
              dir="ltr"
              lang="en"
              className="bidi-plain mt-2 text-left text-base leading-relaxed text-[var(--card-text)]"
            >
              {entry.synonyms || '—'}
            </p>
          </section>

          <section
            className="rounded-2xl p-4 sm:p-5"
            style={{ backgroundColor: 'var(--mnemonic-bg)' }}
          >
            <h2
              className="text-xs font-bold opacity-85"
              style={{ color: 'var(--mnemonic-text)' }}
            >
              رمز حافظه
            </h2>
            <p
              dir="rtl"
              lang="fa"
              className="mt-2 text-right text-[15px] leading-[1.95]"
              style={{ color: 'var(--mnemonic-text)' }}
            >
              {entry.mnemonic_fa || '—'}
            </p>
          </section>

          <section className="rounded-2xl bg-[var(--card-subtle)] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs font-bold text-[var(--card-muted)]">جمله مثال</h2>
              {entry.example_en ? (
                <SpeechPairButtons
                  text={entry.example_en}
                  label="جمله مثال"
                  size="sm"
                />
              ) : null}
            </div>

            <p
              dir="ltr"
              lang="en"
              className="mt-2 text-left text-[16px] leading-[1.7] text-[var(--card-text)]"
            >
              {entry.example_en || '—'}
            </p>

            <div className="mt-4 border-t border-[var(--card-divider)] pt-4">
              <p className="text-xs font-bold text-[var(--card-muted)]">ترجمه مثال</p>
              <p
                dir="rtl"
                lang="fa"
                className="mt-2 text-right text-[15px] leading-[1.95] text-[var(--card-text)]"
              >
                {entry.example_fa || '—'}
              </p>
            </div>
          </section>

          {/* Personal Note / Mnemonic Field (Stage 5) */}
          <section className="rounded-2xl border border-[#14b8a6]/25 bg-[#14b8a6]/8 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="personal-note-textarea"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0f766e] dark:text-[#5eead4]"
              >
                <PenLine className="h-3.5 w-3.5" />
                <span>یادداشت و رمز حافظه شخصی</span>
              </label>
              {noteSavedFeedback ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#059669] dark:text-[#34d399]">
                  <Check className="h-3.5 w-3.5" />
                  <span>ذخیره شد</span>
                </span>
              ) : null}
            </div>
            <textarea
              id="personal-note-textarea"
              dir="auto"
              rows={3}
              maxLength={600}
              value={noteDraft}
              onChange={(event) => setNoteDraft(event.target.value)}
              placeholder="یادداشت یا رمز حافظه دلخواه خود را برای این لغت بنویسید..."
              className="mt-2.5 w-full resize-y rounded-xl border border-[var(--card-divider)] bg-white px-3.5 py-2.5 text-sm leading-[1.8] text-[var(--card-text)] outline-none transition-colors placeholder:text-[var(--card-muted)]/75 focus:border-[#14b8a6] dark:bg-[#0f1d32]"
            />
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={noteDraft.trim() === personalNote.trim()}
                  onClick={handleSaveCurrentNote}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#0d9488] px-4 text-xs font-bold text-white transition-colors hover:bg-[#0f766e] disabled:opacity-45"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>ذخیره یادداشت</span>
                </button>
                {personalNote.trim() || noteDraft.trim() ? (
                  <button
                    type="button"
                    onClick={handleClearCurrentNote}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-xl px-3 text-xs font-bold text-[var(--card-muted)] transition-colors hover:bg-[var(--card-subtle)] hover:text-[#ef4444]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>پاک کردن</span>
                  </button>
                ) : null}
              </div>
              <span className="text-[11px] text-[var(--card-muted)] tabular-nums">
                {toPersianDigits(noteDraft.length)} / {toPersianDigits(600)}
              </span>
            </div>
          </section>
        </div>

        <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-[var(--card-divider)] pt-5 text-sm">
          <div>
            <dt className="text-[11px] font-medium text-[var(--card-muted)]">درس</dt>
            <dd className="mt-0.5 font-bold text-[var(--card-text)] tabular-nums">
              {toPersianDigits(entry.lesson)}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-medium text-[var(--card-muted)]">شماره</dt>
            <dd className="mt-0.5 font-bold text-[var(--card-text)] tabular-nums">
              {toPersianDigits(entry.number)}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-medium text-[var(--card-muted)]">نقش کلمه</dt>
            <dd dir="ltr" lang="en" className="mt-0.5 text-right font-bold text-[var(--card-text)]">
              {entry.pos || '—'}
            </dd>
          </div>
        </dl>
      </article>

      <nav aria-label="جابه جایی بین لغات" className="mt-5 grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={!prevEntry}
          onClick={() => prevEntry && onNavigateWord(prevEntry)}
          className="surface-card-interactive flex min-h-[54px] items-center gap-2.5 rounded-2xl px-4 py-2.5 text-right disabled:opacity-40"
        >
          <ArrowRight className="h-4 w-4 shrink-0 text-[var(--card-muted)]" />
          <div className="min-w-0">
            <p className="text-[10px] font-medium text-[var(--card-muted)]">لغت قبلی</p>
            <p dir="ltr" lang="en" className="truncate text-sm font-bold text-[var(--card-text)]">
              {prevEntry ? prevEntry.word : 'ابتدا'}
            </p>
          </div>
        </button>

        <button
          type="button"
          disabled={!nextEntry}
          onClick={() => nextEntry && onNavigateWord(nextEntry)}
          className="surface-card-interactive flex min-h-[54px] items-center justify-end gap-2.5 rounded-2xl px-4 py-2.5 text-left disabled:opacity-40"
        >
          <div className="min-w-0">
            <p className="text-[10px] font-medium text-[var(--card-muted)]">لغت بعدی</p>
            <p dir="ltr" lang="en" className="truncate text-sm font-bold text-[var(--card-text)]">
              {nextEntry ? nextEntry.word : 'پایان'}
            </p>
          </div>
          <ArrowLeft className="h-4 w-4 shrink-0 text-[var(--card-muted)]" />
        </button>
      </nav>
    </div>
  );
}

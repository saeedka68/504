import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  HelpCircle,
  RotateCcw,
  X,
} from 'lucide-react';
import type { LessonGroup, WordEntry } from '../types/word';
import { getWordKey } from '../utils/progress';
import {
  QUIZ_MODES,
  buildQuizQuestions,
  buildSpellingHint,
  isSpellingMatch,
  type QuizMode,
} from '../utils/quiz';
import { toPersianDigits } from '../utils/text';
import { ProgressRing } from './ProgressRing';
import { SpeechPairButtons } from './SpeechButtons';

interface QuizViewProps {
  group: LessonGroup;
  allWords: WordEntry[];
  isReviewQuiz?: boolean;
  initialMode?: QuizMode;
  onBack: () => void;
  onSelectWord: (entry: WordEntry) => void;
  onAnswerResult: (
    entry: WordEntry,
    result: 'correct' | 'wrong' | 'idk'
  ) => { graduated?: boolean; streakDaysCount?: number };
  onCompleteLessonQuiz?: (lesson: number, correct: number, total: number) => void;
}

export function QuizView({
  group,
  allWords,
  isReviewQuiz = false,
  initialMode = 'en_to_fa',
  onBack,
  onSelectWord,
  onAnswerResult,
  onCompleteLessonQuiz,
}: QuizViewProps) {
  const [mode, setMode] = useState<QuizMode>(initialMode);
  const [attempt, setAttempt] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(null);
  const [spellingInput, setSpellingInput] = useState('');
  const [spellingResult, setSpellingResult] = useState<'correct' | 'wrong' | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [answeredIdk, setAnsweredIdk] = useState(false);
  const [missedEntries, setMissedEntries] = useState<WordEntry[]>([]);
  const [correctCount, setCorrectCount] = useState(0);
  const [graduatedCount, setGraduatedCount] = useState(0);
  const [lastFeedbackNote, setLastFeedbackNote] = useState<string | null>(null);
  const [isFinished, setIsFinished] = useState(false);

  const spellingInputRef = useRef<HTMLInputElement | null>(null);

  const questions = useMemo(
    () => buildQuizQuestions(group, allWords, isReviewQuiz, mode),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [group.lesson, group.words, allWords, isReviewQuiz, mode, attempt]
  );

  useEffect(() => {
    setCurrentIndex(0);
    setSelectedOptionIndex(null);
    setSpellingInput('');
    setSpellingResult(null);
    setShowHint(false);
    setAnsweredIdk(false);
    setMissedEntries([]);
    setCorrectCount(0);
    setGraduatedCount(0);
    setLastFeedbackNote(null);
    setIsFinished(false);
  }, [group.lesson, isReviewQuiz, mode, attempt]);

  const currentQuestion = questions[currentIndex] ?? null;
  const isAnswered =
    selectedOptionIndex !== null || spellingResult !== null || answeredIdk;

  const isCurrentCorrect =
    (selectedOptionIndex !== null &&
      Boolean(currentQuestion?.options[selectedOptionIndex]?.isCorrect)) ||
    spellingResult === 'correct';

  useEffect(() => {
    if (mode === 'spelling' && !isAnswered && !isFinished) {
      const timer = window.setTimeout(() => {
        spellingInputRef.current?.focus();
      }, 60);
      return () => window.clearTimeout(timer);
    }
  }, [mode, isAnswered, isFinished, currentIndex, attempt]);

  const recordCorrectOutcome = useCallback(
    (entry: WordEntry) => {
      setCorrectCount((prev) => prev + 1);
      const outcome = onAnswerResult(entry, 'correct');
      if (isReviewQuiz) {
        if (outcome.graduated) {
          setGraduatedCount((prev) => prev + 1);
          setLastFeedbackNote(
            'آفرین! ۳ روز مختلف درست زدید و این لغت از جعبه مرور خارج شد.'
          );
        } else if (typeof outcome.streakDaysCount === 'number') {
          setLastFeedbackNote(
            `ثبت شد: ${toPersianDigits(outcome.streakDaysCount)} از ۳ روز مختلف`
          );
        }
      }
    },
    [isReviewQuiz, onAnswerResult]
  );

  const handleSelectOption = useCallback(
    (idx: number) => {
      if (!currentQuestion || isAnswered || mode === 'spelling') return;
      setSelectedOptionIndex(idx);
      const chosen = currentQuestion.options[idx];
      if (chosen.isCorrect) {
        recordCorrectOutcome(currentQuestion.entry);
      } else {
        setMissedEntries((prev) => [...prev, currentQuestion.entry]);
        onAnswerResult(currentQuestion.entry, 'wrong');
        setLastFeedbackNote('به جعبه مرور اضافه شد (برای یادگیری بیشتر)');
      }
    },
    [currentQuestion, isAnswered, mode, onAnswerResult, recordCorrectOutcome]
  );

  const handleSubmitSpelling = useCallback(() => {
    if (!currentQuestion || isAnswered || mode !== 'spelling') return;
    if (!spellingInput.trim()) return;
    const ok = isSpellingMatch(spellingInput, currentQuestion.entry.word);
    if (ok) {
      setSpellingResult('correct');
      recordCorrectOutcome(currentQuestion.entry);
    } else {
      setSpellingResult('wrong');
      setMissedEntries((prev) => [...prev, currentQuestion.entry]);
      onAnswerResult(currentQuestion.entry, 'wrong');
      setLastFeedbackNote('املا نادرست بود؛ به جعبه مرور اضافه شد');
    }
  }, [
    currentQuestion,
    isAnswered,
    mode,
    spellingInput,
    onAnswerResult,
    recordCorrectOutcome,
  ]);

  const handleIdk = useCallback(() => {
    if (!currentQuestion || isAnswered) return;
    setAnsweredIdk(true);
    setMissedEntries((prev) => [...prev, currentQuestion.entry]);
    onAnswerResult(currentQuestion.entry, 'idk');
    setLastFeedbackNote('به جعبه مرور اضافه شد');
  }, [currentQuestion, isAnswered, onAnswerResult]);

  const handleNext = useCallback(() => {
    if (!isAnswered) return;
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOptionIndex(null);
      setSpellingInput('');
      setSpellingResult(null);
      setShowHint(false);
      setAnsweredIdk(false);
      setLastFeedbackNote(null);
    } else {
      if (!isReviewQuiz && onCompleteLessonQuiz) {
        onCompleteLessonQuiz(group.lesson, correctCount, questions.length);
      }
      setIsFinished(true);
    }
  }, [
    correctCount,
    currentIndex,
    group.lesson,
    isAnswered,
    isReviewQuiz,
    onCompleteLessonQuiz,
    questions.length,
  ]);

  const handleSwitchMode = (nextMode: QuizMode) => {
    if (nextMode === mode && !isFinished) return;
    setMode(nextMode);
    if (nextMode === mode && isFinished) {
      setAttempt((prev) => prev + 1);
    }
  };

  const handleRetake = () => {
    setAttempt((prev) => prev + 1);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = document.activeElement?.tagName;
      if (event.key === 'Escape') {
        onBack();
        return;
      }
      if (isFinished) return;

      if (mode === 'spelling') {
        if (target === 'INPUT') {
          if (event.key === 'Enter') {
            event.preventDefault();
            if (isAnswered) handleNext();
            else handleSubmitSpelling();
          }
          return;
        }
        if (isAnswered && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          handleNext();
        }
        return;
      }

      if (target === 'INPUT' || target === 'TEXTAREA') return;

      if (!isAnswered && ['1', '2', '3', '4'].includes(event.key)) {
        const optionIdx = Number(event.key) - 1;
        if (currentQuestion && optionIdx < currentQuestion.options.length) {
          handleSelectOption(optionIdx);
        }
      } else if (isAnswered && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    currentQuestion,
    handleNext,
    handleSelectOption,
    handleSubmitSpelling,
    isAnswered,
    isFinished,
    mode,
    onBack,
  ]);

  const percent =
    questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

  const progressFraction =
    questions.length > 0
      ? (isFinished ? questions.length : currentIndex + (isAnswered ? 1 : 0)) /
        questions.length
      : 0;

  const activeModeLabel =
    QUIZ_MODES.find((item) => item.id === mode)?.label ?? 'انگلیسی به فارسی';

  const useEnglishChoices = mode === 'fa_to_en' || mode === 'fill_blank';

  const spellingLetterCount = currentQuestion
    ? currentQuestion.entry.word.replace(/[\s'-]/g, '').length
    : 0;

  return (
    <div className="animate-view-enter mx-auto w-full max-w-2xl px-4 pb-28 pt-5 sm:px-6 sm:pb-16 sm:pt-7">
      <div className="mb-3.5 flex items-center justify-between text-white">
        <button
          type="button"
          onClick={onBack}
          className="hidden items-center gap-1.5 text-xs font-semibold text-white/80 transition-colors hover:text-white sm:inline-flex"
        >
          <ArrowRight className="h-3.5 w-3.5" />
          <span>{isReviewQuiz ? 'جعبه مرور' : `درس ${toPersianDigits(group.lesson)}`}</span>
        </button>
        <p className="text-xs font-bold text-white/90 sm:text-sm tabular-nums">
          {isFinished
            ? 'پایان آزمون'
            : `سوال ${toPersianDigits(currentIndex + 1)} از ${toPersianDigits(questions.length)} · امتیاز: ${toPersianDigits(correctCount)}`}
        </p>
      </div>

      {/* Quiz Type Selector */}
      <div
        role="tablist"
        aria-label="نوع آزمون"
        className="mb-4 grid grid-cols-2 gap-1.5 rounded-2xl border border-white/20 bg-white/12 p-1.5 backdrop-blur-md sm:grid-cols-4"
      >
        {QUIZ_MODES.map((item) => {
          const active = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSwitchMode(item.id)}
              className={`min-h-[38px] rounded-xl px-2.5 py-1.5 text-xs font-bold transition-all duration-200 ${
                active
                  ? 'bg-white text-[#0f3d7a] shadow-sm'
                  : 'text-white/85 hover:bg-white/14 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {isFinished || !currentQuestion ? (
        <section className="space-y-5">
          <div className="surface-card rounded-[28px] px-6 py-9 text-center sm:px-10">
            <p className="text-sm font-bold text-[var(--card-muted)]">
              {isReviewQuiz
                ? `نتیجه آزمون جعبه مرور · ${activeModeLabel}`
                : `نتیجه آزمون درس ${toPersianDigits(group.lesson)} · ${activeModeLabel}`}
            </p>

            <div className="mt-5 flex justify-center">
              <ProgressRing
                percent={percent}
                size={120}
                strokeWidth={9}
                trackColor="rgba(148,163,184,0.22)"
                progressColor={
                  percent >= 80 ? '#10b981' : percent >= 50 ? '#14b8a6' : '#f97316'
                }
                textClassName="text-[var(--card-text)] !text-2xl"
              />
            </div>

            <p className="mt-4 text-2xl font-extrabold text-[var(--card-text)] tabular-nums">
              {toPersianDigits(correctCount)} از {toPersianDigits(questions.length)} درست
            </p>

            {graduatedCount > 0 ? (
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#d1fae5] px-4 py-1.5 text-xs font-bold text-[#065f46] dark:bg-[#064e3b] dark:text-[#6ee7b7]">
                <Check className="h-4 w-4" />
                <span>
                  {toPersianDigits(graduatedCount)} لغت پس از ۳ روز مختلف از جعبه مرور خارج شد
                </span>
              </p>
            ) : null}

            {missedEntries.length > 0 ? (
              <p className="mt-2 text-xs text-[var(--card-muted)]">
                لغات اشتباه و «نمی‌دانم» به‌طور خودکار در جعبه مرور ذخیره شدند.
              </p>
            ) : (
              <p className="mt-2 text-sm font-semibold text-[#059669] dark:text-[#34d399]">
                عالی! تمام سوال‌ها را درست پاسخ دادید.
              </p>
            )}

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleRetake}
                className="cta-primary-quiz inline-flex min-h-[48px] items-center gap-2 rounded-full px-6 text-sm font-bold text-white"
              >
                <RotateCcw className="h-4 w-4" />
                <span>آزمون دوباره</span>
              </button>
              <button
                type="button"
                onClick={onBack}
                className="inline-flex min-h-[48px] items-center rounded-full bg-[var(--card-subtle)] px-6 text-sm font-bold text-[var(--card-text)] transition-colors hover:bg-[var(--card-subtle-hover)]"
              >
                {isReviewQuiz ? 'بازگشت به جعبه مرور' : 'بازگشت به درس'}
              </button>
            </div>
          </div>

          {missedEntries.length > 0 ? (
            <div className="surface-card rounded-[26px] p-5 sm:p-6">
              <h2 className="text-sm font-extrabold text-[var(--card-text)] tabular-nums">
                فهرست اشتباهات ({toPersianDigits(missedEntries.length)})
              </h2>
              <div className="mt-3 divide-y divide-[var(--card-divider)]">
                {missedEntries.map((entry) => (
                  <button
                    key={getWordKey(entry)}
                    type="button"
                    onClick={() => onSelectWord(entry)}
                    className="flex w-full items-center justify-between gap-4 py-3 text-right transition-colors hover:text-[var(--accent-blue)]"
                  >
                    <p
                      dir="rtl"
                      lang="fa"
                      className="min-w-0 flex-1 text-sm font-medium text-[var(--card-muted)]"
                    >
                      {entry.meaning_fa}
                    </p>
                    <p
                      dir="ltr"
                      lang="en"
                      className="shrink-0 text-base font-bold text-[var(--card-text)]"
                    >
                      {entry.word}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </section>
      ) : (
        <div
          key={`${group.lesson}-${mode}-${attempt}-${currentIndex}`}
          className="animate-quiz-swap space-y-5"
        >
          {/* Prompt Card */}
          <section className="surface-card relative flex min-h-[178px] flex-col items-center justify-center rounded-[28px] px-6 py-7 text-center sm:min-h-[200px]">
            {mode === 'en_to_fa' ? (
              <>
                <h2
                  dir="ltr"
                  lang="en"
                  className="break-words text-3xl font-extrabold tracking-tight text-[var(--card-text)] sm:text-5xl"
                >
                  {currentQuestion.entry.word}
                </h2>
                {currentQuestion.entry.pos ? (
                  <p
                    dir="ltr"
                    lang="en"
                    className="mt-2 text-xs font-medium italic text-[var(--card-muted)] sm:text-sm"
                  >
                    {currentQuestion.entry.pos}
                  </p>
                ) : null}
                <SpeechPairButtons
                  text={currentQuestion.entry.word}
                  label={currentQuestion.entry.word}
                  size="sm"
                  className="mt-4"
                />
              </>
            ) : null}

            {mode === 'fa_to_en' ? (
              <>
                <p className="mb-2 text-xs font-bold text-[var(--card-muted)]">
                  معادل انگلیسی این معنی کدام است؟
                </p>
                <h2
                  dir="rtl"
                  lang="fa"
                  className="text-xl font-extrabold leading-[1.7] text-[var(--card-text)] sm:text-2xl"
                >
                  {currentQuestion.entry.meaning_fa}
                </h2>
                {currentQuestion.entry.pos ? (
                  <p
                    dir="ltr"
                    lang="en"
                    className="mt-2 text-xs font-medium italic text-[var(--card-muted)] sm:text-sm"
                  >
                    {currentQuestion.entry.pos}
                  </p>
                ) : null}
              </>
            ) : null}

            {mode === 'fill_blank' ? (
              <>
                <p className="mb-3 text-xs font-bold text-[var(--card-muted)]">
                  جای خالی را با لغت مناسب کامل کنید
                </p>
                {currentQuestion.blankParts ? (
                  <p
                    dir="ltr"
                    lang="en"
                    className="max-w-xl text-lg font-bold leading-[1.9] text-[var(--card-text)] sm:text-xl"
                  >
                    {currentQuestion.blankParts.before}
                    {isAnswered ? (
                      <span
                        className={`mx-1 inline-block rounded-lg px-2 py-0.5 font-extrabold ${
                          isCurrentCorrect
                            ? 'bg-[#10b981]/18 text-[#047857] dark:text-[#6ee7b7]'
                            : 'bg-[#f97316]/18 text-[#c2410c] dark:text-[#fdba74]'
                        }`}
                      >
                        {currentQuestion.blankParts.answer}
                      </span>
                    ) : (
                      <span
                        aria-label="جای خالی"
                        className="mx-1 inline-block min-w-[76px] border-b-2 border-dashed border-[#0d9488] px-2 text-[#0d9488] dark:border-[#5eead4] dark:text-[#5eead4]"
                      >
                        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                      </span>
                    )}
                    {currentQuestion.blankParts.after}
                  </p>
                ) : (
                  <p
                    dir="rtl"
                    lang="fa"
                    className="text-lg font-extrabold leading-[1.8] text-[var(--card-text)]"
                  >
                    {currentQuestion.entry.meaning_fa}
                  </p>
                )}

                {currentQuestion.entry.example_fa ? (
                  isAnswered || showHint ? (
                    <p
                      dir="rtl"
                      lang="fa"
                      className="mt-3 rounded-xl bg-[var(--card-subtle)] px-3.5 py-2 text-xs leading-[1.8] text-[var(--card-muted)] sm:text-sm"
                    >
                      {currentQuestion.entry.example_fa}
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowHint(true)}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[var(--card-subtle)] px-3.5 py-1.5 text-xs font-bold text-[var(--card-muted)] transition-colors hover:bg-[var(--card-subtle-hover)] hover:text-[var(--card-text)]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>نمایش ترجمه مثال</span>
                    </button>
                  )
                ) : null}
              </>
            ) : null}

            {mode === 'spelling' ? (
              <>
                <p className="mb-2 text-xs font-bold text-[var(--card-muted)]">
                  املای انگلیسی لغت را بنویسید
                </p>
                <h2
                  dir="rtl"
                  lang="fa"
                  className="text-xl font-extrabold leading-[1.7] text-[var(--card-text)] sm:text-2xl"
                >
                  {currentQuestion.entry.meaning_fa}
                </h2>
                {currentQuestion.entry.pos ? (
                  <p
                    dir="ltr"
                    lang="en"
                    className="mt-1.5 text-xs font-medium italic text-[var(--card-muted)]"
                  >
                    {currentQuestion.entry.pos}
                  </p>
                ) : null}
                <SpeechPairButtons
                  text={currentQuestion.entry.word}
                  label={currentQuestion.entry.word}
                  size="sm"
                  className="mt-4"
                />
                {!isAnswered ? (
                  <button
                    type="button"
                    onClick={() => setShowHint((prev) => !prev)}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[var(--card-subtle)] px-3.5 py-1.5 text-xs font-bold text-[var(--card-muted)] transition-colors hover:bg-[var(--card-subtle-hover)] hover:text-[var(--card-text)]"
                  >
                    {showHint ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                    <span>{showHint ? 'پنهان کردن راهنما' : 'راهنما (حرف اول)'}</span>
                  </button>
                ) : null}
                {showHint && !isAnswered ? (
                  <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2 rounded-xl bg-[var(--card-subtle)] px-4 py-2">
                    <span
                      dir="ltr"
                      lang="en"
                      className="font-mono text-base font-bold tracking-widest text-[var(--card-text)]"
                    >
                      {buildSpellingHint(currentQuestion.entry.word)}
                    </span>
                    <span className="text-xs font-semibold text-[var(--card-muted)] tabular-nums">
                      ({toPersianDigits(spellingLetterCount)} حرف)
                    </span>
                  </div>
                ) : null}
              </>
            ) : null}
          </section>

          {/* Horizontal Progress Bar beneath prompt card */}
          <div
            className="h-2.5 w-full overflow-hidden rounded-full bg-white/25 p-0.5 shadow-inner"
            role="progressbar"
            aria-valuenow={currentIndex + (isAnswered ? 1 : 0)}
            aria-valuemin={0}
            aria-valuemax={questions.length}
            aria-label="پیشرفت آزمون"
          >
            <div
              className="h-full origin-right rounded-full bg-gradient-to-l from-[#22c55e] to-[#2dd4bf] transition-transform duration-300 ease-out"
              style={{ transform: `scaleX(${progressFraction})` }}
            />
          </div>

          {/* Answer Area: Multiple Choice Grid OR Spelling Input */}
          {mode === 'spelling' ? (
            <section className="surface-card space-y-3.5 rounded-[26px] p-5 sm:p-6">
              <label
                htmlFor="spelling-quiz-input"
                className="block text-xs font-bold text-[var(--card-muted)]"
              >
                پاسخ انگلیسی
              </label>
              <input
                ref={spellingInputRef}
                id="spelling-quiz-input"
                type="text"
                dir="ltr"
                lang="en"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                disabled={isAnswered}
                value={spellingInput}
                onChange={(e) => setSpellingInput(e.target.value)}
                placeholder="Type the English word..."
                className={`min-h-[54px] w-full rounded-2xl border-2 bg-[var(--card-subtle)] px-4 text-center text-lg font-bold tracking-wide text-[var(--card-text)] outline-none transition-colors placeholder:font-normal placeholder:text-[var(--card-muted)]/70 disabled:opacity-90 ${
                  !isAnswered
                    ? 'border-transparent focus:border-[#14b8a6]'
                    : spellingResult === 'correct'
                      ? 'border-[#10b981] bg-[#10b981]/12 text-[#047857] dark:text-[#6ee7b7]'
                      : 'border-[#ef4444] bg-[#ef4444]/10 text-[#b91c1c] dark:text-[#fca5a5]'
                }`}
              />

              {isAnswered && spellingResult !== 'correct' ? (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#10b981]/14 px-4 py-3">
                  <span className="text-xs font-bold text-[#047857] dark:text-[#6ee7b7]">
                    املای صحیح:
                  </span>
                  <span
                    dir="ltr"
                    lang="en"
                    className="text-lg font-extrabold text-[#047857] dark:text-[#6ee7b7]"
                  >
                    {currentQuestion.entry.word}
                  </span>
                </div>
              ) : null}

              {!isAnswered ? (
                <button
                  type="button"
                  disabled={!spellingInput.trim()}
                  onClick={handleSubmitSpelling}
                  className="cta-primary-quiz flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-extrabold text-white disabled:opacity-45"
                >
                  <Check className="h-4 w-4" />
                  <span>بررسی املا</span>
                </button>
              ) : null}
            </section>
          ) : (
            <div
              className="grid grid-cols-2 gap-3 sm:gap-4"
              role="group"
              aria-label="گزینه‌های پاسخ"
            >
              {currentQuestion.options.map((option, idx) => {
                const isSelected = selectedOptionIndex === idx;
                let cardClass =
                  'surface-card-interactive border-transparent text-[var(--card-text)] hover:border-[#2dd4bf]';
                let iconBadge: React.ReactNode = null;

                if (isAnswered) {
                  if (option.isCorrect) {
                    cardClass =
                      'bg-[#10b981] text-white border-[#059669] shadow-lg shadow-emerald-600/35';
                    iconBadge = (
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/25 text-white">
                        <Check className="h-4 w-4" />
                      </span>
                    );
                  } else if (isSelected && !option.isCorrect) {
                    cardClass =
                      'bg-[#ef4444] text-white border-[#dc2626] shadow-lg shadow-red-600/35';
                    iconBadge = (
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/25 text-white">
                        <X className="h-4 w-4" />
                      </span>
                    );
                  } else {
                    cardClass =
                      'surface-card opacity-50 text-[var(--card-muted)]';
                  }
                }

                return (
                  <button
                    key={`${currentQuestion.entry.lesson}-${currentQuestion.entry.number}-${mode}-${idx}`}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleSelectOption(idx)}
                    className={`relative flex min-h-[120px] flex-col items-center justify-center gap-2 rounded-[24px] border-2 px-3 py-4 text-center transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2dd4bf] disabled:cursor-default sm:min-h-[140px] sm:px-5 ${cardClass}`}
                  >
                    {iconBadge ? (
                      <div className="absolute left-2.5 top-2.5">{iconBadge}</div>
                    ) : null}
                    <p
                      dir={useEnglishChoices ? 'ltr' : 'rtl'}
                      lang={useEnglishChoices ? 'en' : 'fa'}
                      className={
                        useEnglishChoices
                          ? 'break-words text-base font-extrabold tracking-tight sm:text-xl'
                          : 'text-sm font-bold leading-[1.75] sm:text-base'
                      }
                    >
                      {option.text}
                    </p>
                  </button>
                );
              })}
            </div>
          )}

          {/* "نمی‌دانم" Button or Feedback + Next Question Bar */}
          {!isAnswered ? (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={handleIdk}
                className="inline-flex min-h-[48px] min-w-[180px] items-center justify-center gap-2 rounded-full border border-white/30 bg-white/14 px-6 text-sm font-bold text-white backdrop-blur-md transition-colors hover:border-[#fb923c] hover:bg-[#f97316]/25 active:scale-95"
              >
                <HelpCircle className="h-4 w-4 text-[#fdba74]" />
                <span>نمی‌دانم</span>
              </button>
            </div>
          ) : (
            <div className="surface-card space-y-3 rounded-[24px] p-4 sm:p-5">
              {lastFeedbackNote ? (
                <p
                  className={`text-xs font-bold ${
                    isCurrentCorrect
                      ? 'text-[#059669] dark:text-[#34d399]'
                      : 'text-[#ea580c] dark:text-[#fdba74]'
                  }`}
                >
                  {lastFeedbackNote}
                </p>
              ) : null}

              {mode !== 'en_to_fa' ? (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[var(--card-subtle)] px-3.5 py-2.5">
                  <div className="min-w-0 flex-1 text-right">
                    <p
                      dir="ltr"
                      lang="en"
                      className="text-base font-extrabold text-[var(--card-text)]"
                    >
                      {currentQuestion.entry.word}
                    </p>
                    <p
                      dir="rtl"
                      lang="fa"
                      className="mt-0.5 text-xs text-[var(--card-muted)]"
                    >
                      {currentQuestion.entry.meaning_fa}
                    </p>
                  </div>
                  <SpeechPairButtons
                    text={
                      mode === 'fill_blank' && currentQuestion.entry.example_en
                        ? currentQuestion.entry.example_en
                        : currentQuestion.entry.word
                    }
                    label={currentQuestion.entry.word}
                    size="sm"
                    iconOnly
                  />
                </div>
              ) : null}

              {currentQuestion.entry.mnemonic_fa ? (
                <div
                  className="rounded-2xl p-3.5"
                  style={{ backgroundColor: 'var(--mnemonic-bg)' }}
                >
                  <p
                    className="text-[11px] font-bold opacity-80"
                    style={{ color: 'var(--mnemonic-text)' }}
                  >
                    رمز حافظه
                  </p>
                  <p
                    dir="rtl"
                    lang="fa"
                    className="mt-1 text-sm leading-[1.85]"
                    style={{ color: 'var(--mnemonic-text)' }}
                  >
                    {currentQuestion.entry.mnemonic_fa}
                  </p>
                </div>
              ) : null}

              <button
                type="button"
                onClick={handleNext}
                className="cta-primary-quiz flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-extrabold text-white"
              >
                <span>
                  {currentIndex < questions.length - 1 ? 'سوال بعدی' : 'مشاهده نتیجه'}
                </span>
                <ArrowLeft className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

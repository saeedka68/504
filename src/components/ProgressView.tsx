import { useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  AlertCircle,
  Bell,
  BellOff,
  CheckCircle2,
  ChevronLeft,
  Download,
  Flame,
  Info,
  Minus,
  Monitor,
  Moon,
  Plus,
  ShieldCheck,
  Sun,
  Target,
  Type,
  Upload,
} from 'lucide-react';
import type { LessonGroup, QuizScoresMap, ReviewBoxMap, WordEntry } from '../types/word';
import {
  MAX_BACKUP_FILE_BYTES,
  parseAndValidateBackupJson,
  type AppBackupPayload,
} from '../utils/backup';
import {
  DAILY_GOAL_PRESETS,
  MAX_DAILY_GOAL,
  MIN_DAILY_GOAL,
  getWordKey,
  type DailyHabitStats,
} from '../utils/progress';
import { toPersianDigits } from '../utils/text';
import { ProgressRing } from './ProgressRing';

export type ThemeMode = 'light' | 'dark' | 'system';

const FONT_SCALE_OPTIONS: Array<{ value: number; label: string }> = [
  { value: 0.9, label: 'کوچک' },
  { value: 1, label: 'عادی' },
  { value: 1.15, label: 'بزرگ' },
  { value: 1.3, label: 'خیلی بزرگ' },
];

interface ProgressViewProps {
  allWords: WordEntry[];
  lessons: LessonGroup[];
  viewedWords: Set<string>;
  quizScores: QuizScoresMap;
  reviewBox: ReviewBoxMap;
  dailyHabit: DailyHabitStats;
  reminderEnabled: boolean;
  reminderTime: string;
  themeMode: ThemeMode;
  fontScale: number;
  onUpdateThemeMode: (mode: ThemeMode) => void;
  onUpdateFontScale: (scale: number) => void;
  onUpdateDailyGoal: (goal: number) => void;
  onUpdateReminder: (enabled: boolean, time: string) => void;
  onOpenAbout: () => void;
  onOpenReview: () => void;
  onExportBackup: () => string;
  onRestoreBackup: (payload: AppBackupPayload) => void;
}

type BackupStatus = {
  tone: 'success' | 'error';
  message: string;
} | null;

export function ProgressView({
  allWords,
  lessons,
  viewedWords,
  quizScores,
  reviewBox,
  dailyHabit,
  reminderEnabled,
  reminderTime,
  themeMode,
  fontScale,
  onUpdateThemeMode,
  onUpdateFontScale,
  onUpdateDailyGoal,
  onUpdateReminder,
  onOpenAbout,
  onOpenReview,
  onExportBackup,
  onRestoreBackup,
}: ProgressViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [backupStatus, setBackupStatus] = useState<BackupStatus>(null);
  const [reminderNote, setReminderNote] = useState<string | null>(null);
  const [pendingRestore, setPendingRestore] = useState<{
    fileName: string;
    payload: AppBackupPayload;
  } | null>(null);

  const handleToggleReminder = async () => {
    const nextEnabled = !reminderEnabled;
    if (!nextEnabled) {
      onUpdateReminder(false, reminderTime);
      setReminderNote('یادآور روزانه غیرفعال شد.');
      return;
    }

    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'default') {
        try {
          const result = await Notification.requestPermission();
          if (result !== 'granted') {
            setReminderNote(
              'اجازه اعلان مرورگر داده نشد؛ یادآور به‌صورت بنر داخل برنامه نمایش داده می‌شود.'
            );
          } else {
            setReminderNote(
              `یادآور روزانه برای ساعت ${toPersianDigits(reminderTime)} فعال شد (در نسخه اندروید حتی با بسته بودن برنامه اعلان می‌آید).`
            );
          }
        } catch {
          setReminderNote(
            'یادآور داخل برنامه فعال شد (در نسخه اندروید اعلان سیستمی ارسال می‌شود).'
          );
        }
      } else if (Notification.permission === 'granted') {
        setReminderNote(
          `یادآور روزانه برای ساعت ${toPersianDigits(reminderTime)} فعال شد.`
        );
      } else {
        setReminderNote(
          'اعلان مرورگر مسدود است؛ یادآور به‌صورت بنر داخل برنامه نمایش داده می‌شود.'
        );
      }
    } else {
      setReminderNote(
        'یادآور داخل برنامه فعال شد (در نسخه اندروید اعلان سیستمی ارسال می‌شود).'
      );
    }

    onUpdateReminder(true, reminderTime);
  };

  const stats = useMemo(() => {
    const totalWords = allWords.length;
    const readWordsCount = allWords.reduce(
      (acc, word) => acc + (viewedWords.has(getWordKey(word)) ? 1 : 0),
      0
    );

    const totalLessons = lessons.length || 42;
    const readLessonsCount = lessons.reduce((acc, group) => {
      if (group.words.length === 0) return acc;
      const allRead = group.words.every((w) => viewedWords.has(getWordKey(w)));
      return acc + (allRead ? 1 : 0);
    }, 0);

    const scoresList = Object.values(quizScores);
    const avgQuizPercent =
      scoresList.length > 0
        ? Math.round(
            scoresList.reduce((sum, item) => sum + item.percent, 0) /
              scoresList.length
          )
        : 0;

    const reviewCount = Object.keys(reviewBox).length;

    return {
      totalWords,
      readWordsCount,
      totalLessons,
      readLessonsCount,
      quizCount: scoresList.length,
      avgQuizPercent,
      reviewCount,
    };
  }, [allWords, lessons, viewedWords, quizScores, reviewBox]);

  const handleExportClick = () => {
    setPendingRestore(null);
    try {
      const fileName = onExportBackup();
      setBackupStatus({
        tone: 'success',
        message: `فایل پشتیبان با نام ${fileName} ذخیره شد.`,
      });
    } catch {
      setBackupStatus({
        tone: 'error',
        message: 'خطا در ایجاد فایل پشتیبان. دوباره تلاش کنید.',
      });
    }
  };

  const handleOpenFilePicker = () => {
    setBackupStatus(null);
    fileInputRef.current?.click();
  };

  const handleFileSelected = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (file.size > MAX_BACKUP_FILE_BYTES) {
      setPendingRestore(null);
      setBackupStatus({
        tone: 'error',
        message: 'حجم فایل پشتیبان بیش از حد مجاز (۵ مگابایت) است.',
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const result = parseAndValidateBackupJson(text);
      if (!result.ok) {
        setPendingRestore(null);
        setBackupStatus({ tone: 'error', message: result.error });
        return;
      }
      setPendingRestore({ fileName: file.name, payload: result.data });
      setBackupStatus(null);
    };
    reader.onerror = () => {
      setPendingRestore(null);
      setBackupStatus({
        tone: 'error',
        message: 'خواندن فایل انتخاب‌شده ممکن نشد.',
      });
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleConfirmRestore = () => {
    if (!pendingRestore) return;
    onRestoreBackup(pendingRestore.payload);
    const restoredCounts = {
      viewed: pendingRestore.payload.viewedWords.length,
      favorites: pendingRestore.payload.favorites.length,
      quizzes: Object.keys(pendingRestore.payload.quizScores).length,
      review: Object.keys(pendingRestore.payload.reviewBox).length,
    };
    setPendingRestore(null);
    setBackupStatus({
      tone: 'success',
      message: `بازیابی با موفقیت انجام شد (${toPersianDigits(restoredCounts.viewed)} لغت دیده‌شده، ${toPersianDigits(restoredCounts.favorites)} علاقه‌مندی، ${toPersianDigits(restoredCounts.quizzes)} آزمون و ${toPersianDigits(restoredCounts.review)} لغت در جعبه مرور).`,
    });
  };

  return (
    <div className="animate-view-enter mx-auto w-full max-w-2xl px-4 pb-32 pt-6 sm:px-6 sm:pb-32 sm:pt-8">
      {/* Top action row with circular (i) button opening "درباره نرم‌افزار" */}
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          پیشرفت من
        </h1>
        <button
          type="button"
          onClick={onOpenAbout}
          aria-label="درباره نرم‌افزار"
          title="درباره نرم‌افزار"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#1d5bbf] shadow-lg transition-transform duration-150 hover:scale-105 active:scale-95 dark:bg-[#162844] dark:text-[#7db8ff]"
        >
          <Info className="h-6 w-6" strokeWidth={2.4} />
        </button>
      </div>

      {/* Main White Rounded Progress Summary Card */}
      <section className="surface-card rounded-[32px] p-6 sm:p-9">
        <div className="divide-y divide-[var(--card-divider)]">
          {/* لغات خوانده‌شده */}
          <div className="flex items-center justify-between gap-4 py-5 first:pt-1">
            <div>
              <p className="text-base font-bold text-[var(--card-text)]">
                لغات خوانده‌شده:
              </p>
              <p className="mt-1 text-xs text-[var(--card-muted)]">
                لغاتی که جزئیات یا فلش‌کارت آن‌ها باز شده است
              </p>
            </div>
            <p className="shrink-0 text-left text-base font-extrabold text-[var(--accent-blue)] tabular-nums sm:text-lg">
              {toPersianDigits(stats.readWordsCount)} از {toPersianDigits(stats.totalWords)} لغت
            </p>
          </div>

          {/* درس‌های خوانده‌شده */}
          <div className="flex items-center justify-between gap-4 py-5">
            <div>
              <p className="text-base font-bold text-[var(--card-text)]">
                درس‌های خوانده‌شده:
              </p>
              <p className="mt-1 text-xs text-[var(--card-muted)]">
                درس‌هایی که تمام لغات آن‌ها دیده شده‌اند
              </p>
            </div>
            <p className="shrink-0 text-left text-base font-extrabold text-[var(--accent-blue)] tabular-nums sm:text-lg">
              {toPersianDigits(stats.readLessonsCount)} از {toPersianDigits(stats.totalLessons)} درس
            </p>
          </div>

          {/* نمودار پیشرفت شما در آزمون‌ها (Circular chart of average quiz score) */}
          <div className="flex items-center justify-between gap-4 py-6">
            <div>
              <p className="text-base font-bold text-[var(--card-text)]">
                نمودار پیشرفت شما در آزمون‌ها:
              </p>
              <p className="mt-1 text-xs text-[var(--card-muted)] tabular-nums">
                {stats.quizCount > 0
                  ? `میانگین نمره ${toPersianDigits(stats.quizCount)} آزمون ثبت‌شده`
                  : 'هنوز آزمونی ثبت نشده است'}
              </p>
            </div>
            <ProgressRing
              percent={stats.avgQuizPercent}
              size={84}
              strokeWidth={7}
              trackColor="rgba(148, 163, 184, 0.24)"
              progressColor={
                stats.quizCount === 0
                  ? '#94a3b8'
                  : stats.avgQuizPercent >= 80
                    ? '#10b981'
                    : stats.avgQuizPercent >= 50
                      ? '#14b8a6'
                      : '#f97316'
              }
              textClassName="text-[var(--card-text)] !text-base"
              label={`میانگین نمره آزمون‌ها: ${stats.avgQuizPercent} درصد`}
            />
          </div>

          {/* تعداد لغات در جعبه مرور */}
          <button
            type="button"
            onClick={onOpenReview}
            className="flex w-full items-center justify-between gap-4 py-5 last:pb-1 text-right transition-colors hover:text-[var(--accent-blue)]"
          >
            <div>
              <p className="text-base font-bold text-[var(--card-text)]">
                لغات در جعبه مرور:
              </p>
              <p className="mt-1 text-xs text-[var(--card-muted)]">
                برای تمرین و بررسی کلیک کنید
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span
                className={`text-base font-extrabold tabular-nums sm:text-lg ${
                  stats.reviewCount > 0
                    ? 'text-[#ea580c] dark:text-[#fdba74]'
                    : 'text-[#059669] dark:text-[#34d399]'
                }`}
              >
                {toPersianDigits(stats.reviewCount)} لغت
              </span>
              <ChevronLeft className="h-4 w-4 text-[var(--card-muted)]" />
            </div>
          </button>
        </div>
      </section>

      {/* Daily Habit & Reminder Card (Stage 3) */}
      <section className="surface-card mt-5 rounded-[32px] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#14b8a6]/14 text-[#0d9488] dark:text-[#5eead4]">
              <Target className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[var(--card-text)] sm:text-lg">
                عادت روزانه و یادآور
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--card-muted)] tabular-nums sm:text-sm">
                امروز {toPersianDigits(dailyHabit.todayCount)} از{' '}
                {toPersianDigits(dailyHabit.dailyGoal)} لغت تمرین شده است.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold tabular-nums ${
                dailyHabit.currentStreak > 0
                  ? 'bg-[#f97316]/14 text-[#ea580c] dark:text-[#fdba74]'
                  : 'bg-[var(--card-subtle)] text-[var(--card-muted)]'
              }`}
            >
              <Flame className="h-4 w-4" />
              <span>{toPersianDigits(dailyHabit.currentStreak)} روز پیاپی</span>
            </span>
          </div>
        </div>

        {/* Today's progress bar */}
        <div className="mt-4">
          <div className="h-3 w-full overflow-hidden rounded-full bg-[var(--card-subtle)]">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                dailyHabit.goalReachedToday
                  ? 'bg-gradient-to-l from-[#10b981] to-[#34d399]'
                  : 'bg-gradient-to-l from-[#0ea5e9] to-[#14b8a6]'
              }`}
              style={{ width: `${dailyHabit.progressPercent}%` }}
            />
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold tabular-nums">
            <span
              className={
                dailyHabit.goalReachedToday
                  ? 'text-[#059669] dark:text-[#34d399]'
                  : 'text-[var(--card-muted)]'
              }
            >
              {dailyHabit.goalReachedToday
                ? 'آفرین! هدف امروز کامل شد.'
                : `${toPersianDigits(Math.max(0, dailyHabit.dailyGoal - dailyHabit.todayCount))} لغت تا تکمیل هدف امروز`}
            </span>
            <span className="text-[var(--card-muted)]">
              بهترین زنجیره: {toPersianDigits(dailyHabit.longestStreak)} روز
            </span>
          </div>
        </div>

        {/* Adjustable Daily Goal */}
        <div className="mt-5 border-t border-[var(--card-divider)] pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-bold text-[var(--card-text)]">
              هدف روزانه (تعداد لغت)
            </p>
            <div className="inline-flex items-center gap-2 rounded-2xl bg-[var(--card-subtle)] p-1">
              <button
                type="button"
                aria-label="کاهش هدف روزانه"
                disabled={dailyHabit.dailyGoal <= MIN_DAILY_GOAL}
                onClick={() => onUpdateDailyGoal(dailyHabit.dailyGoal - 5)}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-[var(--card-text)] shadow-sm transition-transform active:scale-95 disabled:opacity-40 dark:bg-[#162844]"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-[44px] text-center text-sm font-extrabold text-[var(--accent-blue)] tabular-nums">
                {toPersianDigits(dailyHabit.dailyGoal)}
              </span>
              <button
                type="button"
                aria-label="افزایش هدف روزانه"
                disabled={dailyHabit.dailyGoal >= MAX_DAILY_GOAL}
                onClick={() => onUpdateDailyGoal(dailyHabit.dailyGoal + 5)}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-[var(--card-text)] shadow-sm transition-transform active:scale-95 disabled:opacity-40 dark:bg-[#162844]"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {DAILY_GOAL_PRESETS.map((preset) => {
              const active = dailyHabit.dailyGoal === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onUpdateDailyGoal(preset)}
                  className={`min-h-[36px] rounded-full px-3.5 text-xs font-bold tabular-nums transition-colors ${
                    active
                      ? 'bg-[#14b8a6] text-white shadow-sm'
                      : 'bg-[var(--card-subtle)] text-[var(--card-muted)] hover:text-[var(--card-text)]'
                  }`}
                >
                  {toPersianDigits(preset)} لغت
                </button>
              );
            })}
          </div>
        </div>

        {/* Daily Reminder Notification */}
        <div className="mt-5 border-t border-[var(--card-divider)] pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {reminderEnabled ? (
                <Bell className="h-5 w-5 text-[#1d5bbf] dark:text-[#7db8ff]" />
              ) : (
                <BellOff className="h-5 w-5 text-[var(--card-muted)]" />
              )}
              <div>
                <p className="text-sm font-bold text-[var(--card-text)]">
                  یادآور روزانه
                </p>
                <p className="text-[11px] text-[var(--card-muted)] tabular-nums">
                  {reminderEnabled
                    ? `فعال در ساعت ${toPersianDigits(reminderTime)}`
                    : 'غیرفعال'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <input
                type="time"
                dir="ltr"
                value={reminderTime}
                aria-label="ساعت یادآور روزانه"
                onChange={(event) => {
                  const nextTime = event.target.value || '20:00';
                  onUpdateReminder(reminderEnabled, nextTime);
                  if (reminderEnabled) {
                    setReminderNote(
                      `ساعت یادآور به ${toPersianDigits(nextTime)} تغییر کرد.`
                    );
                  }
                }}
                className="min-h-[40px] rounded-xl border border-[var(--card-divider)] bg-[var(--card-subtle)] px-3 text-sm font-bold text-[var(--card-text)] tabular-nums focus:border-[#14b8a6] focus:outline-none"
              />

              <button
                type="button"
                role="switch"
                aria-checked={reminderEnabled}
                aria-label="فعال‌سازی یادآور روزانه"
                onClick={handleToggleReminder}
                className={`relative h-8 w-14 rounded-full transition-colors ${
                  reminderEnabled ? 'bg-[#14b8a6]' : 'bg-[#cbd5e1] dark:bg-[#334155]'
                }`}
              >
                <span
                  className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow-sm transition-all ${
                    reminderEnabled ? 'right-1' : 'left-1'
                  }`}
                />
              </button>
            </div>
          </div>

          {reminderNote ? (
            <p className="mt-3 rounded-xl bg-[var(--card-subtle)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--card-muted)]">
              {reminderNote}
            </p>
          ) : null}
        </div>
      </section>

      {/* Personalization Card (Stage 5: Theme & Font Size) */}
      <section className="surface-card mt-5 rounded-[32px] p-6 sm:p-8">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#f97316]/14 text-[#ea580c] dark:text-[#fdba74]">
            <Type className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-[var(--card-text)] sm:text-lg">
              شخصی‌سازی نمایش
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--card-muted)] sm:text-sm">
              پوسته و اندازه فونت دلخواه خود را برای مطالعه راحت‌تر انتخاب کنید.
            </p>
          </div>
        </div>

        {/* Light / Dark / System theme selector */}
        <div className="mt-5 border-t border-[var(--card-divider)] pt-5">
          <p className="mb-3 text-sm font-bold text-[var(--card-text)]">پوسته برنامه</p>
          <div className="grid grid-cols-3 gap-2 rounded-2xl bg-[var(--card-subtle)] p-1.5">
            {(
              [
                { id: 'light', label: 'روشن', icon: Sun },
                { id: 'dark', label: 'تیره', icon: Moon },
                { id: 'system', label: 'مطابق سیستم', icon: Monitor },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              const active = themeMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateThemeMode(opt.id)}
                  className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-bold transition-all ${
                    active
                      ? 'bg-[#1d5bbf] text-white shadow-sm'
                      : 'text-[var(--card-muted)] hover:text-[var(--card-text)]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Adjustable Font Size */}
        <div className="mt-5 border-t border-[var(--card-divider)] pt-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="text-sm font-bold text-[var(--card-text)]">اندازه فونت</p>
            <span className="text-xs font-extrabold text-[var(--accent-blue)] tabular-nums">
              {toPersianDigits(Math.round(fontScale * 100))}%
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {FONT_SCALE_OPTIONS.map((opt) => {
              const active = Math.abs(fontScale - opt.value) < 0.04;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdateFontScale(opt.value)}
                  className={`min-h-[40px] rounded-xl px-3 text-xs font-bold transition-colors ${
                    active
                      ? 'bg-[#14b8a6] text-white shadow-sm'
                      : 'bg-[var(--card-subtle)] text-[var(--card-muted)] hover:text-[var(--card-text)]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="mt-3 rounded-2xl bg-[var(--card-subtle)] px-4 py-3 text-center">
            <p dir="ltr" lang="en" className="text-sm font-extrabold text-[var(--card-text)]">
              Abandon · نمونه نمایش متن
            </p>
          </div>
        </div>
      </section>

      {/* Backup & Restore Card (Stage 1: Data safety) */}
      <section className="surface-card mt-5 rounded-[32px] p-6 sm:p-8">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#1d5bbf]/12 text-[#1d5bbf] dark:bg-[#7db8ff]/15 dark:text-[#7db8ff]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-[var(--card-text)] sm:text-lg">
              پشتیبان‌گیری و بازیابی
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--card-muted)] sm:text-sm">
              تمام پیشرفت‌ها، علاقه‌مندی‌ها، جعبه مرور، یادداشت‌ها و تنظیمات شما در یک فایل
              JSON ذخیره و بازیابی می‌شوند.
            </p>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          className="hidden"
          onChange={handleFileSelected}
        />

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={handleExportClick}
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[#1d5bbf] px-4 text-sm font-bold text-white shadow-md transition-transform duration-150 hover:bg-[#174aa0] active:scale-[0.98]"
          >
            <Download className="h-4 w-4" />
            <span>ذخیره پشتیبان (JSON)</span>
          </button>

          <button
            type="button"
            onClick={handleOpenFilePicker}
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-[#1d5bbf]/30 bg-white px-4 text-sm font-bold text-[#1d5bbf] transition-colors duration-150 hover:bg-[#1d5bbf]/8 active:scale-[0.98] dark:border-[#7db8ff]/30 dark:bg-[#162844] dark:text-[#7db8ff] dark:hover:bg-[#7db8ff]/10"
          >
            <Upload className="h-4 w-4" />
            <span>بازیابی از فایل</span>
          </button>
        </div>

        {pendingRestore && (
          <div className="mt-4 rounded-2xl border border-[#f59e0b]/40 bg-[#fffbeb] p-4 text-right dark:border-[#fbbf24]/30 dark:bg-[#3a2a0b]/50">
            <p className="text-sm font-bold text-[#92400e] dark:text-[#fde68a]">
              آیا داده‌های فعلی با فایل پشتیبان جایگزین شوند؟
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#78350f] dark:text-[#fef3c7]/90">
              فایل: <span dir="ltr" className="inline-block font-semibold">{pendingRestore.fileName}</span>
              <br />
              شامل {toPersianDigits(Object.keys(pendingRestore.payload.progress).length)} وضعیت لغت،{' '}
              {toPersianDigits(pendingRestore.payload.favorites.length)} علاقه‌مندی،{' '}
              {toPersianDigits(Object.keys(pendingRestore.payload.quizScores).length)} آزمون،{' '}
              {toPersianDigits(Object.keys(pendingRestore.payload.reviewBox).length)} لغت در جعبه مرور و{' '}
              {toPersianDigits(Object.keys(pendingRestore.payload.notes).length)} یادداشت.
            </p>
            <div className="mt-3.5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleConfirmRestore}
                className="min-h-[40px] rounded-xl bg-[#ea580c] px-4 text-xs font-bold text-white transition-transform active:scale-95 hover:bg-[#c2410c]"
              >
                تأیید و بازیابی
              </button>
              <button
                type="button"
                onClick={() => setPendingRestore(null)}
                className="min-h-[40px] rounded-xl border border-black/15 bg-white px-4 text-xs font-bold text-[var(--card-text)] transition-colors hover:bg-black/5 dark:border-white/20 dark:bg-transparent dark:hover:bg-white/10"
              >
                انصراف
              </button>
            </div>
          </div>
        )}

        {backupStatus && (
          <div
            role="status"
            className={`mt-4 flex items-start gap-2.5 rounded-2xl p-3.5 text-xs font-semibold leading-relaxed sm:text-sm ${
              backupStatus.tone === 'success'
                ? 'bg-[#ecfdf5] text-[#047857] dark:bg-[#064e3b]/40 dark:text-[#6ee7b7]'
                : 'bg-[#fef2f2] text-[#b91c1c] dark:bg-[#7f1d1d]/35 dark:text-[#fca5a5]'
            }`}
          >
            {backupStatus.tone === 'success' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>{backupStatus.message}</span>
          </div>
        )}
      </section>
    </div>
  );
}


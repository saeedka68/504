import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  ActiveScreen,
  LessonGroup,
  ProgressMap,
  QuizScoresMap,
  ReviewBoxMap,
  WordEntry,
  WordStatus,
} from './types/word';
import { groupWordsByLesson, loadWordsData, toPersianDigits } from './utils/text';
import {
  DEFAULT_DAILY_GOAL,
  DEFAULT_REMINDER_TIME,
  addOrResetReviewBoxWord,
  clampDailyGoal,
  computeDailyHabitStats,
  getTodayDateKey,
  getWordKey,
  loadDailyActivity,
  loadFavorites,
  loadProgress,
  loadQuizScores,
  loadReviewBox,
  loadViewedWords,
  recordReviewBoxCorrect,
  recordWordStudiedToday,
  saveDailyActivity,
  saveFavorites,
  saveProgress,
  saveQuizScores,
  saveReviewBox,
  saveViewedWords,
  type DailyActivityMap,
} from './utils/progress';
import {
  createBackupPayload,
  downloadBackupJson,
  loadNotes,
  loadSettings,
  saveNotes,
  saveSettings,
  type AppBackupPayload,
  type AppSettingsBackup,
  type NotesMap,
} from './utils/backup';
import { AbstractBackdrop } from './components/AbstractBackdrop';
import { TopBar } from './components/TopBar';
import {
  FloatingBottomNav,
  type BottomNavTab,
} from './components/FloatingBottomNav';
import { LessonsView } from './components/LessonsView';
import { FavoritesView } from './components/FavoritesView';
import { ProgressView, type ThemeMode } from './components/ProgressView';
import { AboutView } from './components/AboutView';
import { SearchView } from './components/SearchView';
import { ReviewView } from './components/ReviewView';
import { LessonWordsView } from './components/LessonWordsView';
import { FlashcardsView } from './components/FlashcardsView';
import { QuizView } from './components/QuizView';
import { WordDetailView } from './components/WordDetailView';

const THEME_STORAGE_KEY = 'vocabulary504_theme';
const LAST_REMINDER_DATE_KEY = 'vocabulary504_last_reminder_date';

function readInitialThemeMode(): ThemeMode {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark' || stored === 'system') return stored;
  } catch {
    // Ignore storage errors
  }
  return 'light';
}

function readSystemPrefersDark(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function clampFontScale(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 1;
  return Math.min(1.35, Math.max(0.85, Number(value.toFixed(2))));
}

export default function App() {
  const [words, setWords] = useState<WordEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [screen, setScreen] = useState<ActiveScreen>({ type: 'lessons' });
  const [searchQuery, setSearchQuery] = useState('');
  const [themeMode, setThemeMode] = useState<ThemeMode>(readInitialThemeMode);
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(readSystemPrefersDark);
  const [progress, setProgress] = useState<ProgressMap>(loadProgress);
  const [favorites, setFavorites] = useState<Set<string>>(loadFavorites);
  const [viewedWords, setViewedWords] = useState<Set<string>>(loadViewedWords);
  const [quizScores, setQuizScores] = useState<QuizScoresMap>(loadQuizScores);
  const [reviewBox, setReviewBox] = useState<ReviewBoxMap>(() =>
    loadReviewBox(loadProgress())
  );
  const [notes, setNotes] = useState<NotesMap>(loadNotes);
  const [dailyActivity, setDailyActivity] = useState<DailyActivityMap>(loadDailyActivity);
  const [settings, setSettings] = useState<AppSettingsBackup>(() => {
    const initialMode = readInitialThemeMode();
    const initialDark = initialMode === 'dark' || (initialMode === 'system' && readSystemPrefersDark());
    return { ...loadSettings(initialDark), theme: initialMode };
  });
  const [showReminderBanner, setShowReminderBanner] = useState(false);

  const isDark =
    themeMode === 'dark' || (themeMode === 'system' && systemPrefersDark);
  const fontScale = clampFontScale(settings.fontScale);

  const dailyGoal = clampDailyGoal(
    typeof settings.dailyGoal === 'number' ? settings.dailyGoal : DEFAULT_DAILY_GOAL
  );
  const reminderEnabled = Boolean(settings.reminderEnabled);
  const reminderTime =
    typeof settings.reminderTime === 'string' && /^\d{2}:\d{2}$/.test(settings.reminderTime)
      ? settings.reminderTime
      : DEFAULT_REMINDER_TIME;

  useEffect(() => saveProgress(progress), [progress]);
  useEffect(() => saveFavorites(favorites), [favorites]);
  useEffect(() => saveViewedWords(viewedWords), [viewedWords]);
  useEffect(() => saveQuizScores(quizScores), [quizScores]);
  useEffect(() => saveReviewBox(reviewBox), [reviewBox]);
  useEffect(() => saveNotes(notes), [notes]);
  useEffect(() => saveDailyActivity(dailyActivity), [dailyActivity]);
  useEffect(() => saveSettings(settings), [settings]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event: MediaQueryListEvent) => {
      setSystemPrefersDark(event.matches);
    };
    setSystemPrefersDark(mq.matches);
    mq.addEventListener?.('change', handleChange);
    return () => mq.removeEventListener?.('change', handleChange);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, themeMode);
    } catch {
      // Ignore storage errors
    }
    setSettings((prev) => (prev.theme === themeMode ? prev : { ...prev, theme: themeMode }));
  }, [themeMode]);

  useEffect(() => {
    document.documentElement.style.fontSize = `${Math.round(fontScale * 100)}%`;
  }, [fontScale]);

  const fetchData = useCallback(() => {
    setIsLoading(true);
    setErrorMessage(null);
    loadWordsData()
      .then((data) => {
        setWords(data);
        setIsLoading(false);
      })
      .catch((error: unknown) => {
        setErrorMessage(
          error instanceof Error ? error.message : 'خطا در بارگذاری فایل words.json'
        );
        setIsLoading(false);
      });
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const lessons = useMemo(() => groupWordsByLesson(words), [words]);
  const reviewCount = useMemo(() => Object.keys(reviewBox).length, [reviewBox]);
  const dailyHabit = useMemo(
    () => computeDailyHabitStats(dailyActivity, dailyGoal),
    [dailyActivity, dailyGoal]
  );
  const [reviewDeckSnapshot, setReviewDeckSnapshot] = useState<LessonGroup | null>(null);

  useEffect(() => {
    if (!reminderEnabled) return;
    const checkReminder = () => {
      const now = new Date();
      const todayKey = getTodayDateKey(now);
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      if (`${hh}:${mm}` !== reminderTime) return;
      try {
        if (localStorage.getItem(LAST_REMINDER_DATE_KEY) === todayKey) return;
        localStorage.setItem(LAST_REMINDER_DATE_KEY, todayKey);
      } catch {
        // Ignore storage errors
      }
      setShowReminderBanner(true);
      if (
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'granted'
      ) {
        try {
          new Notification('یادآور روزانه لغات ۵۰۴', {
            body: `وقت تمرین امروز است! هدف روزانه: ${toPersianDigits(dailyGoal)} لغت`,
          });
        } catch {
          // Fallback banner already shown
        }
      }
    };
    checkReminder();
    const id = window.setInterval(checkReminder, 30000);
    return () => window.clearInterval(id);
  }, [reminderEnabled, reminderTime, dailyGoal]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const markWordViewed = useCallback((entry: WordEntry) => {
    const key = getWordKey(entry);
    setViewedWords((prev) => {
      if (prev.has(key)) return prev;
      const next = new Set(prev);
      next.add(key);
      return next;
    });
    setDailyActivity((prev) => recordWordStudiedToday(prev, key));
  }, []);

  const handleGoLessons = () => {
    setScreen({ type: 'lessons' });
    scrollToTop();
  };

  const handleGoFavorites = () => {
    setScreen({ type: 'favorites' });
    scrollToTop();
  };

  const handleGoReview = () => {
    setScreen({ type: 'review' });
    scrollToTop();
  };

  const handleGoProgress = () => {
    setScreen({ type: 'progress' });
    scrollToTop();
  };

  const handleGoAbout = () => {
    setScreen({ type: 'about' });
    scrollToTop();
  };

  const handleGoSearch = () => {
    setScreen({ type: 'search' });
    scrollToTop();
  };

  const handleSelectBottomTab = (tab: BottomNavTab) => {
    if (tab === 'home') handleGoLessons();
    else if (tab === 'favorites') handleGoFavorites();
    else if (tab === 'review') handleGoReview();
    else if (tab === 'progress') handleGoProgress();
  };

  const handleSelectLesson = (lessonNumber: number) => {
    setScreen({ type: 'lesson', lesson: lessonNumber });
    scrollToTop();
  };

  const handleOpenFlashcards = (lessonNumber: number) => {
    setScreen({ type: 'flashcards', lesson: lessonNumber });
    scrollToTop();
  };

  const handleOpenQuiz = (lessonNumber: number) => {
    setScreen({ type: 'quiz', lesson: lessonNumber });
    scrollToTop();
  };

  const buildReviewSnapshot = (): LessonGroup | null => {
    const flagged = words
      .filter((entry) => Boolean(reviewBox[getWordKey(entry)]))
      .sort((a, b) =>
        a.lesson !== b.lesson ? a.lesson - b.lesson : a.number - b.number
      );
    if (flagged.length === 0) return null;
    return { lesson: 0, words: flagged };
  };

  const handleStartReviewFlashcards = () => {
    const snapshot = buildReviewSnapshot();
    if (!snapshot) return;
    setReviewDeckSnapshot(snapshot);
    setScreen({ type: 'flashcards', lesson: 0, reviewAll: true });
    scrollToTop();
  };

  const handleStartReviewQuiz = () => {
    const snapshot = buildReviewSnapshot();
    if (!snapshot) return;
    setReviewDeckSnapshot(snapshot);
    setScreen({ type: 'quiz', lesson: 0, reviewAll: true });
    scrollToTop();
  };

  const handleToggleFavorite = (entry: WordEntry) => {
    const key = getWordKey(entry);
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleQuizAnswerResult = (
    entry: WordEntry,
    result: 'correct' | 'wrong' | 'idk'
  ): { graduated?: boolean; streakDaysCount?: number } => {
    const key = getWordKey(entry);
    setDailyActivity((prev) => recordWordStudiedToday(prev, key));
    if (result === 'wrong' || result === 'idk') {
      setReviewBox((prev) => addOrResetReviewBoxWord(prev, key, result));
      setProgress((prev) => ({ ...prev, [key]: 'review' }));
      return { graduated: false, streakDaysCount: 0 };
    }

    if (reviewBox[key]) {
      const { nextReviewBox, graduated } = recordReviewBoxCorrect(
        reviewBox,
        key,
        getTodayDateKey()
      );
      setReviewBox(nextReviewBox);
      if (graduated) {
        setProgress((prev) => ({ ...prev, [key]: 'known' }));
        return { graduated: true, streakDaysCount: 3 };
      }
      return {
        graduated: false,
        streakDaysCount: nextReviewBox[key]?.streakDays.length ?? 0,
      };
    }

    setProgress((prev) => ({ ...prev, [key]: 'known' }));
    return { graduated: false };
  };

  const handleCompleteLessonQuiz = (
    lesson: number,
    correct: number,
    total: number
  ) => {
    const percent = total > 0 ? Math.round((correct / total) * 100) : 0;
    setQuizScores((prev) => ({
      ...prev,
      [lesson]: {
        correct,
        total,
        percent,
        updatedAt: new Date().toISOString(),
      },
    }));
  };

  const handleMarkWord = (entry: WordEntry, status: WordStatus) => {
    const key = getWordKey(entry);
    if (status === 'review') {
      setReviewBox((prev) => addOrResetReviewBoxWord(prev, key, 'wrong'));
      setProgress((prev) => ({ ...prev, [key]: 'review' }));
      return;
    }

    if (reviewBox[key]) {
      const { nextReviewBox, graduated } = recordReviewBoxCorrect(
        reviewBox,
        key,
        getTodayDateKey()
      );
      setReviewBox(nextReviewBox);
      if (graduated) {
        setProgress((prev) => ({ ...prev, [key]: 'known' }));
      }
    } else {
      setProgress((prev) => ({ ...prev, [key]: 'known' }));
    }
  };

  const handleMarkCorrectToday = (entry: WordEntry) => {
    const key = getWordKey(entry);
    const { nextReviewBox, graduated } = recordReviewBoxCorrect(
      reviewBox,
      key,
      getTodayDateKey()
    );
    setReviewBox(nextReviewBox);
    if (graduated) {
      setProgress((prev) => ({ ...prev, [key]: 'known' }));
    }
  };

  const handleRemoveFromReviewBox = (entry: WordEntry) => {
    const key = getWordKey(entry);
    setReviewBox((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setProgress((prev) => {
      const next = { ...prev };
      if (next[key] === 'review') delete next[key];
      return next;
    });
  };

  const handleResetLessonProgress = (lessonNumber: number) => {
    const prefix = `${lessonNumber}-`;
    setProgress((prev) => {
      const next: ProgressMap = {};
      for (const [key, value] of Object.entries(prev)) {
        if (!key.startsWith(prefix)) next[key] = value;
      }
      return next;
    });
  };

  const handleUpdateDailyGoal = useCallback((goal: number) => {
    const nextGoal = clampDailyGoal(goal);
    setSettings((prev) => ({ ...prev, dailyGoal: nextGoal }));
  }, []);

  const handleUpdateReminder = useCallback((enabled: boolean, time: string) => {
    setSettings((prev) => ({
      ...prev,
      reminderEnabled: enabled,
      reminderTime: time,
    }));
  }, []);

  const handleUpdateThemeMode = useCallback((nextMode: ThemeMode) => {
    setThemeMode(nextMode);
  }, []);

  const handleUpdateFontScale = useCallback((nextScale: number) => {
    const clamped = clampFontScale(nextScale);
    setSettings((prev) => ({ ...prev, fontScale: clamped }));
  }, []);

  const handleSaveNote = useCallback((entry: WordEntry, rawNote: string) => {
    const key = getWordKey(entry);
    const cleaned = rawNote.trim();
    setNotes((prev) => {
      const next = { ...prev };
      if (!cleaned) delete next[key];
      else next[key] = cleaned;
      return next;
    });
  }, []);

  const handleExportBackup = useCallback(() => {
    const payload = createBackupPayload({
      progress,
      favorites,
      viewedWords,
      quizScores,
      reviewBox,
      notes,
      dailyActivity,
      settings: {
        ...settings,
        theme: themeMode,
        fontScale,
        dailyGoal,
        reminderEnabled,
        reminderTime,
      },
    });
    return downloadBackupJson(payload);
  }, [
    progress,
    favorites,
    viewedWords,
    quizScores,
    reviewBox,
    notes,
    dailyActivity,
    settings,
    themeMode,
    fontScale,
    dailyGoal,
    reminderEnabled,
    reminderTime,
  ]);

  const handleRestoreBackup = useCallback((payload: AppBackupPayload) => {
    setProgress(payload.progress);
    setFavorites(new Set(payload.favorites));
    setViewedWords(new Set(payload.viewedWords));
    setQuizScores(payload.quizScores);
    setReviewBox(payload.reviewBox);
    setNotes(payload.notes);
    setDailyActivity(payload.dailyActivity ?? {});
    setSettings(payload.settings);
    if (
      payload.settings.theme === 'dark' ||
      payload.settings.theme === 'light' ||
      payload.settings.theme === 'system'
    ) {
      setThemeMode(payload.settings.theme);
    }
  }, []);

  const handleSelectWord = (
    entry: WordEntry,
    fromSearch = false,
    fromReview = false,
    fromFavorites = false
  ) => {
    markWordViewed(entry);
    setScreen({
      type: 'detail',
      lesson: entry.lesson,
      number: entry.number,
      fromSearch,
      fromReview,
      fromFavorites,
    });
    scrollToTop();
  };

  const handleBack = () => {
    if (screen.type === 'detail') {
      if (screen.fromFavorites) setScreen({ type: 'favorites' });
      else if (screen.fromReview) setScreen({ type: 'review' });
      else if (screen.fromSearch) setScreen({ type: 'search' });
      else setScreen({ type: 'lesson', lesson: screen.lesson });
      scrollToTop();
    } else if (screen.type === 'about') {
      setScreen({ type: 'progress' });
      scrollToTop();
    } else if (screen.type === 'flashcards' || screen.type === 'quiz') {
      if (screen.reviewAll) setScreen({ type: 'review' });
      else setScreen({ type: 'lesson', lesson: screen.lesson });
      scrollToTop();
    } else {
      setScreen({ type: 'lessons' });
      scrollToTop();
    }
  };

  const currentLessonGroup = useMemo(() => {
    if (
      screen.type === 'lesson' ||
      (screen.type === 'quiz' && !screen.reviewAll) ||
      (screen.type === 'flashcards' && !screen.reviewAll) ||
      screen.type === 'detail'
    ) {
      return lessons.find((g) => g.lesson === screen.lesson) ?? null;
    }
    return null;
  }, [lessons, screen]);

  const currentWordContext = useMemo(() => {
    if (screen.type !== 'detail' || !currentLessonGroup) return null;
    const idx = currentLessonGroup.words.findIndex(
      (w) => w.number === screen.number
    );
    if (idx === -1) return null;
    return {
      entry: currentLessonGroup.words[idx],
      prevEntry: idx > 0 ? currentLessonGroup.words[idx - 1] : null,
      nextEntry:
        idx < currentLessonGroup.words.length - 1
          ? currentLessonGroup.words[idx + 1]
          : null,
      total: currentLessonGroup.words.length,
    };
  }, [screen, currentLessonGroup]);

  const pageTitle =
    screen.type === 'lesson'
      ? `درس ${toPersianDigits(screen.lesson)}`
      : screen.type === 'flashcards'
        ? screen.reviewAll
          ? 'فلش‌کارت جعبه مرور'
          : `فلش‌کارت درس ${toPersianDigits(screen.lesson)}`
        : screen.type === 'quiz'
          ? screen.reviewAll
            ? 'آزمون جعبه مرور'
            : `آزمون درس ${toPersianDigits(screen.lesson)}`
          : screen.type === 'review'
            ? 'جعبه مرور'
            : screen.type === 'favorites'
              ? 'علاقه‌مندی‌ها'
              : screen.type === 'progress'
                ? 'پیشرفت من'
                : screen.type === 'about'
                  ? 'درباره نرم‌افزار'
                  : screen.type === 'detail' && currentWordContext
                    ? currentWordContext.entry.word
                    : screen.type === 'search'
                      ? 'جستجو'
                      : 'لغات ۵۰۴';

  const activeBottomTab: BottomNavTab =
    screen.type === 'favorites' ||
    (screen.type === 'detail' && screen.fromFavorites)
      ? 'favorites'
      : screen.type === 'review' ||
          ((screen.type === 'flashcards' || screen.type === 'quiz') && screen.reviewAll) ||
          (screen.type === 'detail' && screen.fromReview)
        ? 'review'
        : screen.type === 'progress' || screen.type === 'about'
          ? 'progress'
          : 'home';

  return (
    <div className="relative flex min-h-screen flex-col">
      <AbstractBackdrop />

      <TopBar
        title={pageTitle}
        showBack={screen.type !== 'lessons'}
        onBack={handleBack}
        onGoLessons={handleGoLessons}
        onGoSearch={handleGoSearch}
        isDark={isDark}
        onToggleTheme={() => setThemeMode(isDark ? 'light' : 'dark')}
      />

      <main className="flex-1">
        {showReminderBanner ? (
          <div className="mx-auto max-w-2xl px-4 pt-3 sm:px-6">
            <div className="surface-card flex items-center justify-between gap-3 rounded-2xl border border-[#14b8a6]/50 px-4 py-3 text-sm">
              <p className="font-bold text-[var(--card-text)] tabular-nums">
                یادآور روزانه: امروز {toPersianDigits(dailyHabit.todayCount)} از{' '}
                {toPersianDigits(dailyHabit.dailyGoal)} لغت خوانده شده است.
              </p>
              <button
                type="button"
                onClick={() => setShowReminderBanner(false)}
                className="shrink-0 rounded-xl bg-[#14b8a6] px-3 py-1.5 text-xs font-bold text-white"
              >
                بستن
              </button>
            </div>
          </div>
        ) : null}

        {isLoading ? (
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
            <div className="h-9 w-48 animate-pulse rounded-2xl bg-white/18" />
            <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 12 }).map((_, index) => (
                <div
                  key={index}
                  className="h-28 animate-pulse rounded-[22px] bg-white/16"
                />
              ))}
            </div>
          </div>
        ) : errorMessage ? (
          <div className="mx-auto max-w-md px-4 py-20 text-center">
            <div className="surface-card rounded-3xl p-8">
              <p className="text-base font-bold text-[var(--card-text)]">
                خطا در بارگذاری لغات
              </p>
              <p className="mt-2 text-sm text-[var(--card-muted)]">{errorMessage}</p>
              <button
                type="button"
                onClick={fetchData}
                className="cta-primary-quiz mt-6 inline-flex min-h-[44px] items-center rounded-full px-6 text-sm font-bold text-white"
              >
                تلاش مجدد
              </button>
            </div>
          </div>
        ) : screen.type === 'lessons' ? (
          <LessonsView
            allWords={words}
            lessons={lessons}
            progress={progress}
            reviewBox={reviewBox}
            favorites={favorites}
            quizScores={quizScores}
            query={searchQuery}
            onQueryChange={setSearchQuery}
            onSelectLesson={handleSelectLesson}
            onSelectWord={(entry, fromSearch) =>
              handleSelectWord(entry, fromSearch, false, false)
            }
            onToggleFavorite={handleToggleFavorite}
            onOpenReview={handleGoReview}
            onStartReviewQuiz={handleStartReviewQuiz}
            onStartReviewFlashcards={handleStartReviewFlashcards}
            dailyHabit={dailyHabit}
            onOpenProgress={handleGoProgress}
          />
        ) : screen.type === 'favorites' ? (
          <FavoritesView
            allWords={words}
            favorites={favorites}
            progress={progress}
            reviewBox={reviewBox}
            onSelectWord={(entry) => handleSelectWord(entry, false, false, true)}
            onToggleFavorite={handleToggleFavorite}
            onGoLessons={handleGoLessons}
          />
        ) : screen.type === 'progress' ? (
          <ProgressView
            allWords={words}
            lessons={lessons}
            viewedWords={viewedWords}
            quizScores={quizScores}
            reviewBox={reviewBox}
            dailyHabit={dailyHabit}
            reminderEnabled={reminderEnabled}
            reminderTime={reminderTime}
            themeMode={themeMode}
            fontScale={fontScale}
            onUpdateThemeMode={handleUpdateThemeMode}
            onUpdateFontScale={handleUpdateFontScale}
            onUpdateDailyGoal={handleUpdateDailyGoal}
            onUpdateReminder={handleUpdateReminder}
            onOpenAbout={handleGoAbout}
            onOpenReview={handleGoReview}
            onExportBackup={handleExportBackup}
            onRestoreBackup={handleRestoreBackup}
          />
        ) : screen.type === 'about' ? (
          <AboutView onBack={handleGoProgress} />
        ) : screen.type === 'review' ? (
          <ReviewView
            allWords={words}
            reviewBox={reviewBox}
            favorites={favorites}
            onSelectWord={(entry) => handleSelectWord(entry, false, true, false)}
            onToggleFavorite={handleToggleFavorite}
            onMarkCorrectToday={handleMarkCorrectToday}
            onRemoveFromBox={handleRemoveFromReviewBox}
            onStartReviewQuiz={handleStartReviewQuiz}
            onStartReviewFlashcards={handleStartReviewFlashcards}
            onGoLessons={handleGoLessons}
          />
        ) : screen.type === 'search' ? (
          <SearchView
            allWords={words}
            progress={progress}
            reviewBox={reviewBox}
            favorites={favorites}
            query={searchQuery}
            onQueryChange={setSearchQuery}
            onSelectWord={(entry) => handleSelectWord(entry, true, false, false)}
            onToggleFavorite={handleToggleFavorite}
          />
        ) : screen.type === 'lesson' && currentLessonGroup ? (
          <LessonWordsView
            group={currentLessonGroup}
            totalLessons={lessons.length}
            progress={progress}
            reviewBox={reviewBox}
            favorites={favorites}
            lastQuizScore={quizScores[currentLessonGroup.lesson]}
            onSelectWord={(entry) => handleSelectWord(entry, false, false, false)}
            onToggleFavorite={handleToggleFavorite}
            onOpenFlashcards={() => handleOpenFlashcards(currentLessonGroup.lesson)}
            onOpenQuiz={() => handleOpenQuiz(currentLessonGroup.lesson)}
            onChangeLesson={handleSelectLesson}
            onBackToLessons={handleGoLessons}
          />
        ) : screen.type === 'flashcards' && screen.reviewAll && reviewDeckSnapshot ? (
          <FlashcardsView
            group={reviewDeckSnapshot}
            progress={progress}
            reviewBox={reviewBox}
            notes={notes}
            isReviewDeck
            backLabel="جعبه مرور"
            onMarkWord={handleMarkWord}
            onWordViewed={markWordViewed}
            onResetLessonProgress={handleResetLessonProgress}
            onBackToLesson={handleGoReview}
          />
        ) : screen.type === 'flashcards' && currentLessonGroup ? (
          <FlashcardsView
            group={currentLessonGroup}
            progress={progress}
            reviewBox={reviewBox}
            notes={notes}
            onMarkWord={handleMarkWord}
            onWordViewed={markWordViewed}
            onResetLessonProgress={handleResetLessonProgress}
            onBackToLesson={() => handleSelectLesson(currentLessonGroup.lesson)}
          />
        ) : screen.type === 'quiz' && screen.reviewAll && reviewDeckSnapshot ? (
          <QuizView
            group={reviewDeckSnapshot}
            allWords={words}
            isReviewQuiz
            onBack={handleGoReview}
            onSelectWord={(entry) => handleSelectWord(entry, false, true, false)}
            onAnswerResult={handleQuizAnswerResult}
          />
        ) : screen.type === 'quiz' && currentLessonGroup ? (
          <QuizView
            group={currentLessonGroup}
            allWords={words}
            onBack={() => handleSelectLesson(currentLessonGroup.lesson)}
            onSelectWord={(entry) => handleSelectWord(entry, false, false, false)}
            onAnswerResult={handleQuizAnswerResult}
            onCompleteLessonQuiz={handleCompleteLessonQuiz}
          />
        ) : screen.type === 'detail' && currentWordContext ? (
          <WordDetailView
            entry={currentWordContext.entry}
            lessonTotalWords={currentWordContext.total}
            prevEntry={currentWordContext.prevEntry}
            nextEntry={currentWordContext.nextEntry}
            isFavorite={favorites.has(getWordKey(currentWordContext.entry))}
            reviewBoxItem={reviewBox[getWordKey(currentWordContext.entry)]}
            personalNote={notes[getWordKey(currentWordContext.entry)] ?? ''}
            backLabel={
              screen.fromFavorites
                ? 'بازگشت به علاقه‌مندی‌ها'
                : screen.fromReview
                  ? 'بازگشت به جعبه مرور'
                  : screen.fromSearch
                    ? 'بازگشت به جستجو'
                    : `درس ${toPersianDigits(currentWordContext.entry.lesson)}`
            }
            onBack={handleBack}
            onToggleFavorite={handleToggleFavorite}
            onSaveNote={handleSaveNote}
            onNavigateWord={(entry) => {
              markWordViewed(entry);
              setScreen({
                type: 'detail',
                lesson: entry.lesson,
                number: entry.number,
                fromSearch: screen.fromSearch,
                fromReview: screen.fromReview,
                fromFavorites: screen.fromFavorites,
              });
            }}
          />
        ) : null}
      </main>

      {/* Rounded Floating 4-Tab Bottom Navigation Bar (NO ads) */}
      <FloatingBottomNav
        activeTab={activeBottomTab}
        reviewCount={reviewCount}
        onSelect={handleSelectBottomTab}
      />
    </div>
  );
}

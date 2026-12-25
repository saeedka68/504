package com.vocabulary504.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import com.vocabulary504.app.data.LessonGroup
import com.vocabulary504.app.data.LessonQuizScore
import com.vocabulary504.app.data.ProgressRepository
import com.vocabulary504.app.data.Word
import com.vocabulary504.app.data.WordStatus
import com.vocabulary504.app.data.WordsRepository
import com.vocabulary504.app.ui.components.FloatingBottomBar
import com.vocabulary504.app.ui.screens.AboutScreen
import com.vocabulary504.app.ui.screens.FavoritesScreen
import com.vocabulary504.app.ui.screens.FlashcardsScreen
import com.vocabulary504.app.ui.screens.LessonWordsScreen
import com.vocabulary504.app.ui.screens.LessonsScreen
import com.vocabulary504.app.ui.screens.ProgressScreen
import com.vocabulary504.app.ui.screens.QuizScreen
import com.vocabulary504.app.ui.screens.ReviewScreen
import com.vocabulary504.app.ui.screens.WordDetailScreen
import com.vocabulary504.app.ui.theme.AbstractGradientBackground
import com.vocabulary504.app.ui.theme.Vocabulary504Theme
import com.vocabulary504.app.util.DailyReminderScheduler
import com.vocabulary504.app.util.rememberPronunciationHelper

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        DailyReminderScheduler.ensureChannel(applicationContext)

        val repository = WordsRepository(applicationContext)
        val progressRepository = ProgressRepository(applicationContext)

        setContent {
            var searchQuery by rememberSaveable { mutableStateOf("") }
            var progress by remember { mutableStateOf(progressRepository.loadAll()) }
            var favorites by remember { mutableStateOf(progressRepository.loadFavorites()) }
            var viewedWords by remember { mutableStateOf(progressRepository.loadViewedWords()) }
            var quizScores by remember { mutableStateOf(progressRepository.loadQuizScores()) }
            var reviewBox by remember { mutableStateOf(progressRepository.loadReviewBox(progress)) }
            var notes by remember { mutableStateOf(progressRepository.loadNotes()) }
            var dailyActivity by remember { mutableStateOf(progressRepository.loadDailyActivity()) }
            var settings by remember { mutableStateOf(progressRepository.loadSettings()) }
            var reviewDeckSnapshot by remember { mutableStateOf<LessonGroup?>(null) }

            val themeMode = when (settings.theme) {
                "dark", "light", "system" -> settings.theme
                else -> "light"
            }
            val systemDark = isSystemInDarkTheme()
            val isDark = when (themeMode) {
                "dark" -> true
                "system" -> systemDark
                else -> false
            }
            val fontScale = (settings.fontScale ?: 1f).coerceIn(0.85f, 1.35f)

            val dailyGoal = (settings.dailyGoal ?: ProgressRepository.DEFAULT_DAILY_GOAL)
                .coerceIn(ProgressRepository.MIN_DAILY_GOAL, ProgressRepository.MAX_DAILY_GOAL)
            val reminderEnabled = settings.reminderEnabled == true
            val reminderTime = settings.reminderTime ?: ProgressRepository.DEFAULT_REMINDER_TIME
            val dailyHabit = remember(dailyActivity, dailyGoal) {
                ProgressRepository.computeDailyHabitStats(dailyActivity, dailyGoal)
            }

            fun updateThemeMode(mode: String) {
                val clean = when (mode) {
                    "dark", "light", "system" -> mode
                    else -> "light"
                }
                val updatedSettings = settings.copy(theme = clean)
                settings = updatedSettings
                progressRepository.saveSettings(updatedSettings)
            }

            fun toggleTheme() {
                updateThemeMode(if (isDark) "light" else "dark")
            }

            fun updateFontScale(scale: Float) {
                val clamped = scale.coerceIn(0.85f, 1.35f)
                val updatedSettings = settings.copy(fontScale = clamped)
                settings = updatedSettings
                progressRepository.saveSettings(updatedSettings)
            }

            fun saveWordNote(word: Word, rawNote: String) {
                val key = ProgressRepository.wordKey(word.lesson, word.number)
                val cleaned = rawNote.trim()
                val updated = if (cleaned.isEmpty()) notes - key else notes + (key to cleaned)
                notes = updated
                progressRepository.saveNotes(updated)
            }

            fun updateDailyGoal(newGoal: Int) {
                val clamped = newGoal.coerceIn(ProgressRepository.MIN_DAILY_GOAL, ProgressRepository.MAX_DAILY_GOAL)
                val updatedSettings = settings.copy(dailyGoal = clamped)
                settings = updatedSettings
                progressRepository.saveSettings(updatedSettings)
            }

            fun updateReminder(enabled: Boolean, time: String) {
                val updatedSettings = settings.copy(reminderEnabled = enabled, reminderTime = time)
                settings = updatedSettings
                progressRepository.saveSettings(updatedSettings)
                if (enabled) {
                    DailyReminderScheduler.schedule(applicationContext, time)
                } else {
                    DailyReminderScheduler.cancel(applicationContext)
                }
            }

            val pronunciation = rememberPronunciationHelper()
            val navController = rememberNavController()
            val navBackStackEntry by navController.currentBackStackEntryAsState()
            val currentRoute = navBackStackEntry?.destination?.route
            val searchResults = remember(searchQuery) { repository.search(searchQuery) }

            fun recordStudiedWord(word: Word) {
                val key = ProgressRepository.wordKey(word.lesson, word.number)
                val updated = ProgressRepository.recordWordStudiedToday(dailyActivity, key)
                if (updated !== dailyActivity) {
                    dailyActivity = updated
                    progressRepository.saveDailyActivity(updated)
                }
            }

            fun markWordViewed(word: Word) {
                val key = ProgressRepository.wordKey(word.lesson, word.number)
                if (!viewedWords.contains(key)) {
                    val updated = viewedWords + key
                    viewedWords = updated
                    progressRepository.saveViewedWords(updated)
                }
                recordStudiedWord(word)
            }

            fun toggleFavorite(word: Word) {
                val key = ProgressRepository.wordKey(word.lesson, word.number)
                val updated = if (favorites.contains(key)) favorites - key else favorites + key
                favorites = updated
                progressRepository.saveFavorites(updated)
            }

            fun handleAnswerResult(word: Word, result: String): Pair<Boolean, Int> {
                val key = ProgressRepository.wordKey(word.lesson, word.number)
                recordStudiedWord(word)
                if (result == "wrong" || result == "idk") {
                    val updatedBox = ProgressRepository.addOrResetReviewBoxWord(reviewBox, key)
                    reviewBox = updatedBox
                    progressRepository.saveReviewBox(updatedBox)
                    progressRepository.setStatus(word.lesson, word.number, WordStatus.REVIEW)
                    progress = progress + (key to WordStatus.REVIEW)
                    return Pair(false, 0)
                }

                if (reviewBox.containsKey(key)) {
                    val (updatedBox, graduated) = ProgressRepository.recordReviewBoxCorrect(reviewBox, key)
                    reviewBox = updatedBox
                    progressRepository.saveReviewBox(updatedBox)
                    if (graduated) {
                        progressRepository.setStatus(word.lesson, word.number, WordStatus.KNOWN)
                        progress = progress + (key to WordStatus.KNOWN)
                        return Pair(true, 3)
                    }
                    return Pair(false, updatedBox[key]?.streakDays?.size ?: 0)
                }

                progressRepository.setStatus(word.lesson, word.number, WordStatus.KNOWN)
                progress = progress + (key to WordStatus.KNOWN)
                return Pair(false, 0)
            }

            fun openReviewSnapshot(route: String) {
                val flagged = repository.allWords
                    .filter { reviewBox.containsKey(ProgressRepository.wordKey(it.lesson, it.number)) }
                    .sortedWith(compareBy({ it.lesson }, { it.number }))
                if (flagged.isNotEmpty()) {
                    reviewDeckSnapshot = LessonGroup(lesson = 0, words = flagged)
                    navController.navigate(route)
                }
            }

            val showBottomBar = currentRoute in setOf("lessons", "favorites", "review", "progress")

            Vocabulary504Theme(darkTheme = isDark, appFontScale = fontScale) {
                AbstractGradientBackground(isDark = isDark) {
                    Box(modifier = Modifier.fillMaxSize()) {
                        NavHost(
                            navController = navController,
                            startDestination = "lessons"
                        ) {
                            composable("lessons") {
                                LessonsScreen(
                                    lessons = repository.lessons,
                                    allWords = repository.allWords,
                                    progress = progress,
                                    reviewBox = reviewBox,
                                    favorites = favorites,
                                    quizScores = quizScores,
                                    searchQuery = searchQuery,
                                    onSearchQueryChange = { searchQuery = it },
                                    searchResults = searchResults,
                                    isDark = isDark,
                                    onToggleTheme = ::toggleTheme,
                                    onSelectLesson = { lesson -> navController.navigate("lesson/$lesson") },
                                    onSelectWord = { word ->
                                        markWordViewed(word)
                                        navController.navigate("detail/${word.lesson}/${word.number}")
                                    },
                                    onToggleFavorite = ::toggleFavorite,
                                    onOpenReview = { navController.navigate("review") },
                                    onStartReviewQuiz = { openReviewSnapshot("review_quiz") },
                                    onStartReviewFlashcards = { openReviewSnapshot("review_flashcards") },
                                    onSpeak = { text -> pronunciation.speak(text) },
                                    onSpeakSlow = { text -> pronunciation.speakSlow(text) },
                                    dailyHabit = dailyHabit,
                                    onOpenProgress = {
                                        navController.navigate("progress") {
                                            popUpTo("lessons") { saveState = true }
                                            launchSingleTop = true
                                            restoreState = true
                                        }
                                    }
                                )
                            }

                            composable("favorites") {
                                FavoritesScreen(
                                    allWords = repository.allWords,
                                    favorites = favorites,
                                    progress = progress,
                                    reviewBox = reviewBox,
                                    isDark = isDark,
                                    onToggleTheme = ::toggleTheme,
                                    onSpeak = { text -> pronunciation.speak(text) },
                                    onSpeakSlow = { text -> pronunciation.speakSlow(text) },
                                    onToggleFavorite = ::toggleFavorite,
                                    onSelectWord = { word ->
                                        markWordViewed(word)
                                        navController.navigate("detail/${word.lesson}/${word.number}")
                                    },
                                    onGoLessons = {
                                        navController.navigate("lessons") {
                                            popUpTo("lessons") { inclusive = true }
                                        }
                                    }
                                )
                            }

                            composable("progress") {
                                ProgressScreen(
                                    allWords = repository.allWords,
                                    lessons = repository.lessons,
                                    viewedWords = viewedWords,
                                    quizScores = quizScores,
                                    reviewBox = reviewBox,
                                    dailyHabit = dailyHabit,
                                    reminderEnabled = reminderEnabled,
                                    reminderTime = reminderTime,
                                    themeMode = themeMode,
                                    fontScale = fontScale,
                                    isDark = isDark,
                                    onToggleTheme = ::toggleTheme,
                                    onUpdateThemeMode = ::updateThemeMode,
                                    onUpdateFontScale = ::updateFontScale,
                                    onUpdateDailyGoal = ::updateDailyGoal,
                                    onUpdateReminder = ::updateReminder,
                                    onOpenAbout = { navController.navigate("about") },
                                    onOpenReview = { navController.navigate("review") },
                                    onExportBackupJson = {
                                        progressRepository.exportBackupJson(
                                            progress = progress,
                                            favorites = favorites,
                                            viewedWords = viewedWords,
                                            quizScores = quizScores,
                                            reviewBox = reviewBox,
                                            notes = notes,
                                            dailyActivity = dailyActivity,
                                            settings = settings.copy(
                                                theme = themeMode,
                                                fontScale = fontScale,
                                                dailyGoal = dailyGoal,
                                                reminderEnabled = reminderEnabled,
                                                reminderTime = reminderTime
                                            )
                                        )
                                    },
                                    onParseBackupJson = { raw ->
                                        progressRepository.parseAndValidateBackup(raw)
                                    },
                                    onRestoreBackup = { backup ->
                                        progressRepository.restoreBackup(backup)
                                        progress = progressRepository.loadAll()
                                        favorites = progressRepository.loadFavorites()
                                        viewedWords = progressRepository.loadViewedWords()
                                        quizScores = progressRepository.loadQuizScores()
                                        reviewBox = progressRepository.loadReviewBox(progress)
                                        notes = progressRepository.loadNotes()
                                        dailyActivity = progressRepository.loadDailyActivity()
                                        settings = progressRepository.loadSettings()
                                        if (settings.reminderEnabled == true) {
                                            DailyReminderScheduler.schedule(applicationContext, settings.reminderTime)
                                        } else {
                                            DailyReminderScheduler.cancel(applicationContext)
                                        }
                                    }
                                )
                            }

                            composable("about") {
                                AboutScreen(onBack = { navController.popBackStack() })
                            }

                            composable(
                                route = "lesson/{lessonNumber}",
                                arguments = listOf(navArgument("lessonNumber") { type = NavType.IntType })
                            ) { backStackEntry ->
                                val lessonNumber = backStackEntry.arguments?.getInt("lessonNumber") ?: 1
                                val group = repository.getLesson(lessonNumber)
                                if (group != null) {
                                    LessonWordsScreen(
                                        group = group,
                                        totalLessons = repository.lessons.size,
                                        progress = progress,
                                        reviewBox = reviewBox,
                                        favorites = favorites,
                                        lastQuizScore = quizScores[lessonNumber],
                                        isDark = isDark,
                                        onToggleTheme = ::toggleTheme,
                                        onBack = { navController.popBackStack() },
                                        onOpenFlashcards = { navController.navigate("flashcards/$lessonNumber") },
                                        onOpenQuiz = { navController.navigate("quiz/$lessonNumber") },
                                        onToggleFavorite = ::toggleFavorite,
                                        onSpeak = { text -> pronunciation.speak(text) },
                                    onSpeakSlow = { text -> pronunciation.speakSlow(text) },
                                        onSelectWord = { word ->
                                            markWordViewed(word)
                                            navController.navigate("detail/${word.lesson}/${word.number}")
                                        },
                                        onSelectLesson = { target ->
                                            navController.navigate("lesson/$target") {
                                                popUpTo("lessons")
                                            }
                                        }
                                    )
                                }
                            }

                            composable(
                                route = "flashcards/{lessonNumber}",
                                arguments = listOf(navArgument("lessonNumber") { type = NavType.IntType })
                            ) { backStackEntry ->
                                val lessonNumber = backStackEntry.arguments?.getInt("lessonNumber") ?: 1
                                val group = repository.getLesson(lessonNumber)
                                if (group != null) {
                                    FlashcardsScreen(
                                        group = group,
                                        progress = progress,
                                        reviewBox = reviewBox,
                                        notes = notes,
                                        isDark = isDark,
                                        onToggleTheme = ::toggleTheme,
                                        onMarkWord = { word, status ->
                                            handleAnswerResult(word, if (status == WordStatus.KNOWN) "correct" else "wrong")
                                        },
                                        onWordViewed = ::markWordViewed,
                                        onResetLessonProgress = { targetLesson ->
                                            progressRepository.resetLesson(targetLesson)
                                            val prefix = "$targetLesson-"
                                            progress = progress.filterKeys { !it.startsWith(prefix) }
                                        },
                                        onSpeak = { text -> pronunciation.speak(text) },
                                    onSpeakSlow = { text -> pronunciation.speakSlow(text) },
                                        onBack = { navController.popBackStack() }
                                    )
                                }
                            }

                            composable("review") {
                                ReviewScreen(
                                    allWords = repository.allWords,
                                    reviewBox = reviewBox,
                                    favorites = favorites,
                                    isDark = isDark,
                                    onToggleTheme = ::toggleTheme,
                                    onSpeak = { text -> pronunciation.speak(text) },
                                    onSpeakSlow = { text -> pronunciation.speakSlow(text) },
                                    onToggleFavorite = ::toggleFavorite,
                                    onMarkCorrectToday = { word -> handleAnswerResult(word, "correct") },
                                    onRemoveFromBox = { word ->
                                        val key = ProgressRepository.wordKey(word.lesson, word.number)
                                        val updated = reviewBox - key
                                        reviewBox = updated
                                        progressRepository.saveReviewBox(updated)
                                        if (progress[key] == WordStatus.REVIEW) {
                                            progressRepository.clearStatus(word.lesson, word.number)
                                            progress = progress - key
                                        }
                                    },
                                    onStartReviewQuiz = { openReviewSnapshot("review_quiz") },
                                    onStartReviewFlashcards = { openReviewSnapshot("review_flashcards") },
                                    onSelectWord = { word ->
                                        markWordViewed(word)
                                        navController.navigate("detail/${word.lesson}/${word.number}")
                                    },
                                    onBack = {
                                        navController.navigate("lessons") {
                                            popUpTo("lessons") { inclusive = true }
                                        }
                                    }
                                )
                            }

                            composable("review_flashcards") {
                                val snapshot = reviewDeckSnapshot
                                if (snapshot != null) {
                                    FlashcardsScreen(
                                        group = snapshot,
                                        progress = progress,
                                        reviewBox = reviewBox,
                                        notes = notes,
                                        isDark = isDark,
                                        onToggleTheme = ::toggleTheme,
                                        onMarkWord = { word, status ->
                                            handleAnswerResult(word, if (status == WordStatus.KNOWN) "correct" else "wrong")
                                        },
                                        onWordViewed = ::markWordViewed,
                                        onResetLessonProgress = {},
                                        onSpeak = { text -> pronunciation.speak(text) },
                                    onSpeakSlow = { text -> pronunciation.speakSlow(text) },
                                        onBack = { navController.popBackStack() },
                                        isReviewDeck = true,
                                        backLabel = "بازگشت به جعبه مرور"
                                    )
                                }
                            }

                            composable("review_quiz") {
                                val snapshot = reviewDeckSnapshot
                                if (snapshot != null) {
                                    QuizScreen(
                                        group = snapshot,
                                        allWords = repository.allWords,
                                        isReviewQuiz = true,
                                        isDark = isDark,
                                        onToggleTheme = ::toggleTheme,
                                        onSpeak = { text -> pronunciation.speak(text) },
                                    onSpeakSlow = { text -> pronunciation.speakSlow(text) },
                                        onAnswerResult = ::handleAnswerResult,
                                        onSelectWord = { word ->
                                            markWordViewed(word)
                                            navController.navigate("detail/${word.lesson}/${word.number}")
                                        },
                                        onBack = { navController.popBackStack() }
                                    )
                                }
                            }

                            composable(
                                route = "quiz/{lessonNumber}",
                                arguments = listOf(navArgument("lessonNumber") { type = NavType.IntType })
                            ) { backStackEntry ->
                                val lessonNumber = backStackEntry.arguments?.getInt("lessonNumber") ?: 1
                                val group = repository.getLesson(lessonNumber)
                                if (group != null) {
                                    QuizScreen(
                                        group = group,
                                        allWords = repository.allWords,
                                        isDark = isDark,
                                        onToggleTheme = ::toggleTheme,
                                        onSpeak = { text -> pronunciation.speak(text) },
                                    onSpeakSlow = { text -> pronunciation.speakSlow(text) },
                                        onAnswerResult = ::handleAnswerResult,
                                        onCompleteLessonQuiz = { lesson, correct, total ->
                                            val percent = if (total > 0) (correct * 100) / total else 0
                                            val updatedScores = quizScores + (lesson to LessonQuizScore(correct, total, percent))
                                            quizScores = updatedScores
                                            progressRepository.saveQuizScores(updatedScores)
                                        },
                                        onSelectWord = { word ->
                                            markWordViewed(word)
                                            navController.navigate("detail/${word.lesson}/${word.number}")
                                        },
                                        onBack = { navController.popBackStack() }
                                    )
                                }
                            }

                            composable(
                                route = "detail/{lessonNumber}/{wordNumber}",
                                arguments = listOf(
                                    navArgument("lessonNumber") { type = NavType.IntType },
                                    navArgument("wordNumber") { type = NavType.IntType }
                                )
                            ) { backStackEntry ->
                                val lessonNumber = backStackEntry.arguments?.getInt("lessonNumber") ?: 1
                                val wordNumber = backStackEntry.arguments?.getInt("wordNumber") ?: 1
                                val group = repository.getLesson(lessonNumber)
                                val index = group?.words?.indexOfFirst { it.number == wordNumber } ?: -1

                                if (group != null && index >= 0) {
                                    val word = group.words[index]
                                    LaunchedEffect(word.lesson, word.number) {
                                        markWordViewed(word)
                                    }
                                    val key = ProgressRepository.wordKey(word.lesson, word.number)
                                    val prevWord = if (index > 0) group.words[index - 1] else null
                                    val nextWord = if (index < group.words.lastIndex) group.words[index + 1] else null

                                    WordDetailScreen(
                                        word = word,
                                        totalInLesson = group.words.size,
                                        prevWord = prevWord,
                                        nextWord = nextWord,
                                        isFavorite = favorites.contains(key),
                                        reviewBoxItem = reviewBox[key],
                                        personalNote = notes[key].orEmpty(),
                                        isDark = isDark,
                                        onToggleTheme = ::toggleTheme,
                                        onToggleFavorite = { toggleFavorite(word) },
                                        onSaveNote = { newNote -> saveWordNote(word, newNote) },
                                        onSpeak = { text -> pronunciation.speak(text) },
                                    onSpeakSlow = { text -> pronunciation.speakSlow(text) },
                                        onBack = { navController.popBackStack() },
                                        onSelectWord = { target ->
                                            markWordViewed(target)
                                            navController.navigate("detail/${target.lesson}/${target.number}") {
                                                popUpTo("detail/$lessonNumber/$wordNumber") { inclusive = true }
                                            }
                                        }
                                    )
                                }
                            }
                        }

                        if (showBottomBar) {
                            FloatingBottomBar(
                                currentRoute = currentRoute,
                                reviewCount = reviewBox.size,
                                onSelect = { tab ->
                                    if (currentRoute != tab.route) {
                                        navController.navigate(tab.route) {
                                            popUpTo("lessons") { saveState = true }
                                            launchSingleTop = true
                                            restoreState = true
                                        }
                                    }
                                },
                                modifier = Modifier.align(Alignment.BottomCenter)
                            )
                        }
                    }
                }
            }
        }
    }
}

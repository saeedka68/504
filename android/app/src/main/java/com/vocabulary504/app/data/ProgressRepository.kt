package com.vocabulary504.app.data

import android.content.Context
import kotlinx.serialization.Serializable
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.jsonObject
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale
import java.util.TimeZone

enum class WordStatus(val raw: String) {
    KNOWN("known"),
    REVIEW("review");

    companion object {
        fun fromRaw(raw: String?): WordStatus? = entries.firstOrNull { it.raw == raw }
    }
}

data class ProgressStats(
    val known: Int,
    val review: Int,
    val total: Int
)

@Serializable
data class LessonQuizScore(
    val correct: Int,
    val total: Int,
    val percent: Int,
    val updatedAt: String = ""
)

@Serializable
data class ReviewBoxItem(
    val streakDays: List<String> = emptyList(),
    val wrongCount: Int = 0,
    val lastResult: String? = null,
    val addedAt: String = ""
)

@Serializable
data class AppSettings(
    val theme: String = "light",
    val fontScale: Float? = null,
    val dailyGoal: Int? = null,
    val reminderEnabled: Boolean? = null,
    val reminderTime: String? = null,
    val speechRate: Float? = null
)

data class DailyHabitStats(
    val todayCount: Int,
    val dailyGoal: Int,
    val goalReachedToday: Boolean,
    val progressPercent: Int,
    val currentStreak: Int,
    val longestStreak: Int
)

@Serializable
data class AppBackup(
    val schemaVersion: Int = 1,
    val app: String = ProgressRepository.BACKUP_APP_ID,
    val exportedAt: String = "",
    val progress: Map<String, String> = emptyMap(),
    val favorites: List<String> = emptyList(),
    val viewedWords: List<String> = emptyList(),
    val quizScores: Map<Int, LessonQuizScore> = emptyMap(),
    val reviewBox: Map<String, ReviewBoxItem> = emptyMap(),
    val notes: Map<String, String> = emptyMap(),
    val dailyActivity: Map<String, List<String>> = emptyMap(),
    val settings: AppSettings = AppSettings()
)

class ProgressRepository(context: Context) {
    private val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
    private val metaPrefs = context.getSharedPreferences(META_PREFS_NAME, Context.MODE_PRIVATE)
    private val json = Json {
        ignoreUnknownKeys = true
        prettyPrint = true
        encodeDefaults = true
    }

    fun loadAll(): Map<String, WordStatus> = buildMap {
        for ((key, value) in prefs.all) {
            val status = WordStatus.fromRaw(value as? String)
            if (status != null) {
                put(key, status)
            }
        }
    }

    fun setStatus(lesson: Int, number: Int, status: WordStatus) {
        prefs.edit().putString(wordKey(lesson, number), status.raw).apply()
    }

    fun clearStatus(lesson: Int, number: Int) {
        prefs.edit().remove(wordKey(lesson, number)).apply()
    }

    fun resetLesson(lesson: Int) {
        val prefix = "$lesson-"
        val editor = prefs.edit()
        for (key in prefs.all.keys) {
            if (key.startsWith(prefix)) {
                editor.remove(key)
            }
        }
        editor.apply()
    }

    fun loadFavorites(): Set<String> {
        return metaPrefs.getStringSet(KEY_FAVORITES, emptySet())?.toSet() ?: emptySet()
    }

    fun saveFavorites(favorites: Set<String>) {
        metaPrefs.edit().putStringSet(KEY_FAVORITES, favorites).apply()
    }

    fun loadViewedWords(): Set<String> {
        return metaPrefs.getStringSet(KEY_VIEWED_WORDS, emptySet())?.toSet() ?: emptySet()
    }

    fun saveViewedWords(viewed: Set<String>) {
        metaPrefs.edit().putStringSet(KEY_VIEWED_WORDS, viewed).apply()
    }

    fun loadQuizScores(): Map<Int, LessonQuizScore> {
        val raw = metaPrefs.getString(KEY_QUIZ_SCORES, null) ?: return emptyMap()
        return runCatching {
            json.decodeFromString<Map<Int, LessonQuizScore>>(raw)
        }.getOrDefault(emptyMap())
    }

    fun saveQuizScores(scores: Map<Int, LessonQuizScore>) {
        runCatching {
            metaPrefs.edit().putString(KEY_QUIZ_SCORES, json.encodeToString(scores)).apply()
        }
    }

    fun loadReviewBox(legacyProgress: Map<String, WordStatus> = emptyMap()): Map<String, ReviewBoxItem> {
        val raw = metaPrefs.getString(KEY_REVIEW_BOX, null)
        if (raw != null) {
            return runCatching {
                json.decodeFromString<Map<String, ReviewBoxItem>>(raw)
            }.getOrDefault(emptyMap())
        }
        // Seed any legacy flagged 'review' entries seamlessly
        return legacyProgress
            .filterValues { it == WordStatus.REVIEW }
            .keys
            .associateWith { ReviewBoxItem(streakDays = emptyList(), wrongCount = 1) }
    }

    fun saveReviewBox(box: Map<String, ReviewBoxItem>) {
        runCatching {
            metaPrefs.edit().putString(KEY_REVIEW_BOX, json.encodeToString(box)).apply()
        }
    }

    fun loadNotes(): Map<String, String> {
        val raw = metaPrefs.getString(KEY_NOTES, null) ?: return emptyMap()
        return runCatching {
            json.decodeFromString<Map<String, String>>(raw)
        }.getOrDefault(emptyMap())
    }

    fun saveNotes(notes: Map<String, String>) {
        runCatching {
            metaPrefs.edit().putString(KEY_NOTES, json.encodeToString(notes)).apply()
        }
    }

    fun loadDailyActivity(): Map<String, List<String>> {
        val raw = metaPrefs.getString(KEY_DAILY_ACTIVITY, null) ?: return emptyMap()
        return runCatching {
            json.decodeFromString<Map<String, List<String>>>(raw)
        }.getOrDefault(emptyMap())
    }

    fun saveDailyActivity(activity: Map<String, List<String>>) {
        runCatching {
            metaPrefs.edit().putString(KEY_DAILY_ACTIVITY, json.encodeToString(activity)).apply()
        }
    }

    fun loadSettings(): AppSettings {
        val raw = metaPrefs.getString(KEY_SETTINGS, null) ?: return AppSettings()
        return runCatching {
            json.decodeFromString<AppSettings>(raw)
        }.getOrDefault(AppSettings())
    }

    fun saveSettings(settings: AppSettings) {
        runCatching {
            metaPrefs.edit().putString(KEY_SETTINGS, json.encodeToString(settings)).apply()
        }
    }

    fun loadIsDark(): Boolean {
        return loadSettings().theme == "dark"
    }

    fun saveIsDark(isDark: Boolean) {
        val current = loadSettings()
        saveSettings(current.copy(theme = if (isDark) "dark" else "light"))
    }

    fun exportBackupJson(
        progress: Map<String, WordStatus>,
        favorites: Set<String>,
        viewedWords: Set<String>,
        quizScores: Map<Int, LessonQuizScore>,
        reviewBox: Map<String, ReviewBoxItem>,
        notes: Map<String, String>,
        dailyActivity: Map<String, List<String>>,
        settings: AppSettings
    ): String {
        val isoFormat = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US).apply {
            timeZone = TimeZone.getTimeZone("UTC")
        }
        val backup = AppBackup(
            schemaVersion = 1,
            app = BACKUP_APP_ID,
            exportedAt = isoFormat.format(Date()),
            progress = progress.mapValues { it.value.raw },
            favorites = favorites.toList(),
            viewedWords = viewedWords.toList(),
            quizScores = quizScores,
            reviewBox = reviewBox,
            notes = notes,
            dailyActivity = dailyActivity,
            settings = settings
        )
        return json.encodeToString(backup)
    }

    fun parseAndValidateBackup(rawJson: String): Result<AppBackup> {
        if (rawJson.isBlank()) {
            return Result.failure(IllegalArgumentException("فایل انتخاب‌شده خالی است."))
        }
        if (rawJson.toByteArray(Charsets.UTF_8).size > MAX_BACKUP_BYTES) {
            return Result.failure(IllegalArgumentException("حجم فایل پشتیبان بیش از حد مجاز (۵ مگابایت) است."))
        }

        val rootObject: JsonObject = try {
            json.parseToJsonElement(rawJson).jsonObject
        } catch (_: Exception) {
            return Result.failure(IllegalArgumentException("ساختار فایل JSON معتبر نیست."))
        }

        val knownKeys = setOf("progress", "favorites", "viewedWords", "quizScores", "reviewBox", "notes", "dailyActivity", "settings")
        if (rootObject.keys.none { it in knownKeys }) {
            return Result.failure(
                IllegalArgumentException("هیچ داده معتبری (پیشرفت، علاقه‌مندی‌ها، یادداشت‌ها یا تنظیمات) در فایل یافت نشد.")
            )
        }

        val decoded = try {
            json.decodeFromString<AppBackup>(rawJson)
        } catch (_: Exception) {
            return Result.failure(IllegalArgumentException("قالب فایل پشتیبان با نسخه برنامه سازگار نیست."))
        }

        if (decoded.app.isNotBlank() && decoded.app != BACKUP_APP_ID) {
            return Result.failure(IllegalArgumentException("این فایل متعلق به برنامه لغات ۵۰۴ نیست."))
        }

        val cleanProgress = decoded.progress.filter { (key, value) ->
            key.isNotBlank() && (value == WordStatus.KNOWN.raw || value == WordStatus.REVIEW.raw)
        }
        val cleanFavorites = decoded.favorites.filter { it.isNotBlank() }.distinct()
        val cleanViewed = decoded.viewedWords.filter { it.isNotBlank() }.distinct()
        val cleanScores = decoded.quizScores
            .filterKeys { it > 0 }
            .mapValues { (_, score) -> score.copy(percent = score.percent.coerceIn(0, 100)) }
        val cleanReviewBox = decoded.reviewBox
            .filterKeys { it.isNotBlank() }
            .mapValues { (_, item) ->
                item.copy(
                    streakDays = item.streakDays.filter { it.isNotBlank() }.distinct(),
                    wrongCount = item.wrongCount.coerceAtLeast(0)
                )
            }
        val cleanNotes = decoded.notes.filterKeys { it.isNotBlank() }
        val dateRegex = Regex("^\\d{4}-\\d{2}-\\d{2}$")
        val cleanDailyActivity = decoded.dailyActivity
            .filterKeys { dateRegex.matches(it) }
            .mapValues { (_, list) -> list.filter { it.isNotBlank() }.distinct() }
        val cleanTheme = when (decoded.settings.theme) {
            "dark", "light", "system" -> decoded.settings.theme
            else -> "light"
        }

        return Result.success(
            decoded.copy(
                app = BACKUP_APP_ID,
                progress = cleanProgress,
                favorites = cleanFavorites,
                viewedWords = cleanViewed,
                quizScores = cleanScores,
                reviewBox = cleanReviewBox,
                notes = cleanNotes,
                dailyActivity = cleanDailyActivity,
                settings = decoded.settings.copy(theme = cleanTheme)
            )
        )
    }

    fun restoreBackup(backup: AppBackup) {
        prefs.edit().apply {
            clear()
            for ((key, rawStatus) in backup.progress) {
                val status = WordStatus.fromRaw(rawStatus)
                if (status != null) {
                    putString(key, status.raw)
                }
            }
            apply()
        }

        metaPrefs.edit().apply {
            putStringSet(KEY_FAVORITES, backup.favorites.toSet())
            putStringSet(KEY_VIEWED_WORDS, backup.viewedWords.toSet())
            putString(KEY_QUIZ_SCORES, json.encodeToString(backup.quizScores))
            putString(KEY_REVIEW_BOX, json.encodeToString(backup.reviewBox))
            putString(KEY_NOTES, json.encodeToString(backup.notes))
            putString(KEY_DAILY_ACTIVITY, json.encodeToString(backup.dailyActivity))
            putString(KEY_SETTINGS, json.encodeToString(backup.settings))
            apply()
        }
    }

    companion object {
        private const val PREFS_NAME = "vocabulary504_progress"
        private const val META_PREFS_NAME = "vocabulary504_meta"
        private const val KEY_FAVORITES = "favorites"
        private const val KEY_VIEWED_WORDS = "viewed_words"
        private const val KEY_QUIZ_SCORES = "quiz_scores"
        private const val KEY_REVIEW_BOX = "review_box"
        private const val KEY_NOTES = "notes"
        private const val KEY_DAILY_ACTIVITY = "daily_activity"
        private const val KEY_SETTINGS = "settings"
        const val BACKUP_APP_ID = "vocabulary504"
        const val MAX_BACKUP_BYTES = 5 * 1024 * 1024
        const val DEFAULT_DAILY_GOAL = 15
        const val MIN_DAILY_GOAL = 5
        const val MAX_DAILY_GOAL = 100
        const val DEFAULT_REMINDER_TIME = "20:00"

        fun wordKey(lesson: Int, number: Int): String = "$lesson-$number"

        fun todayDateKey(): String {
            return SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())
        }

        private fun shiftDateKey(dateKey: String, deltaDays: Int): String {
            val parts = dateKey.split("-").mapNotNull { it.toIntOrNull() }
            if (parts.size != 3) return dateKey
            val cal = Calendar.getInstance().apply {
                set(Calendar.YEAR, parts[0])
                set(Calendar.MONTH, parts[1] - 1)
                set(Calendar.DAY_OF_MONTH, parts[2])
                add(Calendar.DAY_OF_MONTH, deltaDays)
            }
            return SimpleDateFormat("yyyy-MM-dd", Locale.US).format(cal.time)
        }

        fun recordWordStudiedToday(
            activity: Map<String, List<String>>,
            wordKey: String,
            todayKey: String = todayDateKey()
        ): Map<String, List<String>> {
            val existing = activity[todayKey] ?: emptyList()
            if (existing.contains(wordKey)) return activity
            return activity + (todayKey to (existing + wordKey))
        }

        fun computeDailyHabitStats(
            activity: Map<String, List<String>>,
            rawDailyGoal: Int = DEFAULT_DAILY_GOAL,
            todayKey: String = todayDateKey()
        ): DailyHabitStats {
            val dailyGoal = rawDailyGoal.coerceIn(MIN_DAILY_GOAL, MAX_DAILY_GOAL)
            val todayCount = activity[todayKey]?.size ?: 0
            val goalReachedToday = todayCount >= dailyGoal
            val progressPercent = ((todayCount * 100) / dailyGoal).coerceIn(0, 100)

            val qualifyingDays = activity.filterValues { it.size >= dailyGoal }.keys
            var currentStreak = 0
            var cursor = if (qualifyingDays.contains(todayKey)) todayKey else shiftDateKey(todayKey, -1)
            while (qualifyingDays.contains(cursor)) {
                currentStreak++
                cursor = shiftDateKey(cursor, -1)
            }

            var longestStreak = 0
            var run = 0
            var prev: String? = null
            for (day in qualifyingDays.sorted()) {
                run = if (prev != null && shiftDateKey(prev, 1) == day) run + 1 else 1
                if (run > longestStreak) longestStreak = run
                prev = day
            }

            return DailyHabitStats(
                todayCount = todayCount,
                dailyGoal = dailyGoal,
                goalReachedToday = goalReachedToday,
                progressPercent = progressPercent,
                currentStreak = currentStreak,
                longestStreak = longestStreak
            )
        }

        fun addOrResetReviewBoxWord(
            box: Map<String, ReviewBoxItem>,
            key: String
        ): Map<String, ReviewBoxItem> {
            val existing = box[key]
            return box + (key to ReviewBoxItem(
                streakDays = emptyList(),
                wrongCount = (existing?.wrongCount ?: 0) + 1
            ))
        }

        /**
         * Returns Pair(updatedBox, graduated).
         * A word leaves the Review Box ONLY after 3 correct answers on 3 different calendar days.
         */
        fun recordReviewBoxCorrect(
            box: Map<String, ReviewBoxItem>,
            key: String,
            todayKey: String = todayDateKey()
        ): Pair<Map<String, ReviewBoxItem>, Boolean> {
            val existing = box[key] ?: return Pair(box, false)
            val days = if (existing.streakDays.contains(todayKey)) {
                existing.streakDays
            } else {
                existing.streakDays + todayKey
            }
            return if (days.size >= 3) {
                Pair(box - key, true)
            } else {
                Pair(box + (key to existing.copy(streakDays = days)), false)
            }
        }

        fun lessonStats(
            group: LessonGroup,
            progress: Map<String, WordStatus>,
            reviewBox: Map<String, ReviewBoxItem> = emptyMap()
        ): ProgressStats {
            var known = 0
            var review = 0
            for (word in group.words) {
                val key = wordKey(word.lesson, word.number)
                when {
                    reviewBox.containsKey(key) || progress[key] == WordStatus.REVIEW -> review++
                    progress[key] == WordStatus.KNOWN -> known++
                }
            }
            return ProgressStats(known = known, review = review, total = group.words.size)
        }
    }
}

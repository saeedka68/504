package com.vocabulary504.app.data

import android.content.Context
import kotlinx.serialization.json.Json

class WordsRepository(context: Context) {
    private val json = Json { ignoreUnknownKeys = true }

    val allWords: List<Word> by lazy {
        val raw = context.assets.open("words.json").bufferedReader(Charsets.UTF_8).use {
            it.readText()
        }
        json.decodeFromString<List<Word>>(raw)
    }

    val lessons: List<LessonGroup> by lazy {
        allWords
            .groupBy { it.lesson }
            .toSortedMap()
            .map { (lesson, words) ->
                LessonGroup(
                    lesson = lesson,
                    words = words.sortedBy { it.number }
                )
            }
    }

    fun getLesson(lessonNumber: Int): LessonGroup? =
        lessons.firstOrNull { it.lesson == lessonNumber }

    fun getWord(lessonNumber: Int, number: Int): Word? =
        getLesson(lessonNumber)?.words?.firstOrNull { it.number == number }

    fun search(rawQuery: String): List<Word> {
        val query = normalizeForSearch(rawQuery)
        if (query.isEmpty()) return emptyList()
        val compact = query.replace(" ", "")

        return allWords.mapNotNull { entry ->
            val wordNorm = normalizeForSearch(entry.word)
            val meaningNorm = normalizeForSearch(entry.meaningFa)
            val synonymsNorm = normalizeForSearch(entry.synonyms)
            val mnemonicNorm = normalizeForSearch(entry.mnemonicFa)
            val exEnNorm = normalizeForSearch(entry.exampleEn)
            val exFaNorm = normalizeForSearch(entry.exampleFa)

            val rank = when {
                wordNorm == query -> 0
                wordNorm.startsWith(query) -> 1
                wordNorm.contains(query) -> 2
                meaningNorm.contains(query) || meaningNorm.replace(" ", "").contains(compact) -> 3
                synonymsNorm.contains(query) -> 4
                mnemonicNorm.contains(query) || mnemonicNorm.replace(" ", "").contains(compact) -> 5
                exEnNorm.contains(query) || exFaNorm.contains(query) || exFaNorm.replace(" ", "").contains(compact) -> 6
                "lesson ${entry.lesson}" == query || entry.lesson.toString() == query -> 7
                else -> -1
            }

            if (rank >= 0) entry to rank else null
        }
            .sortedWith(compareBy({ it.second }, { it.first.lesson }, { it.first.number }))
            .map { it.first }
    }

    companion object {
        private val PERSIAN_REGEX = Regex("[\\u0600-\\u06FF\\uFB50-\\uFDFF\\uFE70-\\uFEFF]")
        private val DIACRITICS_REGEX = Regex("[\\u064B-\\u065F]")
        private val ZWNJ_REGEX = Regex("[\\u200C\\u200D\\u200E\\u200F]")
        private val WHITESPACE_REGEX = Regex("\\s+")

        fun containsPersian(text: String): Boolean = PERSIAN_REGEX.containsMatchIn(text)

        fun normalizeForSearch(text: String): String =
            text.lowercase()
                .replace(ZWNJ_REGEX, " ")
                .replace('ي', 'ی')
                .replace('ى', 'ی')
                .replace('ك', 'ک')
                .replace('ة', 'ه')
                .replace('أ', 'ا')
                .replace('إ', 'ا')
                .replace('آ', 'ا')
                .replace(DIACRITICS_REGEX, "")
                .replace(WHITESPACE_REGEX, " ")
                .trim()
    }
}

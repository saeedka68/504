package com.vocabulary504.app.util

import com.vocabulary504.app.data.LessonGroup
import com.vocabulary504.app.data.Word
import java.util.Locale
import kotlin.math.abs
import kotlin.math.min

enum class QuizMode(val labelFa: String) {
    EN_TO_FA("انگلیسی به فارسی"),
    FA_TO_EN("فارسی به انگلیسی"),
    FILL_BLANK("جای خالی"),
    SPELLING("املای لغت")
}

data class QuizOption(
    val text: String,
    val isCorrect: Boolean
)

data class QuizBlankParts(
    val before: String,
    val answer: String,
    val after: String
)

data class QuizQuestion(
    val word: Word,
    val options: List<QuizOption>,
    val blankParts: QuizBlankParts? = null
)

object QuizHelper {
    private val irregularForms = mapOf(
        "kneel" to listOf("knelt"),
        "shrink" to listOf("shrank", "shrunk"),
        "weave" to listOf("wove", "woven"),
        "sweep" to listOf("swept"),
        "weep" to listOf("wept"),
        "creep" to listOf("crept"),
        "flee" to listOf("fled"),
        "forbid" to listOf("forbade", "forbidden"),
        "slay" to listOf("slew", "slain"),
        "sting" to listOf("stung"),
        "swing" to listOf("swung"),
        "wring" to listOf("wrung")
    )

    private fun damerauDistance(a: String, b: String): Int {
        val al = a.length
        val bl = b.length
        if (abs(al - bl) > 2) return 99
        val dp = Array(al + 1) { IntArray(bl + 1) }
        for (i in 0..al) dp[i][0] = i
        for (j in 0..bl) dp[0][j] = j
        for (i in 1..al) {
            for (j in 1..bl) {
                val cost = if (a[i - 1] == b[j - 1]) 0 else 1
                var value = min(
                    min(dp[i - 1][j] + 1, dp[i][j - 1] + 1),
                    dp[i - 1][j - 1] + cost
                )
                if (i > 1 && j > 1 && a[i - 1] == b[j - 2] && a[i - 2] == b[j - 1]) {
                    value = min(value, dp[i - 2][j - 2] + 1)
                }
                dp[i][j] = value
            }
        }
        return dp[al][bl]
    }

    /**
     * Splits exampleEn around targetWord (including inflections and minor
     * source-data variations) without modifying words.json.
     */
    fun extractSentenceBlank(exampleEn: String, targetWord: String): QuizBlankParts? {
        val sentence = exampleEn.trim()
        val word = targetWord.trim()
        if (sentence.isEmpty() || word.isEmpty()) return null

        val lower = word.lowercase(Locale.US)
        val candidates = mutableListOf(word)
        irregularForms[lower]?.let { candidates.addAll(it) }
        if (word.length > 4 && (lower.endsWith("e") || lower.endsWith("y"))) {
            candidates.add(word.dropLast(1))
        }
        if (word.length > 5 && lower.endsWith("er")) {
            candidates.add(word.dropLast(2))
        }
        if (word.length > 4 && lower.endsWith("s")) {
            candidates.add(word.dropLast(1))
        }
        if (word.length > 3 && word.last().lowercaseChar() in "bcdfgklmnprstvz") {
            candidates.add(word + word.last())
        }

        // 1. Word-boundary stem match
        for (stem in candidates) {
            val regex = Regex("\\b(${Regex.escape(stem)}[a-zA-Z]*)\\b", RegexOption.IGNORE_CASE)
            val match = regex.find(sentence)
            if (match != null) {
                return QuizBlankParts(
                    before = sentence.substring(0, match.range.first),
                    answer = match.groupValues[1],
                    after = sentence.substring(match.range.last + 1)
                )
            }
        }

        // 2. Fallback for missing space before target word in source text
        val embeddedRegex = Regex("(${Regex.escape(word)}[a-zA-Z]*)", RegexOption.IGNORE_CASE)
        val embeddedMatch = embeddedRegex.find(sentence)
        if (embeddedMatch != null) {
            return QuizBlankParts(
                before = sentence.substring(0, embeddedMatch.range.first),
                answer = embeddedMatch.groupValues[1],
                after = sentence.substring(embeddedMatch.range.last + 1)
            )
        }

        // 3. Fuzzy token match for minor typos in source text
        if (lower.length >= 5) {
            val tokenRegex = Regex("[a-zA-Z]+")
            var bestMatch: MatchResult? = null
            var bestDist = Int.MAX_VALUE
            val maxAllowed = if (lower.length >= 7) 2 else 1
            for (match in tokenRegex.findAll(sentence)) {
                val dist = damerauDistance(lower, match.value.lowercase(Locale.US))
                if (dist <= maxAllowed && dist < bestDist) {
                    bestDist = dist
                    bestMatch = match
                }
            }
            if (bestMatch != null) {
                return QuizBlankParts(
                    before = sentence.substring(0, bestMatch.range.first),
                    answer = bestMatch.value,
                    after = sentence.substring(bestMatch.range.last + 1)
                )
            }
        }

        return null
    }

    fun normalizeSpelling(input: String): String {
        return input.trim().lowercase(Locale.US).replace(Regex("\\s+"), " ")
    }

    fun isSpellingMatch(input: String, targetWord: String): Boolean {
        val normalizedInput = normalizeSpelling(input)
        val normalizedTarget = normalizeSpelling(targetWord)
        return normalizedInput.isNotEmpty() && normalizedInput == normalizedTarget
    }

    fun buildSpellingHint(targetWord: String): String {
        val trimmed = targetWord.trim()
        if (trimmed.isEmpty()) return ""
        var revealed = false
        return trimmed.map { ch ->
            when {
                ch == ' ' || ch == '-' || ch == '\'' -> ch.toString()
                !revealed -> {
                    revealed = true
                    ch.toString()
                }
                else -> "_"
            }
        }.joinToString(" ")
    }

    fun buildQuizQuestions(
        group: LessonGroup,
        allWords: List<Word>,
        isReviewQuiz: Boolean,
        mode: QuizMode
    ): List<QuizQuestion> {
        return group.words.shuffled().map { entry ->
            val blankParts = if (mode == QuizMode.FILL_BLANK) {
                extractSentenceBlank(entry.exampleEn, entry.word)
            } else {
                null
            }

            if (mode == QuizMode.SPELLING) {
                return@map QuizQuestion(word = entry, options = emptyList(), blankParts = null)
            }

            val useEnglishChoices = mode == QuizMode.FA_TO_EN || mode == QuizMode.FILL_BLANK
            val extractor: (Word) -> String = { item ->
                (if (useEnglishChoices) item.word else item.meaningFa).trim()
            }

            val correct = extractor(entry)
            val seen = mutableSetOf(correct.lowercase(Locale.US))
            val distractors = mutableListOf<String>()

            // Distractors strictly from the same lesson with no duplicates first
            val sameLesson = if (isReviewQuiz) {
                allWords.filter { it.lesson == entry.lesson }
            } else {
                group.words
            }
            for (candidate in sameLesson.shuffled()) {
                val text = extractor(candidate)
                val norm = text.lowercase(Locale.US)
                if (!(candidate.lesson == entry.lesson && candidate.number == entry.number) &&
                    text.isNotEmpty() && seen.add(norm)
                ) {
                    distractors.add(text)
                }
                if (distractors.size == 3) break
            }

            if (distractors.size < 3) {
                for (candidate in allWords.shuffled()) {
                    val text = extractor(candidate)
                    val norm = text.lowercase(Locale.US)
                    if (text.isNotEmpty() && seen.add(norm)) {
                        distractors.add(text)
                    }
                    if (distractors.size == 3) break
                }
            }

            val options = (listOf(QuizOption(correct, true)) + distractors.map { QuizOption(it, false) })
                .shuffled()
            QuizQuestion(word = entry, options = options, blankParts = blankParts)
        }
    }
}

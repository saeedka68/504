package com.vocabulary504.app.data

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class Word(
    val lesson: Int,
    val number: Int,
    val word: String,
    val pos: String,
    val synonyms: String,
    @SerialName("meaning_fa") val meaningFa: String,
    @SerialName("mnemonic_fa") val mnemonicFa: String,
    @SerialName("example_en") val exampleEn: String,
    @SerialName("example_fa") val exampleFa: String
)

data class LessonGroup(
    val lesson: Int,
    val words: List<Word>
)

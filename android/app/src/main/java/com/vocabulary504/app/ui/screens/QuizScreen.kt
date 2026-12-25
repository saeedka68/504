package com.vocabulary504.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material.icons.automirrored.outlined.ArrowForward
import androidx.compose.material.icons.outlined.Check
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material.icons.outlined.DarkMode
import androidx.compose.material.icons.outlined.HelpOutline
import androidx.compose.material.icons.outlined.LightMode
import androidx.compose.material.icons.outlined.Visibility
import androidx.compose.material.icons.outlined.VisibilityOff
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import com.vocabulary504.app.data.LessonGroup
import com.vocabulary504.app.data.Word
import com.vocabulary504.app.ui.components.SpeechPairButtons
import com.vocabulary504.app.ui.theme.ProgressRing
import com.vocabulary504.app.ui.theme.toPersianDigits
import com.vocabulary504.app.util.QuizHelper
import com.vocabulary504.app.util.QuizMode

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun QuizScreen(
    group: LessonGroup,
    allWords: List<Word>,
    isReviewQuiz: Boolean = false,
    initialMode: QuizMode = QuizMode.EN_TO_FA,
    isDark: Boolean,
    onToggleTheme: () -> Unit,
    onSpeak: (String) -> Unit,
    onSpeakSlow: (String) -> Unit = {},
    onAnswerResult: (Word, String) -> Pair<Boolean, Int>,
    onCompleteLessonQuiz: (Int, Int, Int) -> Unit = { _, _, _ -> },
    onSelectWord: (Word) -> Unit,
    onBack: () -> Unit
) {
    var mode by remember(group.lesson, isReviewQuiz) { mutableStateOf(initialMode) }
    var attempt by remember(group.lesson, isReviewQuiz) { mutableIntStateOf(0) }
    val questions = remember(group.lesson, group.words, isReviewQuiz, mode, attempt) {
        QuizHelper.buildQuizQuestions(group, allWords, isReviewQuiz, mode)
    }
    var currentIndex by remember(group.lesson, isReviewQuiz, mode, attempt) { mutableIntStateOf(0) }
    var selectedOptionIndex by remember(group.lesson, isReviewQuiz, mode, attempt, currentIndex) { mutableStateOf<Int?>(null) }
    var spellingInput by remember(group.lesson, isReviewQuiz, mode, attempt, currentIndex) { mutableStateOf("") }
    var spellingResult by remember(group.lesson, isReviewQuiz, mode, attempt, currentIndex) { mutableStateOf<Boolean?>(null) }
    var showHint by remember(group.lesson, isReviewQuiz, mode, attempt, currentIndex) { mutableStateOf(false) }
    var answeredIdk by remember(group.lesson, isReviewQuiz, mode, attempt, currentIndex) { mutableStateOf(false) }
    var correctCount by remember(group.lesson, isReviewQuiz, mode, attempt) { mutableIntStateOf(0) }
    var graduatedCount by remember(group.lesson, isReviewQuiz, mode, attempt) { mutableIntStateOf(0) }
    var feedbackNote by remember(group.lesson, isReviewQuiz, mode, attempt, currentIndex) { mutableStateOf<String?>(null) }
    var missedWords by remember(group.lesson, isReviewQuiz, mode, attempt) { mutableStateOf(emptyList<Word>()) }
    var isFinished by remember(group.lesson, isReviewQuiz, mode, attempt) { mutableStateOf(false) }

    val currentQuestion = questions.getOrNull(currentIndex)
    val isAnswered = selectedOptionIndex != null || spellingResult != null || answeredIdk
    val isCurrentCorrect = (selectedOptionIndex != null &&
        currentQuestion?.options?.getOrNull(selectedOptionIndex!!)?.isCorrect == true) ||
        spellingResult == true
    val useEnglishChoices = mode == QuizMode.FA_TO_EN || mode == QuizMode.FILL_BLANK

    fun recordCorrect(word: Word) {
        correctCount++
        val (graduated, streak) = onAnswerResult(word, "correct")
        if (isReviewQuiz) {
            if (graduated) {
                graduatedCount++
                feedbackNote = "آفرین! ۳ روز مختلف درست زدید و از جعبه خارج شد."
            } else if (streak > 0) {
                feedbackNote = "ثبت شد: ${toPersianDigits(streak)} از ۳ روز مختلف"
            }
        }
    }

    fun submitSpelling(word: Word) {
        if (isAnswered || spellingInput.isBlank()) return
        val ok = QuizHelper.isSpellingMatch(spellingInput, word.word)
        spellingResult = ok
        if (ok) {
            recordCorrect(word)
        } else {
            missedWords = missedWords + word
            onAnswerResult(word, "wrong")
            feedbackNote = "املا نادرست بود؛ به جعبه مرور اضافه شد"
        }
    }

    fun advanceNext() {
        if (!isAnswered) return
        if (currentIndex < questions.lastIndex) {
            currentIndex++
            selectedOptionIndex = null
            spellingInput = ""
            spellingResult = null
            showHint = false
            answeredIdk = false
            feedbackNote = null
        } else {
            if (!isReviewQuiz) {
                onCompleteLessonQuiz(group.lesson, correctCount, questions.size)
            }
            isFinished = true
        }
    }

    Scaffold(
        containerColor = Color.Transparent,
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        text = if (isReviewQuiz) "آزمون جعبه مرور" else "آزمون درس ${toPersianDigits(group.lesson)}",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                        color = Color.White
                    )
                },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Surface(shape = CircleShape, color = Color.White.copy(alpha = 0.95f)) {
                            Icon(
                                Icons.AutoMirrored.Outlined.ArrowForward,
                                contentDescription = "بازگشت",
                                tint = Color(0xFF0F3D7A),
                                modifier = Modifier.padding(6.dp)
                            )
                        }
                    }
                },
                actions = {
                    IconButton(onClick = onToggleTheme) {
                        Icon(
                            imageVector = if (isDark) Icons.Outlined.LightMode else Icons.Outlined.DarkMode,
                            contentDescription = "تغییر پوسته",
                            tint = Color.White
                        )
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = Color.Transparent)
            )
        }
    ) { padding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 16.dp, vertical = 10.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            // 2x2 Mode Switcher
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(20.dp),
                color = Color.White.copy(alpha = 0.14f),
                border = BorderStroke(1.dp, Color.White.copy(alpha = 0.22f))
            ) {
                Column(
                    modifier = Modifier.padding(6.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    val modeRows = listOf(
                        listOf(QuizMode.EN_TO_FA, QuizMode.FA_TO_EN),
                        listOf(QuizMode.FILL_BLANK, QuizMode.SPELLING)
                    )
                    modeRows.forEach { rowModes ->
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            rowModes.forEach { itemMode ->
                                val active = mode == itemMode
                                Surface(
                                    modifier = Modifier
                                        .weight(1f)
                                        .clip(RoundedCornerShape(14.dp))
                                        .clickable {
                                            if (mode == itemMode && isFinished) {
                                                attempt++
                                            } else {
                                                mode = itemMode
                                            }
                                        },
                                    shape = RoundedCornerShape(14.dp),
                                    color = if (active) Color.White else Color.Transparent
                                ) {
                                    Text(
                                        text = itemMode.labelFa,
                                        style = MaterialTheme.typography.labelMedium,
                                        fontWeight = FontWeight.Bold,
                                        color = if (active) Color(0xFF0F3D7A) else Color.White.copy(alpha = 0.9f),
                                        textAlign = TextAlign.Center,
                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 9.dp)
                                    )
                                }
                            }
                        }
                    }
                }
            }

            if (isFinished || currentQuestion == null) {
                val percent = if (questions.isNotEmpty()) (correctCount * 100) / questions.size else 0
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(28.dp),
                    colors = CardDefaults.cardColors(
                        containerColor = MaterialTheme.colorScheme.surfaceContainerLow
                    )
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(24.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Text(
                            text = if (isReviewQuiz) {
                                "نتیجه آزمون جعبه مرور · ${mode.labelFa}"
                            } else {
                                "نتیجه آزمون درس ${toPersianDigits(group.lesson)} · ${mode.labelFa}"
                            },
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold,
                            textAlign = TextAlign.Center
                        )
                        ProgressRing(
                            percent = percent,
                            size = 110.dp,
                            strokeWidth = 8.dp,
                            trackColor = Color(0xFF94A3B8).copy(alpha = 0.25f),
                            progressColor = if (percent >= 80) Color(0xFF10B981) else if (percent >= 50) Color(0xFF14B8A6) else Color(0xFFF97316),
                            textColor = MaterialTheme.colorScheme.onSurface
                        )
                        Text(
                            text = "${toPersianDigits(correctCount)} از ${toPersianDigits(questions.size)} درست",
                            style = MaterialTheme.typography.headlineSmall,
                            fontWeight = FontWeight.ExtraBold
                        )
                        if (graduatedCount > 0) {
                            Text(
                                text = "${toPersianDigits(graduatedCount)} لغت پس از ۳ روز مختلف از جعبه مرور خارج شد",
                                style = MaterialTheme.typography.bodySmall,
                                color = Color(0xFF059669),
                                textAlign = TextAlign.Center
                            )
                        }
                        if (missedWords.isNotEmpty()) {
                            Text(
                                text = "لغات اشتباه و «نمی‌دانم» به‌طور خودکار در جعبه مرور ثبت شدند.",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                textAlign = TextAlign.Center
                            )
                        }
                        Button(
                            onClick = { attempt++ },
                            modifier = Modifier.fillMaxWidth(),
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF14B8A6))
                        ) {
                            Text("آزمون دوباره")
                        }
                        OutlinedButton(onClick = onBack, modifier = Modifier.fillMaxWidth()) {
                            Text(if (isReviewQuiz) "بازگشت به جعبه مرور" else "بازگشت به درس")
                        }
                    }
                }

                if (missedWords.isNotEmpty()) {
                    Card(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(24.dp),
                        colors = CardDefaults.cardColors(
                            containerColor = MaterialTheme.colorScheme.surfaceContainerLow
                        )
                    ) {
                        Column(modifier = Modifier.padding(16.dp)) {
                            Text(
                                text = "فهرست اشتباهات (${toPersianDigits(missedWords.size)})",
                                style = MaterialTheme.typography.titleSmall,
                                fontWeight = FontWeight.Bold
                            )
                            Spacer(modifier = Modifier.height(8.dp))
                            missedWords.forEachIndexed { idx, word ->
                                if (idx > 0) HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clickable { onSelectWord(word) }
                                        .padding(vertical = 10.dp),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(
                                        text = word.meaningFa,
                                        style = MaterialTheme.typography.bodyMedium,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                                        modifier = Modifier.weight(1f).padding(end = 10.dp)
                                    )
                                    CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
                                        Text(
                                            text = word.word,
                                            style = MaterialTheme.typography.bodyLarge,
                                            fontWeight = FontWeight.Bold
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            } else {
                // Counter label
                Text(
                    text = "سوال ${toPersianDigits(currentIndex + 1)} از ${toPersianDigits(questions.size)} · امتیاز: ${toPersianDigits(correctCount)}",
                    style = MaterialTheme.typography.labelLarge,
                    fontWeight = FontWeight.Bold,
                    color = Color.White.copy(alpha = 0.92f)
                )

                // Prompt Card
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(26.dp),
                    colors = CardDefaults.cardColors(
                        containerColor = MaterialTheme.colorScheme.surfaceContainerLow
                    ),
                    elevation = CardDefaults.cardElevation(defaultElevation = 4.dp)
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 16.dp, vertical = 22.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        when (mode) {
                            QuizMode.EN_TO_FA -> {
                                CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
                                    Text(
                                        text = currentQuestion.word.word,
                                        style = MaterialTheme.typography.headlineLarge,
                                        fontWeight = FontWeight.ExtraBold,
                                        color = MaterialTheme.colorScheme.onSurface,
                                        textAlign = TextAlign.Center
                                    )
                                    if (currentQuestion.word.pos.isNotBlank()) {
                                        Text(
                                            text = currentQuestion.word.pos,
                                            style = MaterialTheme.typography.bodySmall,
                                            fontStyle = FontStyle.Italic,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                }
                                Spacer(modifier = Modifier.height(4.dp))
                                SpeechPairButtons(
                                    onSpeakNormal = { onSpeak(currentQuestion.word.word) },
                                    onSpeakSlow = { onSpeakSlow(currentQuestion.word.word) },
                                    label = currentQuestion.word.word,
                                    compact = true
                                )
                            }

                            QuizMode.FA_TO_EN -> {
                                Text(
                                    text = "معادل انگلیسی این معنی کدام است؟",
                                    style = MaterialTheme.typography.labelMedium,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                                Text(
                                    text = currentQuestion.word.meaningFa,
                                    style = MaterialTheme.typography.titleLarge,
                                    fontWeight = FontWeight.ExtraBold,
                                    color = MaterialTheme.colorScheme.onSurface,
                                    textAlign = TextAlign.Center
                                )
                                if (currentQuestion.word.pos.isNotBlank()) {
                                    CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
                                        Text(
                                            text = currentQuestion.word.pos,
                                            style = MaterialTheme.typography.bodySmall,
                                            fontStyle = FontStyle.Italic,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                }
                            }

                            QuizMode.FILL_BLANK -> {
                                Text(
                                    text = "جای خالی را با لغت مناسب کامل کنید",
                                    style = MaterialTheme.typography.labelMedium,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                                val parts = currentQuestion.blankParts
                                if (parts != null) {
                                    CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
                                        val annotated = buildAnnotatedString {
                                            append(parts.before)
                                            if (isAnswered) {
                                                withStyle(
                                                    SpanStyle(
                                                        color = if (isCurrentCorrect) Color(0xFF059669) else Color(0xFFEA580C),
                                                        fontWeight = FontWeight.ExtraBold,
                                                        background = if (isCurrentCorrect) {
                                                            Color(0xFF10B981).copy(alpha = 0.16f)
                                                        } else {
                                                            Color(0xFFF97316).copy(alpha = 0.16f)
                                                        }
                                                    )
                                                ) {
                                                    append(" ${parts.answer} ")
                                                }
                                            } else {
                                                withStyle(
                                                    SpanStyle(
                                                        color = Color(0xFF0D9488),
                                                        fontWeight = FontWeight.ExtraBold
                                                    )
                                                ) {
                                                    append(" ______ ")
                                                }
                                            }
                                            append(parts.after)
                                        }
                                        Text(
                                            text = annotated,
                                            style = MaterialTheme.typography.titleMedium,
                                            fontWeight = FontWeight.SemiBold,
                                            color = MaterialTheme.colorScheme.onSurface,
                                            textAlign = TextAlign.Center
                                        )
                                    }
                                } else {
                                    Text(
                                        text = currentQuestion.word.meaningFa,
                                        style = MaterialTheme.typography.titleLarge,
                                        fontWeight = FontWeight.ExtraBold,
                                        textAlign = TextAlign.Center
                                    )
                                }

                                if (currentQuestion.word.exampleFa.isNotBlank()) {
                                    if (isAnswered || showHint) {
                                        Surface(
                                            shape = RoundedCornerShape(12.dp),
                                            color = MaterialTheme.colorScheme.surfaceContainer
                                        ) {
                                            Text(
                                                text = currentQuestion.word.exampleFa,
                                                style = MaterialTheme.typography.bodySmall,
                                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                                textAlign = TextAlign.Center,
                                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp)
                                            )
                                        }
                                    } else {
                                        Surface(
                                            modifier = Modifier
                                                .clip(RoundedCornerShape(50))
                                                .clickable { showHint = true },
                                            shape = RoundedCornerShape(50),
                                            color = MaterialTheme.colorScheme.surfaceContainer
                                        ) {
                                            Row(
                                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                                                verticalAlignment = Alignment.CenterVertically,
                                                horizontalArrangement = Arrangement.spacedBy(5.dp)
                                            ) {
                                                Icon(
                                                    Icons.Outlined.Visibility,
                                                    contentDescription = null,
                                                    tint = MaterialTheme.colorScheme.onSurfaceVariant,
                                                    modifier = Modifier.size(15.dp)
                                                )
                                                Text(
                                                    text = "نمایش ترجمه مثال",
                                                    style = MaterialTheme.typography.labelSmall,
                                                    fontWeight = FontWeight.Bold,
                                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                                )
                                            }
                                        }
                                    }
                                }
                            }

                            QuizMode.SPELLING -> {
                                Text(
                                    text = "املای انگلیسی لغت را بنویسید",
                                    style = MaterialTheme.typography.labelMedium,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                                Text(
                                    text = currentQuestion.word.meaningFa,
                                    style = MaterialTheme.typography.titleLarge,
                                    fontWeight = FontWeight.ExtraBold,
                                    color = MaterialTheme.colorScheme.onSurface,
                                    textAlign = TextAlign.Center
                                )
                                if (currentQuestion.word.pos.isNotBlank()) {
                                    CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
                                        Text(
                                            text = currentQuestion.word.pos,
                                            style = MaterialTheme.typography.bodySmall,
                                            fontStyle = FontStyle.Italic,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                }
                                SpeechPairButtons(
                                    onSpeakNormal = { onSpeak(currentQuestion.word.word) },
                                    onSpeakSlow = { onSpeakSlow(currentQuestion.word.word) },
                                    label = currentQuestion.word.word,
                                    compact = true
                                )
                                if (!isAnswered) {
                                    Surface(
                                        modifier = Modifier
                                            .clip(RoundedCornerShape(50))
                                            .clickable { showHint = !showHint },
                                        shape = RoundedCornerShape(50),
                                        color = MaterialTheme.colorScheme.surfaceContainer
                                    ) {
                                        Row(
                                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                                            verticalAlignment = Alignment.CenterVertically,
                                            horizontalArrangement = Arrangement.spacedBy(5.dp)
                                        ) {
                                            Icon(
                                                imageVector = if (showHint) Icons.Outlined.VisibilityOff else Icons.Outlined.Visibility,
                                                contentDescription = null,
                                                tint = MaterialTheme.colorScheme.onSurfaceVariant,
                                                modifier = Modifier.size(15.dp)
                                            )
                                            Text(
                                                text = if (showHint) "پنهان کردن راهنما" else "راهنما (حرف اول)",
                                                style = MaterialTheme.typography.labelSmall,
                                                fontWeight = FontWeight.Bold,
                                                color = MaterialTheme.colorScheme.onSurfaceVariant
                                            )
                                        }
                                    }
                                    if (showHint) {
                                        val letterCount = currentQuestion.word.word
                                            .replace(Regex("[\\s'-]"), "")
                                            .length
                                        Surface(
                                            shape = RoundedCornerShape(12.dp),
                                            color = MaterialTheme.colorScheme.surfaceContainer
                                        ) {
                                            Row(
                                                modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp),
                                                verticalAlignment = Alignment.CenterVertically,
                                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                                            ) {
                                                CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
                                                    Text(
                                                        text = QuizHelper.buildSpellingHint(currentQuestion.word.word),
                                                        fontFamily = FontFamily.Monospace,
                                                        fontWeight = FontWeight.Bold
                                                    )
                                                }
                                                Text(
                                                    text = "(${toPersianDigits(letterCount)} حرف)",
                                                    style = MaterialTheme.typography.labelSmall,
                                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                                )
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                // Horizontal progress bar beneath prompt card
                val progressVal = if (questions.isNotEmpty()) {
                    (currentIndex + if (isAnswered) 1 else 0).toFloat() / questions.size
                } else 0f
                LinearProgressIndicator(
                    progress = { progressVal },
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(8.dp)
                        .clip(RoundedCornerShape(8.dp)),
                    color = Color(0xFF22C55E),
                    trackColor = Color.White.copy(alpha = 0.28f)
                )

                if (mode == QuizMode.SPELLING) {
                    Card(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(24.dp),
                        colors = CardDefaults.cardColors(
                            containerColor = MaterialTheme.colorScheme.surfaceContainerLow
                        )
                    ) {
                        Column(
                            modifier = Modifier.padding(16.dp),
                            verticalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
                                OutlinedTextField(
                                    value = spellingInput,
                                    onValueChange = { spellingInput = it },
                                    enabled = !isAnswered,
                                    singleLine = true,
                                    placeholder = {
                                        Text(
                                            text = "Type the English word...",
                                            modifier = Modifier.fillMaxWidth(),
                                            textAlign = TextAlign.Center
                                        )
                                    },
                                    textStyle = MaterialTheme.typography.titleMedium.copy(
                                        fontWeight = FontWeight.Bold,
                                        textAlign = TextAlign.Center
                                    ),
                                    shape = RoundedCornerShape(16.dp),
                                    keyboardOptions = KeyboardOptions(
                                        capitalization = KeyboardCapitalization.None,
                                        autoCorrectEnabled = false,
                                        keyboardType = KeyboardType.Ascii,
                                        imeAction = ImeAction.Done
                                    ),
                                    keyboardActions = KeyboardActions(
                                        onDone = {
                                            if (isAnswered) advanceNext()
                                            else submitSpelling(currentQuestion.word)
                                        }
                                    ),
                                    colors = OutlinedTextFieldDefaults.colors(
                                        focusedBorderColor = Color(0xFF14B8A6),
                                        disabledBorderColor = when (spellingResult) {
                                            true -> Color(0xFF10B981)
                                            false -> Color(0xFFEF4444)
                                            null -> Color(0xFFEF4444)
                                        },
                                        disabledTextColor = when (spellingResult) {
                                            true -> Color(0xFF059669)
                                            else -> Color(0xFFDC2626)
                                        }
                                    ),
                                    modifier = Modifier.fillMaxWidth()
                                )
                            }

                            if (isAnswered && spellingResult != true) {
                                Surface(
                                    modifier = Modifier.fillMaxWidth(),
                                    shape = RoundedCornerShape(14.dp),
                                    color = Color(0xFF10B981).copy(alpha = 0.14f)
                                ) {
                                    Row(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .padding(horizontal = 14.dp, vertical = 10.dp),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Text(
                                            text = "املای صحیح:",
                                            style = MaterialTheme.typography.labelLarge,
                                            fontWeight = FontWeight.Bold,
                                            color = Color(0xFF047857)
                                        )
                                        CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
                                            Text(
                                                text = currentQuestion.word.word,
                                                style = MaterialTheme.typography.titleMedium,
                                                fontWeight = FontWeight.ExtraBold,
                                                color = Color(0xFF047857)
                                            )
                                        }
                                    }
                                }
                            }

                            if (!isAnswered) {
                                Button(
                                    onClick = { submitSpelling(currentQuestion.word) },
                                    enabled = spellingInput.isNotBlank(),
                                    modifier = Modifier.fillMaxWidth(),
                                    shape = RoundedCornerShape(14.dp),
                                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF14B8A6))
                                ) {
                                    Icon(Icons.Outlined.Check, contentDescription = null)
                                    Text(
                                        text = "بررسی املا",
                                        fontWeight = FontWeight.Bold,
                                        modifier = Modifier.padding(start = 6.dp)
                                    )
                                }
                            }
                        }
                    }
                } else {
                    // 2x2 grid of 4 choices
                    for (rowIdx in 0 until 2) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            for (colIdx in 0 until 2) {
                                val idx = rowIdx * 2 + colIdx
                                val option = currentQuestion.options.getOrNull(idx)
                                if (option != null) {
                                    val isSelected = selectedOptionIndex == idx
                                    val bgColor = when {
                                        !isAnswered -> MaterialTheme.colorScheme.surfaceContainerLow
                                        option.isCorrect -> Color(0xFF10B981)
                                        isSelected -> Color(0xFFEF4444)
                                        else -> MaterialTheme.colorScheme.surfaceContainerLow.copy(alpha = 0.55f)
                                    }
                                    val contentColor = when {
                                        !isAnswered -> MaterialTheme.colorScheme.onSurface
                                        option.isCorrect || isSelected -> Color.White
                                        else -> MaterialTheme.colorScheme.onSurfaceVariant
                                    }

                                    Surface(
                                        modifier = Modifier
                                            .weight(1f)
                                            .height(124.dp)
                                            .clickable(enabled = !isAnswered) {
                                                selectedOptionIndex = idx
                                                if (option.isCorrect) {
                                                    recordCorrect(currentQuestion.word)
                                                } else {
                                                    missedWords = missedWords + currentQuestion.word
                                                    onAnswerResult(currentQuestion.word, "wrong")
                                                    feedbackNote = "به جعبه مرور اضافه شد"
                                                }
                                            },
                                        shape = RoundedCornerShape(22.dp),
                                        color = bgColor,
                                        shadowElevation = 3.dp
                                    ) {
                                        Box(
                                            modifier = Modifier
                                                .fillMaxSize()
                                                .padding(12.dp)
                                        ) {
                                            if (isAnswered && option.isCorrect) {
                                                Icon(
                                                    Icons.Outlined.Check,
                                                    contentDescription = "درست",
                                                    tint = Color.White,
                                                    modifier = Modifier.align(Alignment.TopEnd)
                                                )
                                            } else if (isAnswered && isSelected && !option.isCorrect) {
                                                Icon(
                                                    Icons.Outlined.Close,
                                                    contentDescription = "اشتباه",
                                                    tint = Color.White,
                                                    modifier = Modifier.align(Alignment.TopEnd)
                                                )
                                            }
                                            CompositionLocalProvider(
                                                LocalLayoutDirection provides if (useEnglishChoices) LayoutDirection.Ltr else LayoutDirection.Rtl
                                            ) {
                                                Text(
                                                    text = option.text,
                                                    color = contentColor,
                                                    style = if (useEnglishChoices) {
                                                        MaterialTheme.typography.titleMedium
                                                    } else {
                                                        MaterialTheme.typography.bodyMedium
                                                    },
                                                    fontWeight = if (useEnglishChoices) FontWeight.ExtraBold else FontWeight.Bold,
                                                    textAlign = TextAlign.Center,
                                                    modifier = Modifier.align(Alignment.Center)
                                                )
                                            }
                                        }
                                    }
                                } else {
                                    Spacer(modifier = Modifier.weight(1f))
                                }
                            }
                        }
                    }
                }

                // "نمی‌دانم" button or Feedback + Next CTA
                if (!isAnswered) {
                    Box(modifier = Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                        Surface(
                            modifier = Modifier.clickable {
                                answeredIdk = true
                                missedWords = missedWords + currentQuestion.word
                                onAnswerResult(currentQuestion.word, "idk")
                                feedbackNote = "به جعبه مرور اضافه شد"
                            },
                            shape = RoundedCornerShape(24.dp),
                            color = Color.White.copy(alpha = 0.16f),
                            border = BorderStroke(1.dp, Color.White.copy(alpha = 0.35f))
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 24.dp, vertical = 12.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Icon(Icons.Outlined.HelpOutline, contentDescription = null, tint = Color(0xFFFDBA74))
                                Text("نمی‌دانم", color = Color.White, fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                } else {
                    Card(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(22.dp),
                        colors = CardDefaults.cardColors(
                            containerColor = MaterialTheme.colorScheme.surfaceContainerLow
                        )
                    ) {
                        Column(
                            modifier = Modifier.padding(16.dp),
                            verticalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            feedbackNote?.let { note ->
                                Text(
                                    text = note,
                                    style = MaterialTheme.typography.labelLarge,
                                    color = if (isCurrentCorrect) Color(0xFF059669) else Color(0xFFEA580C),
                                    fontWeight = FontWeight.Bold
                                )
                            }
                            if (mode != QuizMode.EN_TO_FA) {
                                Surface(
                                    modifier = Modifier.fillMaxWidth(),
                                    shape = RoundedCornerShape(14.dp),
                                    color = MaterialTheme.colorScheme.surfaceContainer
                                ) {
                                    Row(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .padding(horizontal = 12.dp, vertical = 10.dp),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Column(modifier = Modifier.weight(1f)) {
                                            CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
                                                Text(
                                                    text = currentQuestion.word.word,
                                                    style = MaterialTheme.typography.titleMedium,
                                                    fontWeight = FontWeight.ExtraBold
                                                )
                                            }
                                            Text(
                                                text = currentQuestion.word.meaningFa,
                                                style = MaterialTheme.typography.bodySmall,
                                                color = MaterialTheme.colorScheme.onSurfaceVariant
                                            )
                                        }
                                        val speakTarget = if (
                                            mode == QuizMode.FILL_BLANK &&
                                            currentQuestion.word.exampleEn.isNotBlank()
                                        ) {
                                            currentQuestion.word.exampleEn
                                        } else {
                                            currentQuestion.word.word
                                        }
                                        SpeechPairButtons(
                                            onSpeakNormal = { onSpeak(speakTarget) },
                                            onSpeakSlow = { onSpeakSlow(speakTarget) },
                                            label = currentQuestion.word.word,
                                            iconOnly = true,
                                            compact = true
                                        )
                                    }
                                }
                            }
                            if (currentQuestion.word.mnemonicFa.isNotBlank()) {
                                Surface(
                                    shape = RoundedCornerShape(14.dp),
                                    color = MaterialTheme.colorScheme.secondaryContainer
                                ) {
                                    Text(
                                        text = currentQuestion.word.mnemonicFa,
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.onSecondaryContainer,
                                        modifier = Modifier.padding(12.dp)
                                    )
                                }
                            }
                            Button(
                                onClick = { advanceNext() },
                                modifier = Modifier.fillMaxWidth(),
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF14B8A6))
                            ) {
                                Text(if (currentIndex < questions.lastIndex) "سوال بعدی" else "مشاهده نتیجه")
                                Icon(
                                    Icons.AutoMirrored.Outlined.ArrowBack,
                                    contentDescription = null,
                                    modifier = Modifier.padding(start = 6.dp)
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

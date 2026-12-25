package com.vocabulary504.app.ui.screens

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material.icons.automirrored.outlined.ArrowForward
import androidx.compose.material.icons.outlined.Check
import androidx.compose.material.icons.outlined.DarkMode
import androidx.compose.material.icons.outlined.LightMode
import androidx.compose.material.icons.outlined.Replay
import androidx.compose.material.icons.outlined.Shuffle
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
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import com.vocabulary504.app.data.LessonGroup
import com.vocabulary504.app.data.ProgressRepository
import com.vocabulary504.app.data.ReviewBoxItem
import com.vocabulary504.app.data.Word
import com.vocabulary504.app.data.WordStatus
import com.vocabulary504.app.ui.components.SpeechPairButtons
import com.vocabulary504.app.ui.theme.toPersianDigits

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun FlashcardsScreen(
    group: LessonGroup,
    progress: Map<String, WordStatus>,
    reviewBox: Map<String, ReviewBoxItem>,
    notes: Map<String, String> = emptyMap(),
    isDark: Boolean,
    onToggleTheme: () -> Unit,
    onMarkWord: (Word, WordStatus) -> Unit,
    onWordViewed: (Word) -> Unit = {},
    onResetLessonProgress: (Int) -> Unit,
    onSpeak: (String) -> Unit,
    onSpeakSlow: (String) -> Unit = {},
    onBack: () -> Unit,
    isReviewDeck: Boolean = false,
    backLabel: String = "بازگشت به درس"
) {
    var deck by remember(group.lesson, group.words) { mutableStateOf(group.words) }
    var isShuffled by remember(group.lesson, group.words) { mutableStateOf(false) }
    var currentIndex by remember(group.lesson, group.words) { mutableIntStateOf(0) }
    var isFlipped by remember(group.lesson, group.words) { mutableStateOf(false) }
    var isComplete by remember(group.lesson, group.words) { mutableStateOf(false) }

    val stats = remember(group, progress, reviewBox) {
        ProgressRepository.lessonStats(group, progress, reviewBox)
    }
    val currentWord = deck.getOrNull(currentIndex)
    val currentKey = currentWord?.let { ProgressRepository.wordKey(it.lesson, it.number) }
    val currentBoxItem = currentKey?.let { reviewBox[it] }
    val currentNote = currentKey?.let { notes[it]?.trim().orEmpty() }.orEmpty()

    LaunchedEffect(currentWord, isComplete) {
        if (!isComplete && currentWord != null) {
            onWordViewed(currentWord)
        }
    }

    val rotation by animateFloatAsState(
        targetValue = if (isFlipped) 180f else 0f,
        animationSpec = tween(durationMillis = 340),
        label = "flashcard_rotation"
    )
    val density = LocalDensity.current.density

    Scaffold(
        containerColor = Color.Transparent,
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        text = if (isReviewDeck) "فلش‌کارت جعبه مرور" else "فلش‌کارت درس ${toPersianDigits(group.lesson)}",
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
                    IconButton(onClick = {
                        deck = group.words.shuffled()
                        isShuffled = true
                        currentIndex = 0
                        isFlipped = false
                        isComplete = false
                    }) {
                        Icon(
                            imageVector = Icons.Outlined.Shuffle,
                            contentDescription = "بُر زدن",
                            tint = if (isShuffled) Color(0xFF2DD4BF) else Color.White
                        )
                    }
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
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                Text(
                    text = "${toPersianDigits(stats.known)} از ${toPersianDigits(stats.total)} یاد گرفته",
                    style = MaterialTheme.typography.bodySmall,
                    color = Color.White.copy(alpha = 0.85f)
                )
                if (currentWord != null && !isComplete) {
                    Text(
                        text = if (currentBoxItem != null) {
                            "جعبه مرور · ${toPersianDigits(currentBoxItem.streakDays.size)} از ۳ روز"
                        } else {
                            "کارت ${toPersianDigits(currentIndex + 1)} از ${toPersianDigits(deck.size)}"
                        },
                        style = MaterialTheme.typography.bodySmall,
                        color = Color.White.copy(alpha = 0.9f)
                    )
                }
            }

            LinearProgressIndicator(
                progress = { if (stats.total > 0) stats.known.toFloat() / stats.total else 0f },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(6.dp)
                    .clip(RoundedCornerShape(6.dp)),
                color = Color(0xFF2DD4BF),
                trackColor = Color.White.copy(alpha = 0.24f)
            )

            if (isComplete || currentWord == null) {
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(26.dp),
                    colors = CardDefaults.cardColors(
                        containerColor = MaterialTheme.colorScheme.surfaceContainerLow
                    )
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(28.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Text("دور مرور تمام شد", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                        Text(
                            text = if (isReviewDeck) "پاسخ‌های درست امروز شما در جعبه مرور ثبت شدند." else "${toPersianDigits(stats.known)} از ${toPersianDigits(stats.total)} لغت یاد گرفته شد.",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            textAlign = TextAlign.Center
                        )
                        Button(
                            onClick = {
                                deck = if (isShuffled) group.words.shuffled() else group.words
                                currentIndex = 0
                                isFlipped = false
                                isComplete = false
                            },
                            modifier = Modifier.fillMaxWidth(),
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF14B8A6))
                        ) { Text("شروع مجدد") }
                        TextButton(onClick = onBack) { Text(backLabel) }
                    }
                }
            } else {
                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .heightIn(min = 310.dp)
                        .graphicsLayer {
                            rotationY = rotation
                            cameraDistance = 12f * density
                        }
                        .clickable { isFlipped = !isFlipped },
                    shape = RoundedCornerShape(26.dp),
                    colors = CardDefaults.cardColors(
                        containerColor = MaterialTheme.colorScheme.surfaceContainerLow
                    ),
                    elevation = CardDefaults.cardElevation(defaultElevation = 4.dp)
                ) {
                    if (rotation <= 90f) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .heightIn(min = 310.dp)
                                .padding(20.dp)
                        ) {
                            Text(
                                text = "درس ${toPersianDigits(currentWord.lesson)} · #${toPersianDigits(currentWord.number)}",
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                modifier = Modifier.align(Alignment.TopStart)
                            )
                            SpeechPairButtons(
                                onSpeakNormal = { onSpeak(currentWord.word) },
                                onSpeakSlow = { onSpeakSlow(currentWord.word) },
                                label = currentWord.word,
                                compact = true,
                                modifier = Modifier.align(Alignment.TopEnd)
                            )
                            Column(
                                modifier = Modifier.align(Alignment.Center),
                                horizontalAlignment = Alignment.CenterHorizontally
                            ) {
                                CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
                                    Text(
                                        text = currentWord.word,
                                        style = MaterialTheme.typography.displaySmall,
                                        fontWeight = FontWeight.ExtraBold,
                                        textAlign = TextAlign.Center
                                    )
                                    Spacer(modifier = Modifier.height(8.dp))
                                    Text(
                                        text = currentWord.pos.ifBlank { "—" },
                                        style = MaterialTheme.typography.titleMedium,
                                        fontStyle = FontStyle.Italic,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                            }
                            Text(
                                text = "برای دیدن معنی و مثال کارت را لمس کنید",
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                modifier = Modifier.align(Alignment.BottomCenter)
                            )
                        }
                    } else {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .heightIn(min = 310.dp)
                                .graphicsLayer { rotationY = 180f }
                                .padding(20.dp),
                            verticalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
                                    Text(
                                        text = currentWord.word + if (currentWord.pos.isNotBlank()) " · ${currentWord.pos}" else "",
                                        style = MaterialTheme.typography.titleSmall,
                                        fontWeight = FontWeight.Bold,
                                        modifier = Modifier.weight(1f)
                                    )
                                }
                                SpeechPairButtons(
                                    onSpeakNormal = { onSpeak(currentWord.word) },
                                    onSpeakSlow = { onSpeakSlow(currentWord.word) },
                                    label = currentWord.word,
                                    iconOnly = true,
                                    compact = true
                                )
                            }
                            HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                            Text("معنی", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            Text(
                                text = currentWord.meaningFa.ifBlank { "—" },
                                style = MaterialTheme.typography.titleLarge,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.primary
                            )
                            Surface(
                                modifier = Modifier.fillMaxWidth(),
                                shape = RoundedCornerShape(14.dp),
                                color = MaterialTheme.colorScheme.secondaryContainer
                            ) {
                                Column(modifier = Modifier.padding(12.dp)) {
                                    Text("رمز حافظه", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSecondaryContainer)
                                    Text(currentWord.mnemonicFa.ifBlank { "—" }, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSecondaryContainer)
                                }
                            }
                            Surface(
                                modifier = Modifier.fillMaxWidth(),
                                shape = RoundedCornerShape(14.dp),
                                color = MaterialTheme.colorScheme.surfaceContainer
                            ) {
                                Column(modifier = Modifier.padding(12.dp)) {
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Text("مثال", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                        if (currentWord.exampleEn.isNotBlank()) {
                                            SpeechPairButtons(
                                                onSpeakNormal = { onSpeak(currentWord.exampleEn) },
                                                onSpeakSlow = { onSpeakSlow(currentWord.exampleEn) },
                                                label = "مثال",
                                                compact = true
                                            )
                                        }
                                    }
                                    CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
                                        Text(currentWord.exampleEn.ifBlank { "—" }, style = MaterialTheme.typography.bodyMedium)
                                    }
                                    if (currentWord.exampleFa.isNotBlank()) {
                                        Spacer(modifier = Modifier.height(6.dp))
                                        Text(currentWord.exampleFa, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                    }
                                }
                            }
                            if (currentNote.isNotBlank()) {
                                Surface(
                                    modifier = Modifier.fillMaxWidth(),
                                    shape = RoundedCornerShape(14.dp),
                                    color = Color(0xFF14B8A6).copy(alpha = if (isDark) 0.16f else 0.1f)
                                ) {
                                    Column(modifier = Modifier.padding(12.dp)) {
                                        Text(
                                            text = "یادداشت شخصی",
                                            style = MaterialTheme.typography.labelSmall,
                                            fontWeight = FontWeight.Bold,
                                            color = if (isDark) Color(0xFF5EEAD4) else Color(0xFF0F766E)
                                        )
                                        Spacer(modifier = Modifier.height(4.dp))
                                        Text(
                                            text = currentNote,
                                            style = MaterialTheme.typography.bodyMedium
                                        )
                                    }
                                }
                            }
                        }
                    }
                }

                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Button(
                        onClick = {
                            onMarkWord(currentWord, WordStatus.REVIEW)
                            isFlipped = false
                            if (currentIndex < deck.lastIndex) currentIndex++ else isComplete = true
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFF97316)),
                        modifier = Modifier.weight(1f).height(50.dp)
                    ) {
                        Icon(Icons.Outlined.Replay, contentDescription = null)
                        Text("مرور دوباره", modifier = Modifier.padding(start = 6.dp))
                    }
                    Button(
                        onClick = {
                            onMarkWord(currentWord, WordStatus.KNOWN)
                            isFlipped = false
                            if (currentIndex < deck.lastIndex) currentIndex++ else isComplete = true
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF10B981)),
                        modifier = Modifier.weight(1f).height(50.dp)
                    ) {
                        Icon(Icons.Outlined.Check, contentDescription = null)
                        Text("بلدم", modifier = Modifier.padding(start = 6.dp))
                    }
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    OutlinedButton(enabled = currentIndex > 0, onClick = { currentIndex--; isFlipped = false }) {
                        Icon(Icons.AutoMirrored.Outlined.ArrowForward, contentDescription = null)
                        Text("قبلی", color = Color.White, modifier = Modifier.padding(start = 4.dp))
                    }
                    TextButton(onClick = { isFlipped = !isFlipped }) {
                        Text(if (isFlipped) "نمایش رو" else "برگرداندن", color = Color.White)
                    }
                    OutlinedButton(enabled = currentIndex < deck.lastIndex, onClick = { currentIndex++; isFlipped = false }) {
                        Text("بعدی", color = Color.White, modifier = Modifier.padding(end = 4.dp))
                        Icon(Icons.AutoMirrored.Outlined.ArrowBack, contentDescription = null)
                    }
                }

                if (!isReviewDeck && (stats.known > 0 || stats.review > 0)) {
                    Box(modifier = Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                        TextButton(onClick = {
                            onResetLessonProgress(group.lesson)
                            deck = group.words
                            isShuffled = false
                            currentIndex = 0
                            isFlipped = false
                            isComplete = false
                        }) {
                            Text("بازنشانی پیشرفت این درس", color = Color.White.copy(alpha = 0.8f))
                        }
                    }
                }
            }
        }
    }
}

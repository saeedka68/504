package com.vocabulary504.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowForward
import androidx.compose.material.icons.automirrored.outlined.VolumeUp
import androidx.compose.material.icons.outlined.DarkMode
import androidx.compose.material.icons.outlined.Favorite
import androidx.compose.material.icons.outlined.FavoriteBorder
import androidx.compose.material.icons.outlined.LightMode
import androidx.compose.material.icons.outlined.PlayArrow
import androidx.compose.material.icons.outlined.Style
import androidx.compose.material.icons.outlined.Visibility
import androidx.compose.material.icons.outlined.VisibilityOff
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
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
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import com.vocabulary504.app.data.LessonGroup
import com.vocabulary504.app.data.LessonQuizScore
import com.vocabulary504.app.data.ProgressRepository
import com.vocabulary504.app.data.ReviewBoxItem
import com.vocabulary504.app.data.Word
import com.vocabulary504.app.data.WordStatus
import com.vocabulary504.app.ui.components.SpeechPairButtons
import com.vocabulary504.app.ui.theme.ProgressRing
import com.vocabulary504.app.ui.theme.toPersianDigits

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun LessonWordsScreen(
    group: LessonGroup,
    totalLessons: Int,
    progress: Map<String, WordStatus>,
    reviewBox: Map<String, ReviewBoxItem>,
    favorites: Set<String>,
    lastQuizScore: LessonQuizScore?,
    isDark: Boolean,
    onToggleTheme: () -> Unit,
    onBack: () -> Unit,
    onOpenFlashcards: () -> Unit,
    onOpenQuiz: () -> Unit,
    onToggleFavorite: (Word) -> Unit,
    onSpeak: (String) -> Unit,
    onSpeakSlow: (String) -> Unit = {},
    onSelectWord: (Word) -> Unit,
    onSelectLesson: (Int) -> Unit
) {
    var hideMeanings by remember(group.lesson) { mutableStateOf(false) }
    var revealedNumbers by remember(group.lesson) { mutableStateOf(emptySet<Int>()) }
    val ringPercent = lastQuizScore?.percent ?: 0

    Scaffold(
        containerColor = Color.Transparent,
        topBar = {
            TopAppBar(
                title = {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "نمودار آزمون این درس",
                            style = MaterialTheme.typography.labelLarge,
                            color = Color.White,
                            fontWeight = FontWeight.Bold
                        )
                        ProgressRing(
                            percent = ringPercent,
                            size = 48.dp,
                            strokeWidth = 4.dp,
                            trackColor = Color.White.copy(alpha = 0.25f),
                            progressColor = when {
                                lastQuizScore == null -> Color.White.copy(alpha = 0.55f)
                                ringPercent >= 80 -> Color(0xFF34D399)
                                ringPercent >= 50 -> Color(0xFF2DD4BF)
                                else -> Color(0xFFFB923C)
                            },
                            textColor = Color.White
                        )
                    }
                },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Surface(
                            shape = CircleShape,
                            color = Color.White.copy(alpha = 0.95f)
                        ) {
                            Icon(
                                imageVector = Icons.AutoMirrored.Outlined.ArrowForward,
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
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = Color.Transparent
                )
            )
        }
    ) { padding ->
        LazyVerticalGrid(
            columns = GridCells.Fixed(3),
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .padding(horizontal = 12.dp),
            contentPadding = PaddingValues(top = 8.dp, bottom = 28.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            // Large "شروع آزمون" button + secondary Flashcards/Hide row
            item(span = { GridItemSpan(3) }) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(bottom = 8.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Text(
                        text = "درس ${toPersianDigits(group.lesson)}",
                        style = MaterialTheme.typography.headlineSmall,
                        fontWeight = FontWeight.ExtraBold,
                        color = Color.White
                    )

                    Box(
                        modifier = Modifier
                            .fillMaxWidth(0.86f)
                            .height(58.dp)
                            .clip(RoundedCornerShape(30.dp))
                            .background(
                                Brush.horizontalGradient(
                                    listOf(Color(0xFF2563EB), Color(0xFF0EA5A4))
                                )
                            )
                            .clickable { onOpenQuiz() },
                        contentAlignment = Alignment.Center
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Box(
                                modifier = Modifier
                                    .clip(CircleShape)
                                    .background(Color.White.copy(alpha = 0.25f))
                                    .padding(6.dp)
                            ) {
                                Icon(
                                    imageVector = Icons.Outlined.PlayArrow,
                                    contentDescription = null,
                                    tint = Color.White
                                )
                            }
                            Text(
                                text = "شروع آزمون",
                                color = Color.White,
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.ExtraBold
                            )
                        }
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Surface(
                            modifier = Modifier
                                .weight(1f)
                                .height(42.dp)
                                .clickable { onOpenFlashcards() },
                            shape = RoundedCornerShape(14.dp),
                            color = Color.White.copy(alpha = 0.16f),
                            border = BorderStroke(1.dp, Color.White.copy(alpha = 0.25f))
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.Center
                            ) {
                                Icon(Icons.Outlined.Style, contentDescription = null, tint = Color(0xFF5EEAD4))
                                Text(
                                    "فلش‌کارت",
                                    color = Color.White,
                                    style = MaterialTheme.typography.labelLarge,
                                    modifier = Modifier.padding(start = 6.dp)
                                )
                            }
                        }

                        Surface(
                            modifier = Modifier
                                .weight(1f)
                                .height(42.dp)
                                .clickable {
                                    hideMeanings = !hideMeanings
                                    revealedNumbers = emptySet()
                                },
                            shape = RoundedCornerShape(14.dp),
                            color = if (hideMeanings) Color(0xFFF97316).copy(alpha = 0.35f) else Color.White.copy(alpha = 0.16f),
                            border = BorderStroke(
                                1.dp,
                                if (hideMeanings) Color(0xFFFB923C) else Color.White.copy(alpha = 0.25f)
                            )
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.Center
                            ) {
                                Icon(
                                    if (hideMeanings) Icons.Outlined.Visibility else Icons.Outlined.VisibilityOff,
                                    contentDescription = null,
                                    tint = Color.White
                                )
                                Text(
                                    if (hideMeanings) "نمایش معنی" else "مخفی معنی",
                                    color = Color.White,
                                    style = MaterialTheme.typography.labelLarge,
                                    modifier = Modifier.padding(start = 6.dp)
                                )
                            }
                        }
                    }
                }
            }

            // 3-column grid of rounded white word cards
            items(items = group.words, key = { it.number }) { entry ->
                val key = ProgressRepository.wordKey(entry.lesson, entry.number)
                CompactWordGridCard(
                    entry = entry,
                    isFavorite = favorites.contains(key),
                    hideMeaning = hideMeanings,
                    isRevealed = revealedNumbers.contains(entry.number),
                    onToggleReveal = {
                        revealedNumbers = if (revealedNumbers.contains(entry.number)) {
                            revealedNumbers - entry.number
                        } else {
                            revealedNumbers + entry.number
                        }
                    },
                    onToggleFavorite = { onToggleFavorite(entry) },
                    onSpeak = { onSpeak(entry.word) },
                    onClick = { onSelectWord(entry) }
                )
            }

            // Lesson pagination
            item(span = { GridItemSpan(3) }) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = 12.dp),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    OutlinedButton(
                        enabled = group.lesson > 1,
                        onClick = { onSelectLesson(group.lesson - 1) }
                    ) {
                        Text(
                            "درس ${toPersianDigits(maxOf(1, group.lesson - 1))}",
                            color = Color.White
                        )
                    }
                    OutlinedButton(
                        enabled = group.lesson < totalLessons,
                        onClick = { onSelectLesson(group.lesson + 1) }
                    ) {
                        Text(
                            "درس ${toPersianDigits(minOf(totalLessons, group.lesson + 1))}",
                            color = Color.White
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun CompactWordGridCard(
    entry: Word,
    isFavorite: Boolean,
    hideMeaning: Boolean,
    isRevealed: Boolean,
    onToggleReveal: () -> Unit,
    onToggleFavorite: () -> Unit,
    onSpeak: () -> Unit = {},
    onClick: () -> Unit
) {
    val shouldHide = hideMeaning && !isRevealed

    Card(
        modifier = Modifier
            .fillMaxWidth()
            .heightIn(min = 138.dp)
            .clickable { onClick() },
        shape = RoundedCornerShape(20.dp),
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.surfaceContainerLow
        ),
        elevation = CardDefaults.cardElevation(defaultElevation = 3.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .heightIn(min = 138.dp)
                .padding(horizontal = 8.dp, vertical = 10.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
                Text(
                    text = entry.word,
                    style = MaterialTheme.typography.labelLarge,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onSurface,
                    textAlign = TextAlign.Center,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis
                )
            }

            if (shouldHide) {
                TextButton(onClick = onToggleReveal) {
                    Text("نمایش", style = MaterialTheme.typography.labelSmall)
                }
            } else {
                CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                    Text(
                        text = entry.meaningFa.ifBlank { "—" },
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        textAlign = TextAlign.Center,
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis
                    )
                }
            }

            Row(
                horizontalArrangement = Arrangement.Center,
                verticalAlignment = Alignment.CenterVertically
            ) {
                IconButton(
                    onClick = onToggleFavorite,
                    modifier = Modifier.height(34.dp)
                ) {
                    Icon(
                        imageVector = if (isFavorite) Icons.Outlined.Favorite else Icons.Outlined.FavoriteBorder,
                        contentDescription = if (isFavorite) "حذف از علاقه‌مندی‌ها" else "افزودن به علاقه‌مندی‌ها",
                        tint = if (isFavorite) Color(0xFFF43F5E) else Color(0xFF94A3B8)
                    )
                }
                IconButton(
                    onClick = onSpeak,
                    modifier = Modifier.height(34.dp)
                ) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Outlined.VolumeUp,
                        contentDescription = "تلفظ ${entry.word}",
                        tint = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        }
    }
}

@Composable
fun WordSummaryCard(
    entry: Word,
    status: WordStatus? = null,
    inReviewBox: Boolean = false,
    isFavorite: Boolean = false,
    onToggleFavorite: () -> Unit = {},
    showLessonContext: Boolean,
    hideMeaning: Boolean,
    isRevealed: Boolean,
    onToggleReveal: () -> Unit,
    onSpeak: (String) -> Unit = {},
    onSpeakSlow: (String) -> Unit = {},
    onClick: () -> Unit
) {
    val shouldHide = hideMeaning && !isRevealed

    Card(
        modifier = Modifier
            .fillMaxWidth()
            .clickable { onClick() },
        shape = RoundedCornerShape(18.dp),
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.surfaceContainerLow
        ),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Text(
                            text = if (showLessonContext) "درس ${toPersianDigits(entry.lesson)}" else "لغت ${toPersianDigits(entry.number)}",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        if (entry.pos.isNotBlank()) {
                            Text("·", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            Text(
                                text = entry.pos,
                                style = MaterialTheme.typography.labelSmall,
                                fontStyle = FontStyle.Italic,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        if (inReviewBox) {
                            Text("· جعبه مرور", style = MaterialTheme.typography.labelSmall, color = Color(0xFFEA580C))
                        } else if (status == WordStatus.KNOWN) {
                            Text("· بلدم", style = MaterialTheme.typography.labelSmall, color = Color(0xFF059669))
                        }
                    }
                    CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
                        Text(
                            text = entry.word,
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                    }
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    IconButton(onClick = onToggleFavorite) {
                        Icon(
                            imageVector = if (isFavorite) Icons.Outlined.Favorite else Icons.Outlined.FavoriteBorder,
                            contentDescription = "علاقه‌مندی",
                            tint = if (isFavorite) Color(0xFFF43F5E) else Color(0xFF94A3B8)
                        )
                    }
                    SpeechPairButtons(
                        onSpeakNormal = { onSpeak(entry.word) },
                        onSpeakSlow = { onSpeakSlow(entry.word) },
                        label = entry.word,
                        iconOnly = true,
                        compact = true
                    )
                }
            }

            Spacer(modifier = Modifier.height(6.dp))
            HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
            Spacer(modifier = Modifier.height(6.dp))

            if (shouldHide) {
                TextButton(onClick = onToggleReveal, modifier = Modifier.fillMaxWidth()) {
                    Text("نمایش معنی")
                }
            } else {
                CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                    Text(
                        text = entry.meaningFa,
                        modifier = Modifier.fillMaxWidth(),
                        textAlign = TextAlign.Right,
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                }
            }
        }
    }
}

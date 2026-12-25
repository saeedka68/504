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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material.icons.outlined.DarkMode
import androidx.compose.material.icons.outlined.Favorite
import androidx.compose.material.icons.outlined.FavoriteBorder
import androidx.compose.material.icons.outlined.LightMode
import androidx.compose.material.icons.outlined.LocalFireDepartment
import androidx.compose.material.icons.outlined.PlayArrow
import androidx.compose.material.icons.outlined.Replay
import androidx.compose.material.icons.outlined.Search
import androidx.compose.material.icons.outlined.Style
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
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
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import com.vocabulary504.app.data.DailyHabitStats
import com.vocabulary504.app.data.LessonGroup
import com.vocabulary504.app.data.LessonQuizScore
import com.vocabulary504.app.data.ProgressRepository
import com.vocabulary504.app.data.ReviewBoxItem
import com.vocabulary504.app.data.Word
import com.vocabulary504.app.data.WordStatus
import com.vocabulary504.app.data.WordsRepository
import com.vocabulary504.app.ui.theme.ProgressRing
import com.vocabulary504.app.ui.theme.toPersianDigits

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun LessonsScreen(
    lessons: List<LessonGroup>,
    allWords: List<Word>,
    progress: Map<String, WordStatus>,
    reviewBox: Map<String, ReviewBoxItem>,
    favorites: Set<String>,
    quizScores: Map<Int, LessonQuizScore>,
    searchQuery: String,
    onSearchQueryChange: (String) -> Unit,
    searchResults: List<Word>,
    isDark: Boolean,
    onToggleTheme: () -> Unit,
    onSelectLesson: (Int) -> Unit,
    onSelectWord: (Word) -> Unit,
    onToggleFavorite: (Word) -> Unit,
    onOpenReview: () -> Unit,
    onStartReviewQuiz: () -> Unit,
    onStartReviewFlashcards: () -> Unit,
    onSpeak: (String) -> Unit,
    onSpeakSlow: (String) -> Unit = {},
    dailyHabit: DailyHabitStats = DailyHabitStats(0, ProgressRepository.DEFAULT_DAILY_GOAL, false, 0, 0, 0),
    onOpenProgress: () -> Unit = {}
) {
    var showFavoritesOnly by remember { mutableStateOf(false) }
    val isSearching = searchQuery.isNotBlank()
    val queryDirection = remember(searchQuery) {
        if (searchQuery.isNotBlank() && !WordsRepository.containsPersian(searchQuery)) {
            LayoutDirection.Ltr
        } else {
            LayoutDirection.Rtl
        }
    }
    val reviewCount = reviewBox.size
    val favoriteWords = remember(allWords, favorites) {
        allWords.filter { favorites.contains(ProgressRepository.wordKey(it.lesson, it.number)) }
    }

    Scaffold(
        containerColor = Color.Transparent,
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        text = "لغات ۵۰۴",
                        style = MaterialTheme.typography.titleLarge,
                        fontWeight = FontWeight.ExtraBold,
                        color = Color.White
                    )
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = Color.Black.copy(alpha = 0.16f)
                ),
                actions = {
                    IconButton(onClick = onToggleTheme) {
                        Icon(
                            imageVector = if (isDark) Icons.Outlined.LightMode else Icons.Outlined.DarkMode,
                            contentDescription = if (isDark) "حالت روشن" else "حالت تاریک",
                            tint = Color.White
                        )
                    }
                }
            )
        }
    ) { padding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .padding(horizontal = 14.dp)
        ) {
            Spacer(modifier = Modifier.height(6.dp))

            CompositionLocalProvider(LocalLayoutDirection provides queryDirection) {
                OutlinedTextField(
                    value = searchQuery,
                    onValueChange = onSearchQueryChange,
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    shape = RoundedCornerShape(18.dp),
                    placeholder = { Text("جستجوی لغت انگلیسی یا معنی فارسی...") },
                    leadingIcon = { Icon(Icons.Outlined.Search, contentDescription = null) },
                    trailingIcon = {
                        if (searchQuery.isNotEmpty()) {
                            IconButton(onClick = { onSearchQueryChange("") }) {
                                Icon(Icons.Outlined.Close, contentDescription = "پاک کردن")
                            }
                        }
                    },
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedContainerColor = MaterialTheme.colorScheme.surfaceContainerLow,
                        unfocusedContainerColor = MaterialTheme.colorScheme.surfaceContainerLow,
                        focusedBorderColor = Color(0xFF2DD4BF),
                        unfocusedBorderColor = Color.White.copy(alpha = 0.4f)
                    )
                )
            }

            Spacer(modifier = Modifier.height(12.dp))

            if (isSearching) {
                Text(
                    text = "${toPersianDigits(searchResults.size)} لغت یافت شد",
                    style = MaterialTheme.typography.labelLarge,
                    color = Color.White.copy(alpha = 0.9f),
                    modifier = Modifier.padding(bottom = 8.dp)
                )
                LazyColumn(
                    contentPadding = PaddingValues(bottom = 108.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    items(items = searchResults, key = { "${it.lesson}-${it.number}" }) { entry ->
                        val key = ProgressRepository.wordKey(entry.lesson, entry.number)
                        WordSummaryCard(
                            entry = entry,
                            status = progress[key],
                            inReviewBox = reviewBox.containsKey(key),
                            isFavorite = favorites.contains(key),
                            onToggleFavorite = { onToggleFavorite(entry) },
                            showLessonContext = true,
                            hideMeaning = false,
                            isRevealed = true,
                            onToggleReveal = {},
                            onSpeak = onSpeak,
                            onSpeakSlow = onSpeakSlow,
                            onClick = { onSelectWord(entry) }
                        )
                    }
                }
            } else {
                LazyVerticalGrid(
                    columns = GridCells.Fixed(2),
                    contentPadding = PaddingValues(bottom = 108.dp),
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    // Review Box Card ("جعبه مرور") on the home screen
                    item(span = { GridItemSpan(2) }) {
                        Card(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { onOpenReview() },
                            shape = RoundedCornerShape(24.dp),
                            colors = CardDefaults.cardColors(
                                containerColor = MaterialTheme.colorScheme.surfaceContainerLow
                            ),
                            elevation = CardDefaults.cardElevation(defaultElevation = 4.dp)
                        ) {
                            Column(modifier = Modifier.padding(16.dp)) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                                ) {
                                    Box(modifier = Modifier.size(52.dp)) {
                                        Box(
                                            modifier = Modifier
                                                .fillMaxSize()
                                                .clip(RoundedCornerShape(16.dp))
                                                .background(
                                                    Brush.linearGradient(
                                                        listOf(Color(0xFFF97316), Color(0xFFFB923C))
                                                    )
                                                ),
                                            contentAlignment = Alignment.Center
                                        ) {
                                            Icon(
                                                Icons.Outlined.Replay,
                                                contentDescription = null,
                                                tint = Color.White
                                            )
                                        }
                                        if (reviewCount > 0) {
                                            Box(
                                                modifier = Modifier
                                                    .align(Alignment.TopStart)
                                                    .clip(CircleShape)
                                                    .background(Color(0xFF0F3D7A))
                                                    .padding(horizontal = 6.dp, vertical = 2.dp)
                                            ) {
                                                Text(
                                                    text = toPersianDigits(reviewCount),
                                                    color = Color.White,
                                                    style = MaterialTheme.typography.labelSmall,
                                                    fontWeight = FontWeight.Bold
                                                )
                                            }
                                        }
                                    }

                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(
                                            text = "جعبه مرور",
                                            style = MaterialTheme.typography.titleMedium,
                                            fontWeight = FontWeight.Bold,
                                            color = MaterialTheme.colorScheme.onSurface
                                        )
                                        Text(
                                            text = if (reviewCount > 0) {
                                                "${toPersianDigits(reviewCount)} لغت · خروج پس از ۳ روز پاسخ درست"
                                            } else {
                                                "لغات اشتباه و «نمی‌دانم» خودکار اضافه می‌شوند"
                                            },
                                            style = MaterialTheme.typography.bodySmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                }

                                if (reviewCount > 0) {
                                    Spacer(modifier = Modifier.height(12.dp))
                                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                        Button(
                                            onClick = onStartReviewQuiz,
                                            modifier = Modifier.weight(1f),
                                            colors = ButtonDefaults.buttonColors(
                                                containerColor = Color(0xFF14B8A6)
                                            )
                                        ) {
                                            Icon(Icons.Outlined.PlayArrow, contentDescription = null)
                                            Text("آزمون مرور", modifier = Modifier.padding(start = 4.dp))
                                        }
                                        OutlinedButton(
                                            onClick = onStartReviewFlashcards,
                                            modifier = Modifier.weight(1f)
                                        ) {
                                            Icon(Icons.Outlined.Style, contentDescription = null)
                                            Text("فلش‌کارت", modifier = Modifier.padding(start = 4.dp))
                                        }
                                    }
                                }
                            }
                        }
                    }

                    // Daily Habit Summary Card ("هدف روزانه")
                    item(span = { GridItemSpan(2) }) {
                        Card(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { onOpenProgress() },
                            shape = RoundedCornerShape(24.dp),
                            colors = CardDefaults.cardColors(
                                containerColor = MaterialTheme.colorScheme.surfaceContainerLow
                            ),
                            elevation = CardDefaults.cardElevation(defaultElevation = 3.dp)
                        ) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(horizontal = 16.dp, vertical = 14.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(12.dp)
                            ) {
                                ProgressRing(
                                    percent = dailyHabit.progressPercent,
                                    size = 54.dp,
                                    strokeWidth = 5.dp,
                                    trackColor = Color(0xFF94A3B8).copy(alpha = 0.25f),
                                    progressColor = if (dailyHabit.goalReachedToday) Color(0xFF10B981) else Color(0xFF14B8A6),
                                    textColor = MaterialTheme.colorScheme.onSurface
                                )
                                Column(modifier = Modifier.weight(1f)) {
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                                    ) {
                                        Text(
                                            text = "هدف روزانه",
                                            style = MaterialTheme.typography.titleMedium,
                                            fontWeight = FontWeight.Bold,
                                            color = MaterialTheme.colorScheme.onSurface
                                        )
                                        Surface(
                                            shape = RoundedCornerShape(50),
                                            color = if (dailyHabit.currentStreak > 0) {
                                                Color(0xFFF97316).copy(alpha = 0.14f)
                                            } else {
                                                MaterialTheme.colorScheme.surfaceContainer
                                            }
                                        ) {
                                            Row(
                                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
                                                verticalAlignment = Alignment.CenterVertically,
                                                horizontalArrangement = Arrangement.spacedBy(3.dp)
                                            ) {
                                                Icon(
                                                    imageVector = Icons.Outlined.LocalFireDepartment,
                                                    contentDescription = null,
                                                    tint = if (dailyHabit.currentStreak > 0) Color(0xFFEA580C) else MaterialTheme.colorScheme.onSurfaceVariant,
                                                    modifier = Modifier.size(14.dp)
                                                )
                                                Text(
                                                    text = "${toPersianDigits(dailyHabit.currentStreak)} روز",
                                                    style = MaterialTheme.typography.labelSmall,
                                                    fontWeight = FontWeight.Bold,
                                                    color = if (dailyHabit.currentStreak > 0) Color(0xFFEA580C) else MaterialTheme.colorScheme.onSurfaceVariant
                                                )
                                            }
                                        }
                                    }
                                    Text(
                                        text = if (dailyHabit.goalReachedToday) {
                                            "آفرین! هدف امروز (${toPersianDigits(dailyHabit.dailyGoal)} لغت) کامل شد."
                                        } else {
                                            "${toPersianDigits(dailyHabit.todayCount)} از ${toPersianDigits(dailyHabit.dailyGoal)} لغت امروز · تنظیم هدف و یادآور"
                                        },
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                            }
                        }
                    }

                    // Filter toggle row
                    item(span = { GridItemSpan(2) }) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(top = 4.dp, bottom = 2.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = if (showFavoritesOnly) {
                                    "علاقه‌مندی‌ها (${toPersianDigits(favoriteWords.size)})"
                                } else {
                                    "درس‌های ۱ تا ${toPersianDigits(lessons.size)}"
                                },
                                style = MaterialTheme.typography.titleSmall,
                                fontWeight = FontWeight.Bold,
                                color = Color.White
                            )
                            Surface(
                                shape = RoundedCornerShape(14.dp),
                                color = if (showFavoritesOnly) Color.White else Color.White.copy(alpha = 0.16f),
                                modifier = Modifier.clickable { showFavoritesOnly = !showFavoritesOnly }
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                                ) {
                                    Icon(
                                        imageVector = if (showFavoritesOnly) Icons.Outlined.Favorite else Icons.Outlined.FavoriteBorder,
                                        contentDescription = null,
                                        tint = if (showFavoritesOnly) Color(0xFFF43F5E) else Color.White
                                    )
                                    Text(
                                        text = "علاقه‌مندی (${toPersianDigits(favorites.size)})",
                                        style = MaterialTheme.typography.labelSmall,
                                        fontWeight = FontWeight.Bold,
                                        color = if (showFavoritesOnly) Color(0xFF0F3D7A) else Color.White
                                    )
                                }
                            }
                        }
                    }

                    if (showFavoritesOnly) {
                        items(items = favoriteWords, key = { "fav-${it.lesson}-${it.number}" }) { entry ->
                            CompactWordGridCard(
                                entry = entry,
                                isFavorite = true,
                                hideMeaning = false,
                                isRevealed = true,
                                onToggleReveal = {},
                                onToggleFavorite = { onToggleFavorite(entry) },
                                onClick = { onSelectWord(entry) }
                            )
                        }
                    } else {
                        items(items = lessons, key = { it.lesson }) { group ->
                            val stats = ProgressRepository.lessonStats(group, progress, reviewBox)
                            val lastQuiz = quizScores[group.lesson]
                            val ringPercent = lastQuiz?.percent ?: 0
                            val preview = group.words.take(2).joinToString(" · ") { it.word }

                            Card(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clickable { onSelectLesson(group.lesson) },
                                shape = RoundedCornerShape(22.dp),
                                colors = CardDefaults.cardColors(
                                    containerColor = MaterialTheme.colorScheme.surfaceContainerLow
                                ),
                                elevation = CardDefaults.cardElevation(defaultElevation = 3.dp)
                            ) {
                                Column(modifier = Modifier.padding(14.dp)) {
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Column(modifier = Modifier.weight(1f)) {
                                            Text(
                                                text = "درس ${toPersianDigits(group.lesson)}",
                                                style = MaterialTheme.typography.titleMedium,
                                                fontWeight = FontWeight.Bold,
                                                color = MaterialTheme.colorScheme.onSurface
                                            )
                                            Text(
                                                text = "${toPersianDigits(stats.known)}/${toPersianDigits(stats.total)} یاد گرفته",
                                                style = MaterialTheme.typography.labelSmall,
                                                color = MaterialTheme.colorScheme.onSurfaceVariant
                                            )
                                        }
                                        ProgressRing(
                                            percent = ringPercent,
                                            size = 44.dp,
                                            strokeWidth = 4.dp,
                                            trackColor = Color(0xFF94A3B8).copy(alpha = 0.25f),
                                            progressColor = when {
                                                lastQuiz == null -> Color(0xFF94A3B8)
                                                ringPercent >= 80 -> Color(0xFF10B981)
                                                ringPercent >= 50 -> Color(0xFF14B8A6)
                                                else -> Color(0xFFF97316)
                                            },
                                            textColor = MaterialTheme.colorScheme.onSurface
                                        )
                                    }
                                    Spacer(modifier = Modifier.height(8.dp))
                                    HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                                    Spacer(modifier = Modifier.height(6.dp))
                                    CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
                                        Text(
                                            text = preview,
                                            style = MaterialTheme.typography.bodySmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

package com.vocabulary504.app.ui.screens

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
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowForward
import androidx.compose.material.icons.outlined.Check
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material.icons.outlined.DarkMode
import androidx.compose.material.icons.outlined.Favorite
import androidx.compose.material.icons.outlined.FavoriteBorder
import androidx.compose.material.icons.outlined.LightMode
import androidx.compose.material.icons.outlined.PlayArrow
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
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import com.vocabulary504.app.data.ProgressRepository
import com.vocabulary504.app.data.ReviewBoxItem
import com.vocabulary504.app.data.Word
import com.vocabulary504.app.ui.components.SpeechPairButtons
import com.vocabulary504.app.ui.theme.toPersianDigits

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ReviewScreen(
    allWords: List<Word>,
    reviewBox: Map<String, ReviewBoxItem>,
    favorites: Set<String>,
    isDark: Boolean,
    onToggleTheme: () -> Unit,
    onSpeak: (String) -> Unit,
    onSpeakSlow: (String) -> Unit = {},
    onToggleFavorite: (Word) -> Unit,
    onMarkCorrectToday: (Word) -> Unit,
    onRemoveFromBox: (Word) -> Unit,
    onStartReviewQuiz: () -> Unit,
    onStartReviewFlashcards: () -> Unit,
    onSelectWord: (Word) -> Unit,
    onBack: () -> Unit
) {
    val todayKey = remember { ProgressRepository.todayDateKey() }
    val reviewWords = remember(allWords, reviewBox) {
        allWords
            .filter { reviewBox.containsKey(ProgressRepository.wordKey(it.lesson, it.number)) }
            .sortedWith(compareBy({ it.lesson }, { it.number }))
    }

    Scaffold(
        containerColor = Color.Transparent,
        topBar = {
            TopAppBar(
                title = {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Text(
                            text = "جعبه مرور",
                            style = MaterialTheme.typography.titleLarge,
                            fontWeight = FontWeight.ExtraBold,
                            color = Color.White
                        )
                        if (reviewWords.isNotEmpty()) {
                            Box(
                                modifier = Modifier
                                    .clip(CircleShape)
                                    .background(Color(0xFFF97316))
                                    .padding(horizontal = 8.dp, vertical = 2.dp)
                            ) {
                                Text(
                                    text = toPersianDigits(reviewWords.size),
                                    color = Color.White,
                                    style = MaterialTheme.typography.labelSmall,
                                    fontWeight = FontWeight.Bold
                                )
                            }
                        }
                    }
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
                .padding(horizontal = 14.dp)
        ) {
            if (reviewWords.isEmpty()) {
                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = 24.dp),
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
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Text(
                            text = "جعبه مرور شما خالی است",
                            style = MaterialTheme.typography.titleLarge,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            text = "لغاتی که در آزمون‌ها اشتباه پاسخ دهید یا دکمه «نمی‌دانم» را بزنید، به‌طور خودکار اینجا اضافه می‌شوند.",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            textAlign = TextAlign.Center
                        )
                        Button(
                            onClick = onBack,
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF14B8A6))
                        ) {
                            Text("مشاهده درس‌ها")
                        }
                    }
                }
            } else {
                Text(
                    text = "هر لغت پس از ۳ پاسخ درست در ۳ روز مختلف از جعبه خارج می‌شود.",
                    style = MaterialTheme.typography.bodySmall,
                    color = Color.White.copy(alpha = 0.85f),
                    modifier = Modifier.padding(bottom = 10.dp)
                )

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Button(
                        onClick = onStartReviewQuiz,
                        modifier = Modifier.weight(1f),
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF14B8A6))
                    ) {
                        Icon(Icons.Outlined.PlayArrow, contentDescription = null)
                        Text("آزمون جعبه مرور", modifier = Modifier.padding(start = 4.dp))
                    }
                    OutlinedButton(
                        onClick = onStartReviewFlashcards,
                        modifier = Modifier.weight(1f)
                    ) {
                        Icon(Icons.Outlined.Style, contentDescription = null, tint = Color.White)
                        Text("فلش‌کارت", color = Color.White, modifier = Modifier.padding(start = 4.dp))
                    }
                }

                Spacer(modifier = Modifier.height(10.dp))

                LazyColumn(
                    contentPadding = PaddingValues(bottom = 108.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    items(items = reviewWords, key = { "${it.lesson}-${it.number}" }) { entry ->
                        val key = ProgressRepository.wordKey(entry.lesson, entry.number)
                        val boxItem = reviewBox[key]
                        val streakCount = boxItem?.streakDays?.size ?: 0
                        val checkedToday = boxItem?.streakDays?.contains(todayKey) == true
                        val isFav = favorites.contains(key)

                        Card(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { onSelectWord(entry) },
                            shape = RoundedCornerShape(22.dp),
                            colors = CardDefaults.cardColors(
                                containerColor = MaterialTheme.colorScheme.surfaceContainerLow
                            )
                        ) {
                            Column(modifier = Modifier.padding(14.dp)) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.Top
                                ) {
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(
                                            text = "درس ${toPersianDigits(entry.lesson)} · #${toPersianDigits(entry.number)}" +
                                                if (entry.pos.isNotBlank()) " · ${entry.pos}" else "",
                                            style = MaterialTheme.typography.labelSmall,
                                            fontStyle = if (entry.pos.isNotBlank()) FontStyle.Italic else FontStyle.Normal,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                        CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
                                            Text(
                                                text = entry.word,
                                                style = MaterialTheme.typography.titleLarge,
                                                fontWeight = FontWeight.Bold
                                            )
                                        }
                                    }
                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        IconButton(onClick = { onToggleFavorite(entry) }) {
                                            Icon(
                                                imageVector = if (isFav) Icons.Outlined.Favorite else Icons.Outlined.FavoriteBorder,
                                                contentDescription = "علاقه‌مندی",
                                                tint = if (isFav) Color(0xFFF43F5E) else Color(0xFF94A3B8)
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

                                HorizontalDivider(
                                    color = MaterialTheme.colorScheme.outlineVariant,
                                    modifier = Modifier.padding(vertical = 8.dp)
                                )

                                Text(
                                    text = entry.meaningFa,
                                    style = MaterialTheme.typography.bodyLarge
                                )

                                Spacer(modifier = Modifier.height(10.dp))

                                // 3-different-days progress dots
                                Surface(
                                    modifier = Modifier.fillMaxWidth(),
                                    shape = RoundedCornerShape(12.dp),
                                    color = MaterialTheme.colorScheme.surfaceContainer
                                ) {
                                    Row(
                                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Text(
                                            text = if (checkedToday) {
                                                "${toPersianDigits(streakCount)} از ۳ روز (امروز ثبت شد)"
                                            } else {
                                                "${toPersianDigits(streakCount)} از ۳ روز مختلف"
                                            },
                                            style = MaterialTheme.typography.labelSmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                            repeat(3) { idx ->
                                                Box(
                                                    modifier = Modifier
                                                        .size(10.dp)
                                                        .clip(CircleShape)
                                                        .background(
                                                            if (idx < streakCount) Color(0xFF10B981) else Color(0xFFCBD5E1)
                                                        )
                                                )
                                            }
                                        }
                                    }
                                }

                                Spacer(modifier = Modifier.height(8.dp))

                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    OutlinedButton(
                                        enabled = !checkedToday,
                                        onClick = { onMarkCorrectToday(entry) },
                                        modifier = Modifier.weight(1f)
                                    ) {
                                        Icon(Icons.Outlined.Check, contentDescription = null)
                                        Text(
                                            text = if (checkedToday) "امروز مرور شد" else "پاسخ درست امروز",
                                            modifier = Modifier.padding(start = 6.dp)
                                        )
                                    }
                                    IconButton(onClick = { onRemoveFromBox(entry) }) {
                                        Icon(Icons.Outlined.Close, contentDescription = "حذف از جعبه مرور")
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

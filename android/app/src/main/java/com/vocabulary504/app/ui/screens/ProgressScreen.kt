package com.vocabulary504.app.ui.screens

import android.Manifest
import android.app.TimePickerDialog
import android.content.pm.PackageManager
import android.os.Build
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material.icons.outlined.CheckCircle
import androidx.compose.material.icons.outlined.DarkMode
import androidx.compose.material.icons.outlined.Download
import androidx.compose.material.icons.outlined.ErrorOutline
import androidx.compose.material.icons.outlined.Info
import androidx.compose.material.icons.outlined.LightMode
import androidx.compose.material.icons.outlined.LocalFireDepartment
import androidx.compose.material.icons.outlined.NotificationsActive
import androidx.compose.material.icons.outlined.NotificationsOff
import androidx.compose.material.icons.outlined.Remove
import androidx.compose.material.icons.outlined.SettingsBrightness
import androidx.compose.material.icons.outlined.Shield
import androidx.compose.material.icons.outlined.TextFields
import androidx.compose.material.icons.outlined.TrackChanges
import androidx.compose.material.icons.outlined.Upload
import androidx.compose.material3.AlertDialog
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
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.core.content.ContextCompat
import com.vocabulary504.app.data.AppBackup
import com.vocabulary504.app.data.DailyHabitStats
import com.vocabulary504.app.data.LessonGroup
import com.vocabulary504.app.data.LessonQuizScore
import com.vocabulary504.app.data.ProgressRepository
import com.vocabulary504.app.data.ReviewBoxItem
import com.vocabulary504.app.data.Word
import com.vocabulary504.app.ui.theme.ProgressRing
import com.vocabulary504.app.ui.theme.toPersianDigits
import com.vocabulary504.app.util.DailyReminderScheduler

private data class BackupStatusUi(
    val isSuccess: Boolean,
    val message: String
)

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
fun ProgressScreen(
    allWords: List<Word>,
    lessons: List<LessonGroup>,
    viewedWords: Set<String>,
    quizScores: Map<Int, LessonQuizScore>,
    reviewBox: Map<String, ReviewBoxItem>,
    dailyHabit: DailyHabitStats,
    reminderEnabled: Boolean,
    reminderTime: String,
    themeMode: String = "light",
    fontScale: Float = 1f,
    isDark: Boolean,
    onToggleTheme: () -> Unit,
    onUpdateThemeMode: (String) -> Unit = {},
    onUpdateFontScale: (Float) -> Unit = {},
    onUpdateDailyGoal: (Int) -> Unit,
    onUpdateReminder: (Boolean, String) -> Unit,
    onOpenAbout: () -> Unit,
    onOpenReview: () -> Unit,
    onExportBackupJson: () -> String,
    onParseBackupJson: (String) -> Result<AppBackup>,
    onRestoreBackup: (AppBackup) -> Unit
) {
    val context = LocalContext.current
    var backupStatus by remember { mutableStateOf<BackupStatusUi?>(null) }
    var reminderNote by remember { mutableStateOf<String?>(null) }
    var pendingRestore by remember { mutableStateOf<AppBackup?>(null) }

    val notificationPermissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission()
    ) { granted ->
        if (granted) {
            onUpdateReminder(true, reminderTime)
            reminderNote = "یادآور روزانه برای ساعت ${toPersianDigits(reminderTime)} فعال شد."
        } else {
            onUpdateReminder(false, reminderTime)
            reminderNote = "برای ارسال اعلان روزانه، مجوز اعلان را در تنظیمات گوشی فعال کنید."
        }
    }

    val exportLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.CreateDocument("application/json")
    ) { uri ->
        if (uri == null) return@rememberLauncherForActivityResult
        runCatching {
            val payload = onExportBackupJson()
            context.contentResolver.openOutputStream(uri)?.use { stream ->
                stream.write(payload.toByteArray(Charsets.UTF_8))
                stream.flush()
            } ?: error("باز کردن فایل انتخاب‌شده ممکن نشد.")
        }.onSuccess {
            backupStatus = BackupStatusUi(
                isSuccess = true,
                message = "فایل پشتیبان با موفقیت ذخیره شد."
            )
        }.onFailure {
            backupStatus = BackupStatusUi(
                isSuccess = false,
                message = "خطا در ذخیره فایل پشتیبان. دوباره تلاش کنید."
            )
        }
    }

    val importLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.OpenDocument()
    ) { uri ->
        if (uri == null) return@rememberLauncherForActivityResult
        val rawText = runCatching {
            context.contentResolver.openInputStream(uri)?.bufferedReader(Charsets.UTF_8)?.use {
                it.readText()
            } ?: error("خواندن فایل انتخاب‌شده ممکن نشد.")
        }.getOrElse {
            backupStatus = BackupStatusUi(
                isSuccess = false,
                message = "خواندن فایل انتخاب‌شده ممکن نشد."
            )
            return@rememberLauncherForActivityResult
        }

        onParseBackupJson(rawText)
            .onSuccess { parsed ->
                backupStatus = null
                pendingRestore = parsed
            }
            .onFailure { error ->
                pendingRestore = null
                backupStatus = BackupStatusUi(
                    isSuccess = false,
                    message = error.message ?: "فایل پشتیبان معتبر نیست."
                )
            }
    }

    val readWordsCount = remember(allWords, viewedWords) {
        allWords.count { viewedWords.contains(ProgressRepository.wordKey(it.lesson, it.number)) }
    }
    val readLessonsCount = remember(lessons, viewedWords) {
        lessons.count { group ->
            group.words.isNotEmpty() && group.words.all {
                viewedWords.contains(ProgressRepository.wordKey(it.lesson, it.number))
            }
        }
    }
    val avgQuizPercent = remember(quizScores) {
        if (quizScores.isEmpty()) 0
        else quizScores.values.sumOf { it.percent } / quizScores.size
    }
    val reviewCount = reviewBox.size

    Scaffold(
        containerColor = Color.Transparent,
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        text = "پیشرفت من",
                        style = MaterialTheme.typography.titleLarge,
                        fontWeight = FontWeight.ExtraBold,
                        color = Color.White
                    )
                },
                navigationIcon = {
                    IconButton(onClick = onOpenAbout) {
                        Surface(
                            shape = CircleShape,
                            color = Color.White
                        ) {
                            Icon(
                                imageVector = Icons.Outlined.Info,
                                contentDescription = "درباره نرم‌افزار",
                                tint = Color(0xFF1D5BBF),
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
                .padding(start = 16.dp, end = 16.dp, top = 16.dp, bottom = 110.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(30.dp),
                colors = CardDefaults.cardColors(
                    containerColor = MaterialTheme.colorScheme.surfaceContainerLow
                ),
                elevation = CardDefaults.cardElevation(defaultElevation = 5.dp)
            ) {
                Column(modifier = Modifier.padding(horizontal = 22.dp, vertical = 24.dp)) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 14.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "لغات خوانده‌شده:",
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.Bold
                            )
                            Text(
                                text = "جزئیات یا فلش‌کارت آن‌ها باز شده",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        Text(
                            text = "${toPersianDigits(readWordsCount)} از ${toPersianDigits(allWords.size)} لغت",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.ExtraBold,
                            color = MaterialTheme.colorScheme.primary
                        )
                    }

                    HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)

                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 14.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "درس‌های خوانده‌شده:",
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.Bold
                            )
                            Text(
                                text = "تمام لغات درس دیده شده‌اند",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        Text(
                            text = "${toPersianDigits(readLessonsCount)} از ${toPersianDigits(lessons.size)} درس",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.ExtraBold,
                            color = MaterialTheme.colorScheme.primary
                        )
                    }

                    HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)

                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 18.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "نمودار پیشرفت شما در آزمون‌ها:",
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.Bold
                            )
                            Text(
                                text = if (quizScores.isEmpty()) {
                                    "هنوز آزمونی ثبت نشده است"
                                } else {
                                    "میانگین ${toPersianDigits(quizScores.size)} آزمون"
                                },
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        ProgressRing(
                            percent = avgQuizPercent,
                            size = 80.dp,
                            strokeWidth = 7.dp,
                            trackColor = Color(0xFF94A3B8).copy(alpha = 0.25f),
                            progressColor = when {
                                quizScores.isEmpty() -> Color(0xFF94A3B8)
                                avgQuizPercent >= 80 -> Color(0xFF10B981)
                                avgQuizPercent >= 50 -> Color(0xFF14B8A6)
                                else -> Color(0xFFF97316)
                            },
                            textColor = MaterialTheme.colorScheme.onSurface
                        )
                    }

                    HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)

                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { onOpenReview() }
                            .padding(vertical = 14.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "لغات در جعبه مرور:",
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.Bold
                            )
                            Text(
                                text = "برای مشاهده جعبه مرور لمس کنید",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        Text(
                            text = "${toPersianDigits(reviewCount)} لغت",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.ExtraBold,
                            color = if (reviewCount > 0) Color(0xFFEA580C) else Color(0xFF059669)
                        )
                    }
                }
            }

            // Daily Habit & Reminder Card (Stage 3)
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(30.dp),
                colors = CardDefaults.cardColors(
                    containerColor = MaterialTheme.colorScheme.surfaceContainerLow
                ),
                elevation = CardDefaults.cardElevation(defaultElevation = 5.dp)
            ) {
                Column(modifier = Modifier.padding(horizontal = 22.dp, vertical = 22.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.Top
                    ) {
                        Row(
                            modifier = Modifier.weight(1f),
                            verticalAlignment = Alignment.Top,
                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(44.dp)
                                    .clip(RoundedCornerShape(14.dp))
                                    .background(Color(0xFF14B8A6).copy(alpha = 0.14f)),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(
                                    imageVector = Icons.Outlined.TrackChanges,
                                    contentDescription = null,
                                    tint = Color(0xFF0D9488)
                                )
                            }
                            Column {
                                Text(
                                    text = "عادت روزانه و یادآور",
                                    style = MaterialTheme.typography.titleMedium,
                                    fontWeight = FontWeight.ExtraBold
                                )
                                Text(
                                    text = "امروز ${toPersianDigits(dailyHabit.todayCount)} از ${toPersianDigits(dailyHabit.dailyGoal)} لغت تمرین شده است.",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }

                        Surface(
                            shape = RoundedCornerShape(50),
                            color = if (dailyHabit.currentStreak > 0) {
                                Color(0xFFF97316).copy(alpha = 0.14f)
                            } else {
                                MaterialTheme.colorScheme.surfaceContainer
                            }
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                Icon(
                                    imageVector = Icons.Outlined.LocalFireDepartment,
                                    contentDescription = null,
                                    tint = if (dailyHabit.currentStreak > 0) Color(0xFFEA580C) else MaterialTheme.colorScheme.onSurfaceVariant,
                                    modifier = Modifier.size(16.dp)
                                )
                                Text(
                                    text = "${toPersianDigits(dailyHabit.currentStreak)} روز",
                                    style = MaterialTheme.typography.labelSmall,
                                    fontWeight = FontWeight.ExtraBold,
                                    color = if (dailyHabit.currentStreak > 0) Color(0xFFEA580C) else MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(14.dp))

                    LinearProgressIndicator(
                        progress = { dailyHabit.progressPercent / 100f },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(10.dp)
                            .clip(RoundedCornerShape(8.dp)),
                        color = if (dailyHabit.goalReachedToday) Color(0xFF10B981) else Color(0xFF14B8A6),
                        trackColor = MaterialTheme.colorScheme.surfaceContainer
                    )

                    Spacer(modifier = Modifier.height(8.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = if (dailyHabit.goalReachedToday) {
                                "آفرین! هدف امروز کامل شد."
                            } else {
                                "${toPersianDigits((dailyHabit.dailyGoal - dailyHabit.todayCount).coerceAtLeast(0))} لغت تا تکمیل هدف"
                            },
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.Bold,
                            color = if (dailyHabit.goalReachedToday) Color(0xFF059669) else MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Text(
                            text = "بهترین زنجیره: ${toPersianDigits(dailyHabit.longestStreak)} روز",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }

                    HorizontalDivider(
                        modifier = Modifier.padding(vertical = 16.dp),
                        color = MaterialTheme.colorScheme.outlineVariant
                    )

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "هدف روزانه (تعداد لغت)",
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.Bold
                        )
                        Surface(
                            shape = RoundedCornerShape(14.dp),
                            color = MaterialTheme.colorScheme.surfaceContainer
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                modifier = Modifier.padding(horizontal = 4.dp, vertical = 2.dp)
                            ) {
                                IconButton(
                                    onClick = { onUpdateDailyGoal(dailyHabit.dailyGoal - 5) },
                                    enabled = dailyHabit.dailyGoal > ProgressRepository.MIN_DAILY_GOAL,
                                    modifier = Modifier.size(34.dp)
                                ) {
                                    Icon(Icons.Outlined.Remove, contentDescription = "کاهش هدف")
                                }
                                Text(
                                    text = toPersianDigits(dailyHabit.dailyGoal),
                                    style = MaterialTheme.typography.titleSmall,
                                    fontWeight = FontWeight.ExtraBold,
                                    color = MaterialTheme.colorScheme.primary,
                                    modifier = Modifier.padding(horizontal = 8.dp)
                                )
                                IconButton(
                                    onClick = { onUpdateDailyGoal(dailyHabit.dailyGoal + 5) },
                                    enabled = dailyHabit.dailyGoal < ProgressRepository.MAX_DAILY_GOAL,
                                    modifier = Modifier.size(34.dp)
                                ) {
                                    Icon(Icons.Outlined.Add, contentDescription = "افزایش هدف")
                                }
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        listOf(5, 10, 15, 20, 30).forEach { preset ->
                            val selected = dailyHabit.dailyGoal == preset
                            Surface(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(50))
                                    .clickable { onUpdateDailyGoal(preset) },
                                shape = RoundedCornerShape(50),
                                color = if (selected) {
                                    Color(0xFF14B8A6)
                                } else {
                                    MaterialTheme.colorScheme.surfaceContainer
                                }
                            ) {
                                Text(
                                    text = "${toPersianDigits(preset)} لغت",
                                    style = MaterialTheme.typography.labelMedium,
                                    fontWeight = FontWeight.Bold,
                                    color = if (selected) Color.White else MaterialTheme.colorScheme.onSurfaceVariant,
                                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp)
                                )
                            }
                        }
                    }

                    HorizontalDivider(
                        modifier = Modifier.padding(vertical = 16.dp),
                        color = MaterialTheme.colorScheme.outlineVariant
                    )

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            modifier = Modifier.weight(1f)
                        ) {
                            Icon(
                                imageVector = if (reminderEnabled) {
                                    Icons.Outlined.NotificationsActive
                                } else {
                                    Icons.Outlined.NotificationsOff
                                },
                                contentDescription = null,
                                tint = if (reminderEnabled) {
                                    MaterialTheme.colorScheme.primary
                                } else {
                                    MaterialTheme.colorScheme.onSurfaceVariant
                                }
                            )
                            Column {
                                Text(
                                    text = "یادآور روزانه",
                                    style = MaterialTheme.typography.titleSmall,
                                    fontWeight = FontWeight.Bold
                                )
                                Text(
                                    text = if (reminderEnabled) {
                                        "فعال در ساعت ${toPersianDigits(reminderTime)}"
                                    } else {
                                        "غیرفعال"
                                    },
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }

                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            OutlinedButton(
                                onClick = {
                                    val (curHour, curMin) = DailyReminderScheduler.parseTime(reminderTime)
                                    TimePickerDialog(
                                        context,
                                        { _, selectedHour, selectedMinute ->
                                            val formatted = DailyReminderScheduler.formatTime(selectedHour, selectedMinute)
                                            onUpdateReminder(reminderEnabled, formatted)
                                            if (reminderEnabled) {
                                                reminderNote = "ساعت یادآور به ${toPersianDigits(formatted)} تغییر کرد."
                                            }
                                        },
                                        curHour,
                                        curMin,
                                        true
                                    ).show()
                                },
                                shape = RoundedCornerShape(12.dp)
                            ) {
                                Text(
                                    text = toPersianDigits(reminderTime),
                                    style = MaterialTheme.typography.labelLarge,
                                    fontWeight = FontWeight.Bold
                                )
                            }

                            Switch(
                                checked = reminderEnabled,
                                onCheckedChange = { shouldEnable ->
                                    if (!shouldEnable) {
                                        onUpdateReminder(false, reminderTime)
                                        reminderNote = "یادآور روزانه غیرفعال شد."
                                    } else if (
                                        Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
                                        ContextCompat.checkSelfPermission(
                                            context,
                                            Manifest.permission.POST_NOTIFICATIONS
                                        ) != PackageManager.PERMISSION_GRANTED
                                    ) {
                                        notificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
                                    } else {
                                        onUpdateReminder(true, reminderTime)
                                        reminderNote = "یادآور روزانه برای ساعت ${toPersianDigits(reminderTime)} فعال شد."
                                    }
                                }
                            )
                        }
                    }

                    val note = reminderNote
                    if (note != null) {
                        Spacer(modifier = Modifier.height(10.dp))
                        Text(
                            text = note,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }

            // Personalization Card (Stage 5: Theme & Font Size)
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(30.dp),
                colors = CardDefaults.cardColors(
                    containerColor = MaterialTheme.colorScheme.surfaceContainerLow
                ),
                elevation = CardDefaults.cardElevation(defaultElevation = 5.dp)
            ) {
                Column(modifier = Modifier.padding(horizontal = 22.dp, vertical = 22.dp)) {
                    Row(
                        verticalAlignment = Alignment.Top,
                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .size(44.dp)
                                .clip(RoundedCornerShape(14.dp))
                                .background(Color(0xFFF97316).copy(alpha = 0.14f)),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = Icons.Outlined.TextFields,
                                contentDescription = null,
                                tint = Color(0xFFEA580C)
                            )
                        }
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "شخصی‌سازی نمایش",
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.ExtraBold
                            )
                            Text(
                                text = "پوسته و اندازه فونت دلخواه خود را برای مطالعه راحت‌تر انتخاب کنید.",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }

                    HorizontalDivider(
                        modifier = Modifier.padding(vertical = 16.dp),
                        color = MaterialTheme.colorScheme.outlineVariant
                    )

                    Text(
                        text = "پوسته برنامه",
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold
                    )
                    Spacer(modifier = Modifier.height(10.dp))
                    Surface(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(16.dp),
                        color = MaterialTheme.colorScheme.surfaceContainer
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(4.dp),
                            horizontalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            val themeChoices = listOf(
                                Triple("light", "روشن", Icons.Outlined.LightMode),
                                Triple("dark", "تیره", Icons.Outlined.DarkMode),
                                Triple("system", "سیستم", Icons.Outlined.SettingsBrightness)
                            )
                            themeChoices.forEach { (id, label, icon) ->
                                val active = themeMode == id
                                Surface(
                                    modifier = Modifier
                                        .weight(1f)
                                        .clip(RoundedCornerShape(12.dp))
                                        .clickable { onUpdateThemeMode(id) },
                                    shape = RoundedCornerShape(12.dp),
                                    color = if (active) Color(0xFF1D5BBF) else Color.Transparent
                                ) {
                                    Row(
                                        modifier = Modifier.padding(vertical = 9.dp, horizontal = 6.dp),
                                        horizontalArrangement = Arrangement.Center,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Icon(
                                            imageVector = icon,
                                            contentDescription = null,
                                            tint = if (active) Color.White else MaterialTheme.colorScheme.onSurfaceVariant,
                                            modifier = Modifier.size(16.dp)
                                        )
                                        Spacer(modifier = Modifier.width(4.dp))
                                        Text(
                                            text = label,
                                            style = MaterialTheme.typography.labelMedium,
                                            fontWeight = FontWeight.Bold,
                                            color = if (active) Color.White else MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                }
                            }
                        }
                    }

                    HorizontalDivider(
                        modifier = Modifier.padding(vertical = 16.dp),
                        color = MaterialTheme.colorScheme.outlineVariant
                    )

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "اندازه فونت",
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            text = "${toPersianDigits((fontScale * 100).toInt())}%",
                            style = MaterialTheme.typography.labelLarge,
                            fontWeight = FontWeight.ExtraBold,
                            color = MaterialTheme.colorScheme.primary
                        )
                    }
                    Spacer(modifier = Modifier.height(10.dp))
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        listOf(
                            0.9f to "کوچک",
                            1.0f to "عادی",
                            1.15f to "بزرگ",
                            1.3f to "خیلی بزرگ"
                        ).forEach { (scale, label) ->
                            val active = kotlin.math.abs(fontScale - scale) < 0.04f
                            Surface(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(50))
                                    .clickable { onUpdateFontScale(scale) },
                                shape = RoundedCornerShape(50),
                                color = if (active) Color(0xFF14B8A6) else MaterialTheme.colorScheme.surfaceContainer
                            ) {
                                Text(
                                    text = label,
                                    style = MaterialTheme.typography.labelMedium,
                                    fontWeight = FontWeight.Bold,
                                    color = if (active) Color.White else MaterialTheme.colorScheme.onSurfaceVariant,
                                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp)
                                )
                            }
                        }
                    }
                    Spacer(modifier = Modifier.height(12.dp))
                    Surface(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(14.dp),
                        color = MaterialTheme.colorScheme.surfaceContainer
                    ) {
                        Text(
                            text = "Abandon · نمونه نمایش متن",
                            style = MaterialTheme.typography.bodyMedium,
                            fontWeight = FontWeight.Bold,
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp)
                        )
                    }
                }
            }

            // Backup & Restore Card (Stage 1: Data safety)
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(30.dp),
                colors = CardDefaults.cardColors(
                    containerColor = MaterialTheme.colorScheme.surfaceContainerLow
                ),
                elevation = CardDefaults.cardElevation(defaultElevation = 5.dp)
            ) {
                Column(modifier = Modifier.padding(horizontal = 22.dp, vertical = 22.dp)) {
                    Row(
                        verticalAlignment = Alignment.Top,
                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .size(44.dp)
                                .clip(RoundedCornerShape(14.dp))
                                .background(Color(0xFF1D5BBF).copy(alpha = 0.12f)),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = Icons.Outlined.Shield,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.primary
                            )
                        }
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "پشتیبان‌گیری و بازیابی",
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.ExtraBold
                            )
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(
                                text = "تمام پیشرفت‌ها، علاقه‌مندی‌ها، جعبه مرور، یادداشت‌ها و تنظیمات در یک فایل JSON ذخیره و بازیابی می‌شوند.",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(16.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Button(
                            onClick = {
                                val fileName = "vocabulary504-backup-${ProgressRepository.todayDateKey()}.json"
                                exportLauncher.launch(fileName)
                            },
                            modifier = Modifier
                                .weight(1f)
                                .height(48.dp),
                            shape = RoundedCornerShape(16.dp),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = Color(0xFF1D5BBF),
                                contentColor = Color.White
                            )
                        ) {
                            Icon(
                                imageVector = Icons.Outlined.Download,
                                contentDescription = null,
                                modifier = Modifier.size(18.dp)
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(
                                text = "ذخیره پشتیبان",
                                style = MaterialTheme.typography.labelLarge,
                                fontWeight = FontWeight.Bold
                            )
                        }

                        OutlinedButton(
                            onClick = {
                                backupStatus = null
                                importLauncher.launch(arrayOf("application/json", "text/plain", "*/*"))
                            },
                            modifier = Modifier
                                .weight(1f)
                                .height(48.dp),
                            shape = RoundedCornerShape(16.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Outlined.Upload,
                                contentDescription = null,
                                modifier = Modifier.size(18.dp)
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(
                                text = "بازیابی فایل",
                                style = MaterialTheme.typography.labelLarge,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }

                    val status = backupStatus
                    if (status != null) {
                        Spacer(modifier = Modifier.height(14.dp))
                        val bgColor = when {
                            status.isSuccess && isDark -> Color(0xFF064E3B).copy(alpha = 0.55f)
                            status.isSuccess -> Color(0xFFECFDF5)
                            isDark -> Color(0xFF7F1D1D).copy(alpha = 0.5f)
                            else -> Color(0xFFFEF2F2)
                        }
                        val fgColor = when {
                            status.isSuccess && isDark -> Color(0xFF6EE7B7)
                            status.isSuccess -> Color(0xFF047857)
                            isDark -> Color(0xFFFCA5A5)
                            else -> Color(0xFFB91C1C)
                        }
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(14.dp))
                                .background(bgColor)
                                .padding(horizontal = 14.dp, vertical = 12.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Icon(
                                imageVector = if (status.isSuccess) {
                                    Icons.Outlined.CheckCircle
                                } else {
                                    Icons.Outlined.ErrorOutline
                                },
                                contentDescription = null,
                                tint = fgColor,
                                modifier = Modifier.size(18.dp)
                            )
                            Text(
                                text = status.message,
                                style = MaterialTheme.typography.bodySmall,
                                fontWeight = FontWeight.SemiBold,
                                color = fgColor
                            )
                        }
                    }
                }
            }
        }
    }

    val restoreCandidate = pendingRestore
    if (restoreCandidate != null) {
        AlertDialog(
            onDismissRequest = { pendingRestore = null },
            title = {
                Text(
                    text = "تأیید بازیابی اطلاعات",
                    fontWeight = FontWeight.ExtraBold
                )
            },
            text = {
                Text(
                    text = "آیا داده‌های فعلی با فایل پشتیبان جایگزین شوند؟\n" +
                        "شامل ${toPersianDigits(restoreCandidate.progress.size)} وضعیت لغت، " +
                        "${toPersianDigits(restoreCandidate.favorites.size)} علاقه‌مندی، " +
                        "${toPersianDigits(restoreCandidate.quizScores.size)} آزمون، " +
                        "${toPersianDigits(restoreCandidate.reviewBox.size)} لغت در جعبه مرور و " +
                        "${toPersianDigits(restoreCandidate.notes.size)} یادداشت.",
                    style = MaterialTheme.typography.bodyMedium
                )
            },
            confirmButton = {
                Button(
                    onClick = {
                        onRestoreBackup(restoreCandidate)
                        pendingRestore = null
                        backupStatus = BackupStatusUi(
                            isSuccess = true,
                            message = "بازیابی با موفقیت انجام شد."
                        )
                    },
                    colors = ButtonDefaults.buttonColors(
                        containerColor = Color(0xFFEA580C),
                        contentColor = Color.White
                    )
                ) {
                    Text(text = "تأیید و بازیابی", fontWeight = FontWeight.Bold)
                }
            },
            dismissButton = {
                TextButton(onClick = { pendingRestore = null }) {
                    Text(text = "انصراف")
                }
            }
        )
    }
}


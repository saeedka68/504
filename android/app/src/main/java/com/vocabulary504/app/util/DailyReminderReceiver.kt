package com.vocabulary504.app.util

import android.Manifest
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import com.vocabulary504.app.MainActivity
import com.vocabulary504.app.data.ProgressRepository
import com.vocabulary504.app.ui.theme.toPersianDigits

class DailyReminderReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val repo = ProgressRepository(context.applicationContext)
        val settings = repo.loadSettings()
        if (settings.reminderEnabled != true) return

        val dailyGoal = (settings.dailyGoal ?: ProgressRepository.DEFAULT_DAILY_GOAL)
            .coerceIn(ProgressRepository.MIN_DAILY_GOAL, ProgressRepository.MAX_DAILY_GOAL)
        val todayCount = repo.loadDailyActivity()[ProgressRepository.todayDateKey()]?.size ?: 0
        val remaining = (dailyGoal - todayCount).coerceAtLeast(0)

        DailyReminderScheduler.ensureChannel(context)

        val canNotify = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED
        } else {
            true
        }

        if (canNotify) {
            val openAppIntent = Intent(context.applicationContext, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            }
            val contentIntent = PendingIntent.getActivity(
                context.applicationContext,
                5042,
                openAppIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )

            val bodyText = if (remaining > 0) {
                "وقت تمرین امروز است! ${toPersianDigits(remaining)} لغت تا تکمیل هدف روزانه (${toPersianDigits(dailyGoal)} لغت) باقی مانده."
            } else {
                "آفرین! هدف روزانه امروز را کامل کرده‌اید. برای تثبیت یادگیری مرور کوتاهی داشته باشید."
            }

            val notification = NotificationCompat.Builder(context, DailyReminderScheduler.CHANNEL_ID)
                .setSmallIcon(android.R.drawable.ic_popup_reminder)
                .setContentTitle("یادآور روزانه لغات ۵۰۴")
                .setContentText(bodyText)
                .setStyle(NotificationCompat.BigTextStyle().bigText(bodyText))
                .setPriority(NotificationCompat.PRIORITY_DEFAULT)
                .setContentIntent(contentIntent)
                .setAutoCancel(true)
                .build()

            runCatching {
                NotificationManagerCompat.from(context).notify(NOTIFICATION_ID, notification)
            }
        }

        // Schedule the next day's reminder automatically
        DailyReminderScheduler.schedule(context, settings.reminderTime)
    }

    companion object {
        private const val NOTIFICATION_ID = 5040
    }
}

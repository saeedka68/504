package com.vocabulary504.app.util

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import com.vocabulary504.app.data.ProgressRepository

class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val action = intent.action ?: return
        if (
            action == Intent.ACTION_BOOT_COMPLETED ||
            action == Intent.ACTION_TIME_CHANGED ||
            action == Intent.ACTION_TIMEZONE_CHANGED
        ) {
            val settings = ProgressRepository(context.applicationContext).loadSettings()
            if (settings.reminderEnabled == true) {
                DailyReminderScheduler.schedule(context, settings.reminderTime)
            }
        }
    }
}

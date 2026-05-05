package com.arise.app

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class NotificationReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        when (intent.action) {
            Intent.ACTION_BOOT_COMPLETED -> {
                // Start app services on boot
            }
            "android.intent.action.QUICKBOOT_POWERON" -> {
                // Handle quick boot
            }
        }
    }
}
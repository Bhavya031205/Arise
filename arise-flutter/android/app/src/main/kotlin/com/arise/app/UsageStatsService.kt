package com.arise.app

import android.app.Service
import android.app.usage.UsageStatsManager
import android.content.Intent
import android.os.IBinder

class UsageStatsService : Service() {
    override fun onBind(intent: Intent?): IBinder? = null
    
    fun getUsageStats(startTime: Long, endTime: Long): List<UsageStatsManager.UsageStats> {
        val usm = getSystemService(USAGE_STATS_SERVICE) as UsageStatsManager
        return usm.queryUsageStats(UsageStatsManager.INTERVAL_DAILY, startTime, endTime)
    }
}
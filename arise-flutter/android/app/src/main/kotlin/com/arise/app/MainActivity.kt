package com.arise.app

import android.app.AppOpsManager
import android.app.usage.UsageStatsManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Process
import android.provider.Settings
import android.telephony.SmsManager
import android.widget.Toast
import androidx.annotation.NonNull
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel
import java.util.*

class MainActivity : FlutterActivity() {
    private val CHANNEL = "com.arise.app/native"
    private val USAGE_STATS_CHANNEL = "com.arise.app/usage_stats"

    override fun configureFlutterEngine(@NonNull flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)
        
        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, CHANNEL).setMethodCallHandler { call, result ->
            when (call.method) {
                "makeCall" -> {
                    val phoneNumber = call.argument<String>("phoneNumber")
                    if (phoneNumber != null) {
                        makeCall(phoneNumber)
                        result.success(true)
                    } else {
                        result.error("INVALID_ARGS", "Phone number required", null)
                    }
                }
                "sendSms" -> {
                    val phoneNumber = call.argument<String>("phoneNumber")
                    val message = call.argument<String>("message")
                    if (phoneNumber != null && message != null) {
                        sendSms(phoneNumber, message)
                        result.success(true)
                    } else {
                        result.error("INVALID_ARGS", "Phone number and message required", null)
                    }
                }
                "checkUsageStatsPermission" -> {
                    result.success(hasUsageStatsPermission())
                }
                "requestUsageStatsPermission" -> {
                    requestUsageStatsPermission()
                    result.success(true)
                }
                "getAppUsageStats" -> {
                    val packageName = call.argument<String>("packageName")
                    val startTime = call.argument<Long>("startTime")
                    val endTime = call.argument<Long>("endTime")
                    if (packageName != null && startTime != null && endTime != null) {
                        val stats = getAppUsageStats(packageName, startTime, endTime)
                        result.success(stats)
                    } else {
                        result.error("INVALID_ARGS", "packageName, startTime, endTime required", null)
                    }
                }
                "showOverlay" -> {
                    val message = call.argument<String>("message")
                    if (message != null) {
                        showOverlay(message)
                        result.success(true)
                    } else {
                        result.error("INVALID_ARGS", "Message required", null)
                    }
                }
                "getInstalledApps" -> {
                    val apps = getInstalledApps()
                    result.success(apps)
                }
                "openAppSettings" -> {
                    openAppSettings()
                    result.success(true)
                }
                "getDeviceInfo" -> {
                    val info = getDeviceInfo()
                    result.success(info)
                }
                else -> result.notImplemented()
            }
        }
        
        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, USAGE_STATS_CHANNEL).setMethodCallHandler { call, result ->
            when (call.method) {
                "getTotalUsage" -> {
                    val startTime = call.argument<Long>("startTime") ?: System.currentTimeMillis() - 86400000
                    val endTime = call.argument<Long>("endTime") ?: System.currentTimeMillis()
                    val usage = getTotalUsageForApps(startTime, endTime)
                    result.success(usage)
                }
                "getAppUsageByName" -> {
                    val appName = call.argument<String>("appName") ?: ""
                    val startTime = call.argument<Long>("startTime") ?: System.currentTimeMillis() - 86400000
                    val endTime = call.argument<Long>("endTime") ?: System.currentTimeMillis()
                    val usage = getUsageByAppName(appName, startTime, endTime)
                    result.success(usage)
                }
                else -> result.notImplemented()
            }
        }
    }
    
    private fun makeCall(phoneNumber: String) {
        try {
            val intent = Intent(Intent.ACTION_DIAL)
            intent.data = Uri.parse("tel:$phoneNumber")
            startActivity(intent)
        } catch (e: Exception) {
            Toast.makeText(this, "Cannot make call: ${e.message}", Toast.LENGTH_SHORT).show()
        }
    }
    
    private fun sendSms(phoneNumber: String, message: String) {
        try {
            val smsManager = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                smsManager.createForSubscriptionId(SmsManager.getDefaultSmsSubscriptionId())
            } else {
                @Suppress("DEPRECATION")
                SmsManager.getDefault()
            }
            smsManager.sendTextMessage(phoneNumber, null, message, null, null)
            Toast.makeText(this, "SMS sent", Toast.LENGTH_SHORT).show()
        } catch (e: Exception) {
            Toast.makeText(this, "Cannot send SMS: ${e.message}", Toast.LENGTH_SHORT).show()
        }
    }
    
    private fun hasUsageStatsPermission(): Boolean {
        val appOps = getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
        val mode = appOps.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), packageName)
        return mode == AppOpsManager.MODE_ALLOWED
    }
    
    private fun requestUsageStatsPermission() {
        val intent = Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS)
        startActivity(intent)
    }
    
    private fun getAppUsageStats(packageName: String, startTime: Long, endTime: Long): Map<String, Any>? {
        if (!hasUsageStatsPermission()) return null
        
        val usageStatsManager = getSystemService(Context.USAGE_STATS_SERVICE) as UsageStatsManager
        val usageStats = usageStatsManager.queryUsageStats(UsageStatsManager.INTERVAL_DAILY, startTime, endTime)
        
        val appStats = usageStats.find { it.packageName == packageName }
        return if (appStats != null) {
            mapOf(
                "packageName" to appStats.packageName,
                "totalTimeInForeground" to appStats.totalTimeInForeground,
                "lastTimeUsed" to appStats.lastTimeUsed
            )
        } else null
    }
    
    private fun getTotalUsageForApps(startTime: Long, endTime: Long): List<Map<String, Any>> {
        if (!hasUsageStatsPermission()) return emptyList()
        
        val usageStatsManager = getSystemService(Context.USAGE_STATS_SERVICE) as UsageStatsManager
        val usageStats = usageStatsManager.queryUsageStats(UsageStatsManager.INTERVAL_DAILY, startTime, endTime)
        
        return usageStats
            .filter { it.totalTimeInForeground > 0 }
            .sortedByDescending { it.totalTimeInForeground }
            .take(20)
            .map { stat ->
                mapOf(
                    "packageName" to stat.packageName,
                    "appName" to getAppName(stat.packageName),
                    "totalTimeInForeground" to stat.totalTimeInForeground,
                    "lastTimeUsed" to stat.lastTimeUsed
                )
            }
    }
    
    private fun getUsageByAppName(appName: String, startTime: Long, endTime: Long): Map<String, Any>? {
        val apps = getTotalUsageForApps(startTime, endTime)
        return apps.find { (it["appName"] as String).contains(appName, ignoreCase = true) }
    }
    
    private fun getAppName(packageName: String): String {
        return try {
            val pm = packageManager
            val ai = pm.getApplicationInfo(packageName, 0)
            pm.getApplicationLabel(ai).toString()
        } catch (e: Exception) {
            packageName
        }
    }
    
    private fun showOverlay(message: String) {
        if (!Settings.canDrawOverlays(this)) {
            val intent = Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:$packageName"))
            startActivity(intent)
            return
        }
        
        val intent = Intent(this, OverlayActivity::class.java)
        intent.putExtra("message", message)
        startActivity(intent)
    }
    
    private fun getInstalledApps(): List<Map<String, String>> {
        val pm = packageManager
        val packages = pm.getInstalledApplications(PackageManager.GET_META_DATA)
        
        return packages
            .filter { pm.getLaunchIntentForPackage(it.packageName) != null }
            .map { app ->
                mapOf(
                    "packageName" to app.packageName,
                    "appName" to pm.getApplicationLabel(app).toString()
                )
            }
            .sortedBy { it["appName"] }
    }
    
    private fun openAppSettings() {
        val intent = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:$packageName"))
        startActivity(intent)
    }
    
    private fun getDeviceInfo(): Map<String, Any> {
        return mapOf(
            "model" to Build.MODEL,
            "manufacturer" to Build.MANUFACTURER,
            "androidVersion" to Build.VERSION.RELEASE,
            "sdkVersion" to Build.VERSION.SDK_INT,
            "device" to Build.DEVICE
        )
    }
}
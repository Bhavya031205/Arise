package com.arise.app

import android.app.Activity
import android.content.Intent
import android.os.Bundle
import android.view.WindowManager

class OverlayActivity : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        
        window.addFlags(
            WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON or
            WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or
            WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON
        )
        
        val message = intent.getStringExtra("message") ?: "Complete a quest to unlock!"
        
        setContentView(R.layout.overlay_layout)
        
        findViewById<android.widget.Button>(R.id.btnCompleteQuest)?.setOnClickListener {
            val intent = Intent(this, MainActivity::class.java)
            intent.flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            startActivity(intent)
            finish()
        }
        
        findViewById<android.widget.Button>(R.id.btnDismiss)?.setOnClickListener {
            finish()
        }
    }
}
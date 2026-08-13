package com.haiyaku.beach

import android.os.Build
import android.view.HapticFeedbackConstants
import android.webkit.JavascriptInterface

class JsBridge(private val activity: MainActivity) {
    @JavascriptInterface
    fun haptic() {
        activity.runOnUiThread {
            val view = activity.window?.decorView ?: return@runOnUiThread
            val kind = if (Build.VERSION.SDK_INT >= 30) {
                HapticFeedbackConstants.CONFIRM
            } else {
                HapticFeedbackConstants.KEYBOARD_TAP
            }
            view.performHapticFeedback(kind)
        }
    }
}

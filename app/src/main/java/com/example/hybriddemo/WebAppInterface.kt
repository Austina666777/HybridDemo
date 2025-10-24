// #file: app/src/main/java/com/example/hybriddemo/WebAppInterface.kt
package com.example.hybriddemo

import android.content.Context
import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.widget.Toast

// #file: app/src/main/java/com/example/hybriddemo/WebAppInterface.kt
class WebAppInterface(private val context: Context, private val webView: WebView) {

    @JavascriptInterface
    fun callNativeMethod(name: String, options: String, callbackId: Int) {
        when (name) {
            "showToast" -> {
                showToast(options, callbackId)
            }
            "vibrate" -> {
                vibrate(callbackId)
            }
            else -> {
                callbackToWeb(callbackId, "{\"error\": 1, \"errorMessage\": \"unimplemented call\"}")
            }
        }
    }

    private fun showToast(options: String, callbackId: Int) {
        try {
            // 解析options JSON
            val content = parseJsonField(options, "content") ?: "默认消息"
            Toast.makeText(context, content, Toast.LENGTH_SHORT).show()
            callbackToWeb(callbackId, "{\"success\": true}")
        } catch (e: Exception) {
            callbackToWeb(callbackId, "{\"error\": 1, \"errorMessage\": \"JSON解析失败\"}")
        }
    }

    private fun vibrate(callbackId: Int) {
        try {
            val vibrator = context.getSystemService(Context.VIBRATOR_SERVICE) as android.os.Vibrator
            if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.O) {
                vibrator.vibrate(android.os.VibrationEffect.createOneShot(200, android.os.VibrationEffect.DEFAULT_AMPLITUDE))
            } else {
                @Suppress("DEPRECATION")
                vibrator.vibrate(200)
            }
            callbackToWeb(callbackId, "{\"success\": true}")
        } catch (e: Exception) {
            callbackToWeb(callbackId, "{\"error\": 1, \"errorMessage\": \"振动功能异常\"}")
        }
    }

    private fun parseJsonField(json: String, field: String): String? {
        return try {
            val jsonObject = org.json.JSONObject(json)
            jsonObject.getString(field)
        } catch (e: Exception) {
            null
        }
    }
    private fun callbackToWeb(callbackId: Int, result: String) {
        val jsCode = "AlipayJSBridge._trigger($callbackId, $result);"
        if (context is MainActivity) {
            context.runOnUiThread {
                webView.evaluateJavascript(jsCode, null)
            }
        }
    }
}

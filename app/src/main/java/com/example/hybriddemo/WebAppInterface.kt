package com.example.hybriddemo

import android.content.Context
import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.widget.Toast
import kotlinx.serialization.*
import kotlinx.serialization.json.*

@Serializable
data class JSBridgeRequest (
    val name: String,
    val options: JsonObject,
    val callbackId: Int,
)

class WebAppInterface(private val context: Context, private val webView: WebView) {

    @JavascriptInterface
    fun call(request: String) {
        val payload = Json.decodeFromString<JSBridgeRequest>(request)
        val callbackId = payload.callbackId
        when (payload.name) {
            "toast" -> {
                showToast(payload.options, callbackId)
            }
            "vibrate" -> {
                vibrate(callbackId)
            }
            else -> {
                val response = buildJsonObject {
                    put("error", 1)
                    put("errorMessage", "unimplemented call")
                }
                callbackToWeb(callbackId, response.toString())
            }
        }
    }

    private fun showToast(options: JsonObject, callbackId: Int) {
        val content = options.get("content")?.jsonPrimitive?.content ?: "默认消息"
        try {
            Toast.makeText(context, content, Toast.LENGTH_SHORT).show()
            val response = buildJsonObject {
                put("success", true)
            }
            callbackToWeb(callbackId, response.toString());
        } catch (e: Exception) {
            val response = buildJsonObject {
                put("error", 1)
                put("errorMessage", "JSON解析失败")
            }
            callbackToWeb(callbackId, response.toString())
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
            val response = buildJsonObject {
                put("success", true)
            }
            callbackToWeb(callbackId, response.toString())
        } catch (e: Exception) {
            val response = buildJsonObject {
                put("error", 1)
                put("errorMessage", "振动功能异常")
            }
            callbackToWeb(callbackId, response.toString())
        }
    }

    private fun callbackToWeb(callbackId: Int, result: String) {
        if (callbackId > 0) {
            val jsCode = "AlipayJSBridge._trigger($callbackId, $result)"
            if (context is MainActivity) {
                context.runOnUiThread {
                    webView.evaluateJavascript(jsCode, null)
                }
            }
        }
    }
}

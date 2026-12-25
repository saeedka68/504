package com.vocabulary504.app.util

import android.content.Context
import android.speech.tts.TextToSpeech
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.platform.LocalContext
import java.util.Locale

enum class SpeechSpeed(val rate: Float, val labelFa: String) {
    NORMAL(0.92f, "عادی"),
    SLOW(0.58f, "آهسته")
}

class PronunciationHelper(context: Context) : TextToSpeech.OnInitListener {
    private var tts: TextToSpeech? = TextToSpeech(context.applicationContext, this)
    @Volatile
    private var isReady: Boolean = false

    override fun onInit(status: Int) {
        if (status == TextToSpeech.SUCCESS) {
            val result = tts?.setLanguage(Locale.US)
            isReady = result != TextToSpeech.LANG_MISSING_DATA &&
                result != TextToSpeech.LANG_NOT_SUPPORTED
            tts?.setSpeechRate(SpeechSpeed.NORMAL.rate)
        } else {
            isReady = false
        }
    }

    fun speak(text: String, speed: SpeechSpeed = SpeechSpeed.NORMAL) {
        val cleaned = text.trim()
        if (!isReady || cleaned.isEmpty()) return
        tts?.setSpeechRate(speed.rate)
        tts?.speak(
            cleaned,
            TextToSpeech.QUEUE_FLUSH,
            null,
            "vocab504_${speed.name}_${cleaned.hashCode()}"
        )
    }

    fun speakSlow(text: String) {
        speak(text, SpeechSpeed.SLOW)
    }

    fun shutdown() {
        tts?.stop()
        tts?.shutdown()
        tts = null
        isReady = false
    }
}

@Composable
fun rememberPronunciationHelper(): PronunciationHelper {
    val context = LocalContext.current
    val helper = remember(context) { PronunciationHelper(context) }
    DisposableEffect(helper) {
        onDispose {
            helper.shutdown()
        }
    }
    return helper
}

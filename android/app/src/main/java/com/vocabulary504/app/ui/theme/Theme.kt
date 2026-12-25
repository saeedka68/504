package com.vocabulary504.app.ui.theme

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.size
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.vocabulary504.app.R

val VazirmatnFontFamily = FontFamily(
    Font(R.font.vazirmatn_regular, FontWeight.Normal),
    Font(R.font.vazirmatn_medium, FontWeight.Medium),
    Font(R.font.vazirmatn_semibold, FontWeight.SemiBold),
    Font(R.font.vazirmatn_bold, FontWeight.Bold)
)

private val BaseTypography = Typography()
val AppTypography = Typography(
    displayLarge = BaseTypography.displayLarge.copy(fontFamily = VazirmatnFontFamily),
    displayMedium = BaseTypography.displayMedium.copy(fontFamily = VazirmatnFontFamily),
    displaySmall = BaseTypography.displaySmall.copy(fontFamily = VazirmatnFontFamily),
    headlineLarge = BaseTypography.headlineLarge.copy(fontFamily = VazirmatnFontFamily),
    headlineMedium = BaseTypography.headlineMedium.copy(fontFamily = VazirmatnFontFamily),
    headlineSmall = BaseTypography.headlineSmall.copy(fontFamily = VazirmatnFontFamily),
    titleLarge = BaseTypography.titleLarge.copy(fontFamily = VazirmatnFontFamily),
    titleMedium = BaseTypography.titleMedium.copy(fontFamily = VazirmatnFontFamily),
    titleSmall = BaseTypography.titleSmall.copy(fontFamily = VazirmatnFontFamily),
    bodyLarge = BaseTypography.bodyLarge.copy(fontFamily = VazirmatnFontFamily),
    bodyMedium = BaseTypography.bodyMedium.copy(fontFamily = VazirmatnFontFamily),
    bodySmall = BaseTypography.bodySmall.copy(fontFamily = VazirmatnFontFamily),
    labelLarge = BaseTypography.labelLarge.copy(fontFamily = VazirmatnFontFamily),
    labelMedium = BaseTypography.labelMedium.copy(fontFamily = VazirmatnFontFamily),
    labelSmall = BaseTypography.labelSmall.copy(fontFamily = VazirmatnFontFamily)
)

private val LightColors = lightColorScheme(
    primary = Color(0xFF1D5BBF),
    onPrimary = Color.White,
    primaryContainer = Color(0xFFDCEAFF),
    onPrimaryContainer = Color(0xFF0C2E61),
    secondary = Color(0xFF14B8A6),
    onSecondary = Color.White,
    secondaryContainer = Color(0xFFDDF6F2),
    onSecondaryContainer = Color(0xFF115E59),
    tertiary = Color(0xFFF97316),
    background = Color(0xFF0F3D7A),
    onBackground = Color.White,
    surface = Color(0xFF0F3D7A),
    onSurface = Color(0xFF0F172A),
    surfaceContainerLow = Color(0xFFF8FAFC),
    surfaceContainer = Color(0xFFF1F5F9),
    surfaceContainerHigh = Color(0xFFE2E8F0),
    onSurfaceVariant = Color(0xFF475569),
    outline = Color(0xFFCBD5E1),
    outlineVariant = Color(0xFFE2E8F0),
    error = Color(0xFFDC2626),
    errorContainer = Color(0xFFFEE2E2)
)

private val DarkColors = darkColorScheme(
    primary = Color(0xFF5AA3FF),
    onPrimary = Color(0xFF071A36),
    primaryContainer = Color(0xFF16335A),
    onPrimaryContainer = Color(0xFFDCEAFF),
    secondary = Color(0xFF2DD4BF),
    onSecondary = Color(0xFF062A27),
    secondaryContainer = Color(0xFF12363A),
    onSecondaryContainer = Color(0xFF99F6E4),
    tertiary = Color(0xFFFB923C),
    background = Color(0xFF061325),
    onBackground = Color(0xFFF1F5F9),
    surface = Color(0xFF061325),
    onSurface = Color(0xFFF1F5F9),
    surfaceContainerLow = Color(0xFF0F1D32),
    surfaceContainer = Color(0xFF162844),
    surfaceContainerHigh = Color(0xFF1E3558),
    onSurfaceVariant = Color(0xFF9EB3CC),
    outline = Color(0xFF334D70),
    outlineVariant = Color(0xFF1E3352),
    error = Color(0xFFF87171),
    errorContainer = Color(0xFF45161A)
)

@Composable
fun Vocabulary504Theme(
    darkTheme: Boolean = false,
    appFontScale: Float = 1f,
    content: @Composable () -> Unit
) {
    val baseDensity = LocalDensity.current
    val scaledDensity = Density(
        density = baseDensity.density,
        fontScale = baseDensity.fontScale * appFontScale.coerceIn(0.85f, 1.35f)
    )
    CompositionLocalProvider(
        LocalLayoutDirection provides LayoutDirection.Rtl,
        LocalDensity provides scaledDensity
    ) {
        MaterialTheme(
            colorScheme = if (darkTheme) DarkColors else LightColors,
            typography = AppTypography,
            content = content
        )
    }
}

@Composable
fun AbstractGradientBackground(
    isDark: Boolean,
    content: @Composable BoxScope.() -> Unit
) {
    val startColor = if (isDark) Color(0xFF061325) else Color(0xFF0F3D7A)
    val midColor = if (isDark) Color(0xFF0C2142) else Color(0xFF1A549D)
    val endColor = if (isDark) Color(0xFF07162B) else Color(0xFF0C2E61)
    val turqAlpha = if (isDark) 0.16f else 0.28f
    val orangeAlpha = if (isDark) 0.18f else 0.34f

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(
                Brush.linearGradient(
                    colors = listOf(startColor, midColor, endColor)
                )
            )
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val w = size.width
            val h = size.height

            // Soft sweeping turquoise wave top
            val topWave = Path().apply {
                moveTo(0f, h * 0.16f)
                cubicTo(w * 0.28f, h * 0.05f, w * 0.52f, h * 0.22f, w, h * 0.08f)
                lineTo(w, 0f)
                lineTo(0f, 0f)
                close()
            }
            drawPath(
                path = topWave,
                color = Color(0xFF2DD4BF).copy(alpha = turqAlpha)
            )

            // Soft turquoise floating orb
            drawCircle(
                color = Color(0xFF14B8A6).copy(alpha = turqAlpha * 0.85f),
                radius = w * 0.22f,
                center = Offset(w * 0.12f, h * 0.44f)
            )

            // Soft sky blue orb
            drawCircle(
                color = Color(0xFF38BDF8).copy(alpha = turqAlpha * 0.7f),
                radius = w * 0.14f,
                center = Offset(w * 0.88f, h * 0.32f)
            )

            // Warm orange abstract shape top-right
            drawCircle(
                color = Color(0xFFFB923C).copy(alpha = orangeAlpha),
                radius = w * 0.24f,
                center = Offset(w * 0.96f, h * 0.08f)
            )

            // Warm orange abstract shape bottom-left
            drawCircle(
                color = Color(0xFFF97316).copy(alpha = orangeAlpha * 0.9f),
                radius = w * 0.28f,
                center = Offset(w * 0.04f, h * 0.88f)
            )

            // Bottom turquoise wave
            val bottomWave = Path().apply {
                moveTo(w * 0.35f, h)
                cubicTo(w * 0.58f, h * 0.80f, w * 0.82f, h * 0.84f, w, h * 0.68f)
                lineTo(w, h)
                close()
            }
            drawPath(
                path = bottomWave,
                color = Color(0xFF2DD4BF).copy(alpha = turqAlpha * 0.9f)
            )
        }
        content()
    }
}

@Composable
fun ProgressRing(
    percent: Int,
    size: Dp = 64.dp,
    strokeWidth: Dp = 5.dp,
    trackColor: Color = Color.White.copy(alpha = 0.24f),
    progressColor: Color = Color(0xFF2DD4BF),
    textColor: Color = Color.White,
    textStyle: TextStyle = MaterialTheme.typography.labelLarge
) {
    val clamped = percent.coerceIn(0, 100)
    val animatedSweep by animateFloatAsState(
        targetValue = (clamped / 100f) * 360f,
        animationSpec = tween(durationMillis = 650),
        label = "ring_sweep"
    )

    Box(modifier = Modifier.size(size), contentAlignment = Alignment.Center) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val strokePx = strokeWidth.toPx()
            val arcSize = Size(this.size.width - strokePx, this.size.height - strokePx)
            val topLeft = Offset(strokePx / 2f, strokePx / 2f)

            drawArc(
                color = trackColor,
                startAngle = 0f,
                sweepAngle = 360f,
                useCenter = false,
                topLeft = topLeft,
                size = arcSize,
                style = Stroke(width = strokePx, cap = StrokeCap.Round)
            )
            drawArc(
                color = progressColor,
                startAngle = -90f,
                sweepAngle = animatedSweep,
                useCenter = false,
                topLeft = topLeft,
                size = arcSize,
                style = Stroke(width = strokePx, cap = StrokeCap.Round)
            )
        }
        Text(
            text = "${toPersianDigits(clamped)}%",
            color = textColor,
            style = textStyle.copy(fontSize = if (size >= 90.dp) 22.sp else if (size >= 60.dp) 13.sp else 11.sp),
            fontWeight = FontWeight.Bold
        )
    }
}

private val PERSIAN_DIGITS = charArrayOf('۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹')

fun toPersianDigits(value: Any): String {
    val raw = value.toString()
    val sb = StringBuilder(raw.length)
    for (ch in raw) {
        if (ch in '0'..'9') sb.append(PERSIAN_DIGITS[ch - '0'])
        else sb.append(ch)
    }
    return sb.toString()
}

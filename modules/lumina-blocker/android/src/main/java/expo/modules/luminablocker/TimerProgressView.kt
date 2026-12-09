package expo.modules.luminablocker

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.RectF
import android.view.View

// Progress drawn behind/under the timer. fraction = time remaining (1 -> 0).
class TimerProgressView(
    ctx: Context,
    private val style: String, // "ring" | "line"
    accent: String,
    track: String,
) : View(ctx) {

    var fraction = 1f
        set(v) { field = v.coerceIn(0f, 1f); invalidate() }

    private val accentPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor(accent); strokeCap = Paint.Cap.ROUND
    }
    private val trackPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor(track); strokeCap = Paint.Cap.ROUND
    }

    override fun onDraw(c: Canvas) {
        val w = width.toFloat(); val h = height.toFloat()
        if (style == "ring") {
            val stroke = resources.displayMetrics.density * 6f
            accentPaint.style = Paint.Style.STROKE; trackPaint.style = Paint.Style.STROKE
            accentPaint.strokeWidth = stroke; trackPaint.strokeWidth = stroke
            val r = RectF(stroke, stroke, w - stroke, h - stroke)
            c.drawArc(r, 0f, 360f, false, trackPaint)
            c.drawArc(r, -90f, 360f * fraction, false, accentPaint)
        } else {
            accentPaint.style = Paint.Style.FILL; trackPaint.style = Paint.Style.FILL
            val rad = h / 2
            c.drawRoundRect(0f, 0f, w, h, rad, rad, trackPaint)
            if (fraction > 0f) c.drawRoundRect(0f, 0f, w * fraction, h, rad, rad, accentPaint)
        }
    }
}

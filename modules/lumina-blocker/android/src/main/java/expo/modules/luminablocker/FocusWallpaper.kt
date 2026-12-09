package expo.modules.luminablocker

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RadialGradient
import android.graphics.Shader
import android.util.Base64
import android.view.View
import java.io.ByteArrayOutputStream
import java.util.Random
import kotlin.math.PI
import kotlin.math.sin

// Wallpapers are drawn, not shipped as images: no app size cost, sharp on any
// screen, no licensing. Same code draws the focus screen and the Settings
// preview, so the two always match. Add a style by adding a `when` branch.
object FocusWallpaper {

    fun draw(c: Canvas, w: Float, h: Float, t: FocusTheme) {
        val top = Color.parseColor(t.bgTop)
        val bottom = Color.parseColor(t.bgBottom)
        val bg = Paint().apply { shader = LinearGradient(0f, 0f, 0f, h, top, bottom, Shader.TileMode.CLAMP) }
        c.drawRect(0f, 0f, w, h, bg)

        val s = w / 1080f                      // scale so it looks the same at any size
        val rnd = Random(t.id.hashCode().toLong())   // fixed seed: same picture every time
        val accent = Color.parseColor(t.accent)
        when (t.wallpaper) {
            "stars" -> stars(c, w, h, s, rnd, Color.parseColor(t.text))
            "aurora" -> aurora(c, w, h, accent)
            "mountains" -> mountains(c, w, h, rnd, bottom, Color.parseColor(t.text))
            "embers" -> embers(c, w, h, s, rnd, accent)
            "waves" -> waves(c, w, h, accent)
        }
    }

    private fun stars(c: Canvas, w: Float, h: Float, s: Float, r: Random, color: Int) {
        val p = Paint(Paint.ANTI_ALIAS_FLAG)
        repeat(140) {
            p.color = Color.argb(60 + r.nextInt(170), Color.red(color), Color.green(color), Color.blue(color))
            c.drawCircle(r.nextFloat() * w, r.nextFloat() * h * 0.85f, (1f + r.nextFloat() * 2.4f) * s, p)
        }
    }

    private fun aurora(c: Canvas, w: Float, h: Float, accent: Int) {
        for (k in 0..2) {
            val base = h * (0.18f + 0.13f * k)
            val path = Path().apply {
                moveTo(0f, base)
                var x = 0f
                while (x <= w) {
                    val u = x / w
                    lineTo(x, base + (sin(u * 2 * PI * (1 + k * 0.4) + k) * h * 0.05 + sin(u * 6 + k) * h * 0.015).toFloat())
                    x += w / 60f
                }
                lineTo(w, base + h * 0.3f); lineTo(0f, base + h * 0.3f); close()
            }
            val p = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                shader = LinearGradient(
                    0f, base - h * 0.05f, 0f, base + h * 0.3f,
                    Color.argb(110, Color.red(accent), Color.green(accent), Color.blue(accent)),
                    Color.argb(0, Color.red(accent), Color.green(accent), Color.blue(accent)),
                    Shader.TileMode.CLAMP,
                )
            }
            c.drawPath(path, p)
        }
    }

    private fun mountains(c: Canvas, w: Float, h: Float, r: Random, base: Int, tint: Int) {
        for (i in 0..2) {                              // back layer lightest, front darkest
            val y0 = h * (0.62f + 0.1f * i)
            val amp = h * (0.13f - 0.025f * i)
            val f1 = 3 + r.nextFloat() * 2; val f2 = 7 + r.nextFloat() * 3; val ph = r.nextFloat() * 6f
            val path = Path().apply {
                moveTo(0f, h)
                var x = 0f
                while (x <= w) {
                    val u = x / w
                    lineTo(x, y0 - amp * (0.55f * sin(u * f1 + ph) + 0.3f * sin(u * f2 + ph * 2) + 0.15f * sin(u * 17)).toFloat())
                    x += w / 80f
                }
                lineTo(w, h); close()
            }
            c.drawPath(path, Paint(Paint.ANTI_ALIAS_FLAG).apply { color = lerp(base, tint, 0.14f - 0.045f * i) })
        }
    }

    private fun embers(c: Canvas, w: Float, h: Float, s: Float, r: Random, accent: Int) {
        val glow = Paint().apply {
            shader = RadialGradient(
                w / 2, h, h * 0.6f,
                Color.argb(70, Color.red(accent), Color.green(accent), Color.blue(accent)),
                Color.argb(0, Color.red(accent), Color.green(accent), Color.blue(accent)),
                Shader.TileMode.CLAMP,
            )
        }
        c.drawRect(0f, 0f, w, h, glow)
        val p = Paint(Paint.ANTI_ALIAS_FLAG)
        repeat(70) {
            p.color = Color.argb(40 + r.nextInt(170), Color.red(accent), Color.green(accent), Color.blue(accent))
            val rr = r.nextFloat()
            c.drawCircle(r.nextFloat() * w, h * (1f - rr * rr * 0.75f), (1f + r.nextFloat() * 3f) * s, p)
        }
    }

    private fun waves(c: Canvas, w: Float, h: Float, accent: Int) {
        for (i in 0..3) {
            val base = h * (0.68f + 0.07f * i)
            val path = Path().apply {
                moveTo(0f, h)
                var x = 0f
                while (x <= w) {
                    lineTo(x, base + (sin(x / w * 2 * PI * (2 + i) + i) * h * 0.02).toFloat())
                    x += w / 80f
                }
                lineTo(w, h); close()
            }
            c.drawPath(path, Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.argb(40 + i * 25, Color.red(accent), Color.green(accent), Color.blue(accent))
            })
        }
    }

    private fun lerp(a: Int, b: Int, t: Float): Int = Color.rgb(
        (Color.red(a) + (Color.red(b) - Color.red(a)) * t).toInt(),
        (Color.green(a) + (Color.green(b) - Color.green(a)) * t).toInt(),
        (Color.blue(a) + (Color.blue(b) - Color.blue(a)) * t).toInt(),
    )

    // Small JPEG for the Settings preview cards.
    fun previewDataUri(t: FocusTheme, w: Int = 180, h: Int = 320): String {
        val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        draw(Canvas(bmp), w.toFloat(), h.toFloat(), t)
        val out = ByteArrayOutputStream()
        bmp.compress(Bitmap.CompressFormat.JPEG, 80, out)
        bmp.recycle()
        return "data:image/jpeg;base64," + Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP)
    }
}

class WallpaperView(ctx: Context, private val theme: FocusTheme) : View(ctx) {
    override fun onDraw(canvas: Canvas) {
        FocusWallpaper.draw(canvas, width.toFloat(), height.toFloat(), theme)
    }
}

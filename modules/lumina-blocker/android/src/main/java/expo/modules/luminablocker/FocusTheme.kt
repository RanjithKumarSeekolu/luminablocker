package expo.modules.luminablocker

import android.content.Context

// A focus screen look. Colors are hex strings so they can also be sent to JS
// for the settings preview. Add a theme by adding one entry to FocusThemes.all.
data class FocusTheme(
    val id: String,
    val name: String,
    val bgTop: String,
    val bgBottom: String,   // same as bgTop for a flat background
    val text: String,       // title + timer
    val muted: String,      // subtitle + hints
    val track: String,      // progress bar track
    val accent: String,     // progress bar fill
    val subtitle: String,
    val wallpaper: String = "none", // none | stars | aurora | mountains | embers | waves
)

// Look settings that apply to every theme: timer style and the user's quotes.
object FocusLook {
    val TIMER_STYLES = listOf("digits", "ring", "line", "minimal", "clock")
    private const val STYLE_KEY = "focusTimerStyle"
    private const val QUOTES_KEY = "focusQuotes"
    private fun prefs(ctx: Context) = ctx.getSharedPreferences("LuminaPrefs", Context.MODE_PRIVATE)

    fun timerStyle(ctx: Context): String =
        prefs(ctx).getString(STYLE_KEY, "digits").takeIf { it in TIMER_STYLES } ?: "digits"

    fun setTimerStyle(ctx: Context, style: String) {
        prefs(ctx).edit().putString(STYLE_KEY, if (style in TIMER_STYLES) style else "digits").apply()
    }

    // Simple string options: font, and "1"/"0" switches (title, clock, exit hint).
    private val DEFAULTS = mapOf(
        "font" to "sans", "showTitle" to "1", "showClock" to "0", "showExitHint" to "1",
    )
    private val FONTS = mapOf(
        "sans" to "sans-serif", "light" to "sans-serif-light",
        "serif" to "serif", "mono" to "monospace",
    )

    fun option(ctx: Context, key: String): String =
        prefs(ctx).getString("focus_$key", DEFAULTS[key]) ?: DEFAULTS[key]!!

    fun on(ctx: Context, key: String) = option(ctx, key) == "1"

    fun setOption(ctx: Context, key: String, value: String) {
        if (key !in DEFAULTS) return
        if (key == "font" && value !in FONTS) return
        prefs(ctx).edit().putString("focus_$key", value).apply()
    }

    fun typeface(ctx: Context): android.graphics.Typeface =
        android.graphics.Typeface.create(FONTS[option(ctx, "font")], android.graphics.Typeface.NORMAL)

    // One quote per line, trimmed, capped so a paste can't break the layout.
    fun quotesText(ctx: Context): String = prefs(ctx).getString(QUOTES_KEY, "") ?: ""

    fun quotes(ctx: Context): List<String> =
        quotesText(ctx).lines().map { it.trim() }.filter { it.isNotEmpty() }

    fun setQuotes(ctx: Context, text: String) {
        val clean = text.lines().map { it.trim().take(120) }.filter { it.isNotEmpty() }.take(20)
        prefs(ctx).edit().putString(QUOTES_KEY, clean.joinToString("\n")).apply()
    }
}

object FocusThemes {
    const val DEFAULT_ID = "midnight"
    private const val PREF_KEY = "focusTheme"

    val all = listOf(
        // Today's look: plain black. Keep as the default.
        FocusTheme(
            "midnight", "Midnight",
            "#000000", "#000000", "#FFFFFF", "#8A8A94", "#1d2b24", "#8A8A94",
            "Stay present.\nYour device is locked.",
        ),
        FocusTheme(
            "forest", "Forest",
            "#0B1F17", "#14382A", "#E8F5EC", "#8FB5A0", "#1d3a2c", "#5FD38D",
            "Breathe in.\nLet the work grow.",
        ),
        FocusTheme(
            "ocean", "Ocean",
            "#06121F", "#0E3A5C", "#EAF6FF", "#8DB4CF", "#12324d", "#4FB3E8",
            "Steady as the tide.\nStay with it.",
        ),
        FocusTheme(
            "dusk", "Dusk",
            "#1A1030", "#5B2A5E", "#FFF1F5", "#C7A6C9", "#3a2250", "#FF8FB1",
            "Day is winding down.\nFinish what matters.", "mountains",
        ),
        FocusTheme(
            "nightsky", "Night Sky",
            "#05060F", "#141A3A", "#EEF1FF", "#9AA3D6", "#1b2247", "#9DB4FF",
            "Look up.\nThe rest can wait.", "stars",
        ),
        FocusTheme(
            "aurora", "Aurora",
            "#04141F", "#0B2E3A", "#E9FFF7", "#8FC7B5", "#0f3340", "#5CF2B8",
            "Let the light move.\nYou stay still.", "aurora",
        ),
        FocusTheme(
            "ember", "Ember",
            "#1A0A05", "#3A1408", "#FFF3E8", "#C9A28A", "#3d1c0e", "#FF8A3D",
            "Small sparks,\nsteady fire.", "embers",
        ),
        FocusTheme(
            "lagoon", "Lagoon",
            "#062A3A", "#0B5A63", "#E8FFFC", "#8FCFCB", "#0d4650", "#5FE0D0",
            "Slow water.\nSlow breath.", "waves",
        ),
        FocusTheme(
            "paper", "Paper",
            "#F4EFE6", "#E8E0D0", "#2B2B2B", "#6B6B6B", "#D8CFBF", "#2B2B2B",
            "Quiet pages.\nOne thing at a time.",
        ),
    )

    fun byId(id: String?): FocusTheme = all.firstOrNull { it.id == id } ?: all[0]

    fun current(ctx: Context): FocusTheme = byId(
        ctx.getSharedPreferences("LuminaPrefs", Context.MODE_PRIVATE)
            .getString(PREF_KEY, DEFAULT_ID)
    )

    fun set(ctx: Context, id: String) {
        ctx.getSharedPreferences("LuminaPrefs", Context.MODE_PRIVATE)
            .edit().putString(PREF_KEY, byId(id).id).apply()
    }
}

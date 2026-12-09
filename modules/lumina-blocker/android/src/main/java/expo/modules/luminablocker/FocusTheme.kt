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
)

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

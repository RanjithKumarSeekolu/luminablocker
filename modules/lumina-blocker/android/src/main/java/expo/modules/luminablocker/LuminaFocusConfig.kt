// LuminaFocusConfig.kt

package expo.modules.luminablocker

object LuminaFocusConfig {

    // ─────────────────────────────────────────────
    // Focus Session
    // ─────────────────────────────────────────────

    const val DEFAULT_FOCUS_DURATION_MINUTES =
        25

    const val DEFAULT_FOCUS_DURATION_MS =
        DEFAULT_FOCUS_DURATION_MINUTES *
        60 * 1000L

    val FOCUS_DURATIONS = listOf(
        15 * 60 * 1000L,
        25 * 60 * 1000L,
        45 * 60 * 1000L,
        60 * 60 * 1000L
    )

    var ALLOW_VOLUME_EXIT = true

    // True while the phone's in-call screen is allowed on top of focus mode.
    @Volatile var CALL_SCREEN_ACTIVE = false

    // True while the phone is ringing or on a call (and calls are allowed).
    // Read from the audio mode so focus mode steps aside the instant a call
    // starts, without waiting for a window event or needing a permission.
    fun callInProgress(ctx: android.content.Context): Boolean {
        val allowed = ctx.getSharedPreferences("LuminaPrefs", android.content.Context.MODE_PRIVATE)
            .getBoolean("callsAllowed", true)
        if (!allowed) return false
        if (CALL_SCREEN_ACTIVE) return true
        val mode = ctx.getSystemService(android.media.AudioManager::class.java)?.mode
        return mode == android.media.AudioManager.MODE_RINGTONE ||
            mode == android.media.AudioManager.MODE_IN_CALL ||
            mode == android.media.AudioManager.MODE_IN_COMMUNICATION
    }

    val FOCUS_DURATION_LABELS = listOf(
        "15m",
        "25m",
        "45m",
        "60m"
    )

    // ─────────────────────────────────────────────
    // Exit Behavior
    // ─────────────────────────────────────────────

    const val ENABLE_VOLUME_HOLD_EXIT =
        true

    const val VOLUME_HOLD_EXIT_DURATION_MS =
        10_000L

    const val VOLUME_HOLD_TICK_INTERVAL_MS =
        1000L
    // ─────────────────────────────────────────────
    // Overlay
    // ─────────────────────────────────────────────

    const val ENABLE_IMMERSIVE_MODE =
        true

    const val KEEP_SCREEN_AWAKE =
        true

    const val BLOCK_TOUCH_OUTSIDE =
        true

    // ─────────────────────────────────────────────
    // Accessibility
    // ─────────────────────────────────────────────

    const val ENABLE_APP_RESTORE =
        true

    const val RESTORE_DELAY_MS =
        300L

    // ─────────────────────────────────────────────
    // Focus Lock
    // ─────────────────────────────────────────────

    const val ENABLE_SCREEN_PINNING =
        true

    const val ENABLE_KIOSK_BEHAVIOR =
        true

    // ─────────────────────────────────────────────
    // Phrase Rotation
    // ─────────────────────────────────────────────

    const val PHRASE_ROTATION_INTERVAL_MS =
        2 * 60 * 1000L
}
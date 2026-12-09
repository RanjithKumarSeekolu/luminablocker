import { EventEmitter, requireNativeModule } from "expo-modules-core";

const LuminaBlocker = requireNativeModule("LuminaBlocker");

// ── Types ─────────────────────────────────────────────────────

export type InstalledApp = {
  packageName: string;
  label: string;
  category: string;
  icon?: string;
};

export type DailySnapshot = {
  date: string;
  totalUsageMs: number;
  earlyUsageMs: number;
  workUsageMs: number;
  eveningUsageMs: number;
  nightUsageMs: number;
  reopenEvents: number;
  intentionalExits: number;
  focusResets: number;
  overlaysTriggered: number;
};

export type BlockedAppEvent = {
  packageName: string;
  appName: string;
  level: number; // 1–4
  score: number;
};

// ── Focus session data ────────────────────────────────────────

export type FocusSession = {
  date: string;
  durationMs: number;
  completed: boolean;
  targetDurationMs: number;
  timestamp: number;
};

export type WeeklyFocusDay = {
  date: string;
  totalMs: number;
  sessionCount: number;
};

type LuminaBlockerEvents = {
  onBlockedAppDetected: (payload: BlockedAppEvent) => void;
};

const emitter = new EventEmitter<LuminaBlockerEvents>(LuminaBlocker);

export type ScoreHistoryEvent = {
  timestamp: number;
  packageName: string;
  appName: string;
  reason: string;
  delta: number;
  previousScore: number;
  newScore: number;
};

// ── Blocked apps ──────────────────────────────────────────────

/** Persist the list of package names to block. */
export function saveBlockedApps(packages: string[]): void {
  return LuminaBlocker.saveBlockedApps(packages);
}

/** Retrieve the persisted blocked package list. */
export function getBlockedApps(): string[] {
  return LuminaBlocker.getBlockedApps();
}

export function isMindfulRemindersEnabled(): boolean {
  return LuminaBlocker.isMindfulRemindersEnabled();
}

export function setMindfulRemindersEnabled(enabled: boolean): void {
  return LuminaBlocker.setMindfulRemindersEnabled(enabled);
}

export type AppSettings = {
  intensity: number;
  mindfulReminder: boolean;
  nightLock: boolean;
};

export function getAppSettings(packageName: string): AppSettings {
  return LuminaBlocker.getAppSettings(packageName);
}

export function setAppIntensity(packageName: string, intensity: 0 | 1 | 2): void {
  return LuminaBlocker.setAppIntensity(packageName, intensity);
}

export function setMindfulReminder(packageName: string, enabled: boolean): void {
  return LuminaBlocker.setMindfulReminder(packageName, enabled);
}

export function setNightLock(packageName: string, enabled: boolean): void {
  return LuminaBlocker.setNightLock(packageName, enabled);
}

// ── Score + level ─────────────────────────────────────────────

/** Raw cumulative score — useful for debugging or displaying progress. */
export function getCurrentScore(packageName: string): number {
  return LuminaBlocker.getCurrentScore(packageName);
}

/** Derived level (0 = no overlay, 1–4 = increasing intervention). */
export function getCurrentLevel(packageName: string): number {
  return LuminaBlocker.getCurrentLevel(packageName);
}

/** Hard-reset score to 0 (e.g. from a settings screen). */
export function resetScore(packageName: string): void {
  return LuminaBlocker.resetScore(packageName);
}

/**
 * Soft-reset — subtracts FOCUS_RESET_SCORE from current score.
 * Call when user taps "I'll focus now" or similar.
 * Returns the new score.
 */
export function applyFocusReset(packageName: string): number {
  return LuminaBlocker.applyFocusReset(packageName);
}

// ── Session notify ────────────────────────────────────────────
// These are called automatically by the AccessibilityService,
// but exposed here in case JS needs to notify manually
// (e.g. for apps detected via a different mechanism).

export function notifyAppOpened(packageName: string): void {
  return LuminaBlocker.notifyAppOpened(packageName);
}

export function notifyAppLeft(): void {
  return LuminaBlocker.notifyAppLeft();
}

// ── Allow / cancel ────────────────────────────────────────────
// Call these after the user makes a choice on the overlay.
// The native overlay (BreathOverlayActivity) handles this itself,
// but these are exposed so a JS overlay can do the same if needed.

/** Mark package as allowed — sets the allow window so in-app events pass through. */
export function allowApp(packageName: string): void {
  return LuminaBlocker.allowApp(packageName);
}

/** Mark as cancelled — clears breathScreenActive, no cooldown penalty. */
export function cancelApp(packageName: string): void {
  return LuminaBlocker.cancelApp(packageName);
}

export function getAllAppScores() {
  return LuminaBlocker.getAllAppScores();
}

export function hasUsagePermission(): boolean {
  return LuminaBlocker.hasUsagePermission();
}

export function openUsageAccessSettings() {
  LuminaBlocker.openUsageAccessSettings();
}

export function getAppDailySnapshots() {
  return JSON.parse(LuminaBlocker.getAppDailySnapshots());
}

export function getWeeklyUsageForApp(packageName: string) {
  return LuminaBlocker.getWeeklyUsageForApp(packageName);
}

export function getTodayUsageBreakdown(packageName: string): {
  total: number;
  early: number;
  work: number;
  evening: number;
  night: number;
} {
  return LuminaBlocker.getTodayUsageBreakdown(packageName);
}

export function getHistoricalDailyUsage(
  packageNames: string[],
  days: number = 7,
): DailySnapshot[] {
  return LuminaBlocker.getHistoricalDailyUsage(packageNames, days);
}

export function clearAppData(packageName: string) {
  return LuminaBlocker.clearAppData(packageName);
}

// ── Installed apps ────────────────────────────────────────────

/** Returns all launchable apps installed on the device, sorted by label. */
export function getInstalledApps(): InstalledApp[] {
  return LuminaBlocker.getInstalledApps();
}

// ── Overlay permission (SYSTEM_ALERT_WINDOW) ──────────────────
// Must be granted before the breath overlay can draw over other apps.
// Android does not allow auto-granting — user must toggle it manually.

/**
 * Returns true if the app has "Display over other apps" permission.
 * Check this on first launch and before saving blocked apps.
 */
export function canDrawOverlays(): boolean {
  return LuminaBlocker.canDrawOverlays();
}

/**
 * Opens the system "Display over other apps" settings page for this app.
 * Call this when canDrawOverlays() returns false.
 */
export function openOverlaySettings(): void {
  return LuminaBlocker.openOverlaySettings();
}

/**
 * Programmatically stop the overlay service (e.g. if JS detects a stale overlay).
 * Normally the overlay stops itself when the user taps Open or Go Back.
 */
export function stopOverlay(): void {
  return LuminaBlocker.stopOverlay();
}

// ── Daily snapshots ───────────────────────────────────────────
// Returns an array of daily snapshots for the past week, including today.
export function getDailySnapshots(days: number = 7) {
  return LuminaBlocker.getDailySnapshots(days);
}

// ── Accessibility ─────────────────────────────────────────────

/** Returns true if the Lumina accessibility service is currently enabled. */
export function isAccessibilityEnabled(): boolean {
  return LuminaBlocker.isAccessibilityEnabled();
}

/** Opens the Android accessibility settings screen. */
export function openAccessibilitySettings(): void {
  return LuminaBlocker.openAccessibilitySettings();
}

// ── Events ────────────────────────────────────────────────────

/**
 * Subscribe to blocked app detection events.
 * Fires every time the native overlay is shown.
 * Use this to update React state (stats, level badge, etc.)
 *
 * @example
 * useEffect(() => {
 *   const sub = addBlockedAppListener((e) => {
 *     console.log(`${e.appName} blocked at level ${e.level}`);
 *   });
 *   return () => sub.remove();
 * }, []);
 */
export function addBlockedAppListener(
  callback: (event: BlockedAppEvent) => void,
) {
  return emitter.addListener("onBlockedAppDetected", callback);
}

export function getHistory(): ScoreHistoryEvent[] {
  return LuminaBlocker.getHistory();
}

export function clearHistory(): void {
  return LuminaBlocker.clearHistory();
}

//focus

export function startFocusMode(durationMs: number): void {
  return LuminaBlocker.startFocusMode(durationMs);
}

export function stopFocusMode(): void {
  return LuminaBlocker.stopFocusMode();
}

export function isFocusModeActive(): boolean {
  return LuminaBlocker.isFocusModeActive();
}

export function addFocusCompleteListener(
  callback: (event: { completed: boolean }) => void,
) {
  // Cast event name to any to satisfy differing native event type definitions
  return emitter.addListener("onFocusComplete" as any, callback);
}

// ── Native Focus Lock Activity ─────────────────────────────

export function startFocusLock(durationMs: number): void {
  return LuminaBlocker.startFocusLock(durationMs);
}

export function isVolumeExitAllowed(): boolean {
  return LuminaBlocker.isVolumeExitAllowed();
}

export function setIsVolumeExitAllowed(allowed: boolean): void {
  LuminaBlocker.setIsVolumeExitAllowed(allowed);
}

export type FocusThemeInfo = {
  id: string;
  name: string;
  bgTop: string;
  bgBottom: string;
  text: string;
  accent: string;
  preview: string; // data: URI of the wallpaper, no text
};

export function getFocusThemes(): FocusThemeInfo[] {
  return LuminaBlocker.getFocusThemes();
}

export type FocusTimerStyle = "digits" | "ring" | "line" | "minimal" | "clock";

export function getFocusTimerStyle(): FocusTimerStyle {
  return LuminaBlocker.getFocusTimerStyle();
}

export function setFocusTimerStyle(style: FocusTimerStyle): void {
  LuminaBlocker.setFocusTimerStyle(style);
}

export type FocusOptionKey = "font" | "showTitle" | "showClock" | "showExitHint";

// Switches are "1"/"0"; font is "sans" | "light" | "serif" | "mono".
export function getFocusOption(key: FocusOptionKey): string {
  return LuminaBlocker.getFocusOption(key);
}

export function setFocusOption(key: FocusOptionKey, value: string): void {
  LuminaBlocker.setFocusOption(key, value);
}

// One quote per line. Empty means "use the theme's own line".
export function getFocusQuotes(): string {
  return LuminaBlocker.getFocusQuotes();
}

export function setFocusQuotes(text: string): void {
  LuminaBlocker.setFocusQuotes(text);
}

export function getFocusTheme(): string {
  return LuminaBlocker.getFocusTheme();
}

export function setFocusTheme(id: string): void {
  LuminaBlocker.setFocusTheme(id);
}

export function isCallsAllowed(): boolean {
  return LuminaBlocker.isCallsAllowed();
}

export function setCallsAllowed(allowed: boolean): void {
  LuminaBlocker.setCallsAllowed(allowed);
}

export function isOverlayEnabled(): boolean {
  return LuminaBlocker.isOverlayEnabled();
}

export function setOverlayEnabled(enabled: boolean): void {
  LuminaBlocker.setOverlayEnabled(enabled);
}

/** Today's total focus time in milliseconds */
export function getTodayFocusMs(): number {
  return LuminaBlocker.getTodayFocusMs();
}

/** Last 7 days of focus data — index 0 = today, index 6 = 6 days ago */
export function getWeeklyFocusData(): WeeklyFocusDay[] {
  return LuminaBlocker.getWeeklyFocusData();
}

/** All focus sessions as raw JSON string */
export function getAllFocusSessions(): FocusSession[] {
  return JSON.parse(LuminaBlocker.getAllFocusSessions());
}

export function clearAllData(): void {
  return LuminaBlocker.clearAllData();
}

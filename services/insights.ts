import type { AppFocusData } from "@/app/(tabs)";
import { formatUsage } from "@/constants/utils";

// On-device insights: rules over the app's own usage data. No network, no API key.

export type InsightVisual =
  | { kind: "bars"; values: number[]; labels: string[]; highlight: number }
  | { kind: "split"; parts: { label: string; value: number }[]; highlight: number };

export type Insight = {
  id: string;
  title: string;
  body: string;
  recommendation: string;
  icon: string;
  tone: "primary" | "success";
  stat?: { value: string; label: string };
  visual?: InsightVisual;
};

type WeeklyUsageMap = Record<string, { day: string; usageMs: number }[]>;
type FocusDay = { date: string; totalMs: number; sessionCount: number };

const DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const SLOTS = [
  { key: "early", short: "Early", title: "Early hours are", when: "early hours", tip: "Open a focus session before you check these apps first thing." },
  { key: "work", short: "Work", title: "Work hours are", when: "work hours", tip: "Schedule a focus block during the day so these apps wait." },
  { key: "evening", short: "Evening", title: "Evenings are", when: "the evening", tip: "Try a focus block right after dinner to protect your evening." },
  { key: "night", short: "Night", title: "Late nights are", when: "late night", tip: "Keep these apps out of reach 30 minutes before bed." },
] as const;

// Below this, "your heaviest window" is noise, not a pattern.
const MIN_PATTERN_MS = 10 * 60 * 1000;

const pct = (part: number, whole: number) => Math.round((part / Math.max(whole, 1)) * 100);

function peakSlot(targets: AppFocusData[], total: number): Insight | null {
  const sums = SLOTS.map((s) => targets.reduce((a, t) => a + t.usageBreakdown[s.key], 0));
  const peak = sums.indexOf(Math.max(...sums));
  if (sums[peak] <= 0) return null;
  const slot = SLOTS[peak];
  return {
    id: "peak-slot",
    title: `${slot.title} your heaviest window`,
    body: `${formatUsage(sums[peak])} of the ${formatUsage(total)} you spent on focus targets today.`,
    recommendation: slot.tip,
    icon: peak === 3 ? "moon-outline" : "time-outline",
    tone: "primary",
    stat: { value: `${pct(sums[peak], total)}%`, label: `of today in ${slot.when}` },
    // One slice is not a comparison.
    visual:
      sums.filter((v) => v > 0).length > 1
        ? { kind: "split", parts: SLOTS.map((s, i) => ({ label: s.short, value: sums[i] })), highlight: peak }
        : undefined,
  };
}

function trend(weeklyUsageMap: WeeklyUsageMap): Insight | null {
  const series = Object.values(weeklyUsageMap);
  const n = Math.max(0, ...series.map((s) => s.length));
  if (n < 3) return null;
  // Points are oldest -> newest; align from the end so today is last.
  const totals = Array.from({ length: n }, (_, i) =>
    series.reduce((a, s) => a + (s[s.length - n + i]?.usageMs ?? 0), 0),
  );
  const labels = (series.find((s) => s.length === n) ?? []).map((p) => p.day);
  const today = totals[n - 1];
  const prior = totals.slice(0, -1).filter((v) => v > 0);
  if (prior.length < 2 || today <= 0) return null;
  const avg = prior.reduce((a, b) => a + b, 0) / prior.length;
  const delta = Math.round(((today - avg) / avg) * 100);
  if (Math.abs(delta) < 15) return null;
  const up = delta > 0;
  return {
    id: "trend",
    title: up ? "Today is running above your usual" : "Today is lighter than usual",
    body: `${formatUsage(today)} so far, against a ${formatUsage(avg)} daily average this week.`,
    recommendation: up
      ? "Take a 10-minute pause before your next session to reset the pull."
      : "Nice pace. Keep the same boundaries tomorrow.",
    icon: up ? "trending-up-outline" : "trending-down-outline",
    tone: up ? "primary" : "success",
    stat: { value: `${up ? "+" : ""}${delta}%`, label: "vs daily average" },
    visual: { kind: "bars", values: totals, labels, highlight: n - 1 },
  };
}

// Focus minutes per day, oldest -> today (the order the native side returns).
export function focusWeekBars(days: FocusDay[]): InsightVisual {
  return {
    kind: "bars",
    values: days.map((d) => d.totalMs),
    labels: days.map((d) => {
      // Native dates look like "2025-12-4" (not zero-padded), so parse by hand.
      const [y, m, dd] = d.date.split("-").map(Number);
      return DAY[new Date(y, m - 1, dd).getDay()];
    }),
    highlight: days.length - 1,
  };
}

function consistency(week: FocusDay[]): Insight | null {
  if (week.length === 0) return null;
  const days = week;
  const active = days.filter((d) => d.totalMs > 0).length;
  const total = days.reduce((a, d) => a + d.totalMs, 0);
  const sessions = days.reduce((a, d) => a + d.sessionCount, 0);
  const visual = focusWeekBars(days);
  if (active === 0) {
    return {
      id: "consistency",
      title: "No focus sessions this week yet",
      body: "A short session is enough to start a streak.",
      recommendation: "Start with 15 minutes. Small beats perfect.",
      icon: "flag-outline",
      tone: "primary",
      stat: { value: `0/${days.length}`, label: "days focused" },
    };
  }
  return {
    id: "consistency",
    title: `You focused on ${active} of ${days.length} days`,
    body: `${formatUsage(total)} of deep focus this week across ${sessions} ${sessions === 1 ? "session" : "sessions"}.`,
    recommendation:
      active >= 4 ? "Strong rhythm. Protect it by keeping the same start time." : "Pick one daily slot and repeat it to build the habit.",
    icon: "flame-outline",
    tone: active >= 4 ? "success" : "primary",
    stat: { value: `${active}/${days.length}`, label: "days focused" },
    visual,
  };
}

function topApps(targets: AppFocusData[], total: number): Insight | null {
  const ranked = [...targets].filter((t) => t.usageMs > 0).sort((a, b) => b.usageMs - a.usageMs);
  if (ranked.length === 0) return null;
  const top = ranked[0];
  return {
    id: "top-app",
    title: `${top.appName} is your biggest pull`,
    body:
      ranked.length > 1
        ? `${formatUsage(top.usageMs)} today, ${pct(top.usageMs, total)}% of your time on focus targets.`
        : `The only focus target you used today, for ${formatUsage(top.usageMs)}.`,
    recommendation: "Start a focus session before opening it, or move it off your home screen.",
    icon: "apps-outline",
    tone: "primary",
    stat: { value: formatUsage(top.usageMs), label: "today" },
    visual:
      ranked.length > 1
        ? { kind: "split", parts: ranked.slice(0, 4).map((t) => ({ label: t.appName, value: t.usageMs })), highlight: 0 }
        : undefined,
  };
}

export function generateInsights(
  targets: AppFocusData[],
  weeklyUsageMap: WeeklyUsageMap,
  weeklyFocus: FocusDay[],
): Insight[] {
  const total = targets.reduce((a, t) => a + t.usageMs, 0);
  const enough = total >= MIN_PATTERN_MS;
  const list = [
    enough ? trend(weeklyUsageMap) : null,
    enough ? peakSlot(targets, total) : null,
    consistency(weeklyFocus),
    enough ? topApps(targets, total) : null,
  ].filter((i): i is Insight => i !== null);

  if (list.length === 0) {
    return [
      {
        id: "quiet",
        title: "A calm day so far",
        body: "Your focus targets are quiet. That is a good place to start.",
        recommendation: "Use the calm to run a focus session on something that matters.",
        icon: "sparkles-outline",
        tone: "success",
      },
    ];
  }
  return list.slice(0, 4);
}

// ── Recommended interventions (Apps tab) ─────────────────────────────────────
// Each one maps to a real control: Night Lock, per-app intensity, or a focus session.

export type Recommendation = {
  id: string;
  kind: "nightLock" | "deep" | "focus";
  title: string;
  desc: string;
  cta: string;
  icon: string;
  packageName?: string;
};

type AppSettingsLookup = (pkg: string) => { intensity: number; nightLock: boolean } | null;

export function recommendInterventions(
  targets: AppFocusData[],
  weeklyFocus: FocusDay[],
  settingsOf: AppSettingsLookup,
): Recommendation[] {
  const total = targets.reduce((a, t) => a + t.usageMs, 0);
  if (total < MIN_PATTERN_MS) return [];
  const out: Recommendation[] = [];

  // 1. Heavy late-night use on an app that has no Night Lock.
  const night = [...targets]
    .filter((t) => t.usageBreakdown.night >= MIN_PATTERN_MS && t.usageBreakdown.night / t.usageMs >= 0.3)
    .filter((t) => settingsOf(t.packageName)?.nightLock === false)
    .sort((a, b) => b.usageBreakdown.night - a.usageBreakdown.night)[0];
  if (night) {
    out.push({
      id: `night-${night.packageName}`,
      kind: "nightLock",
      title: `Night Lock for ${night.appName}`,
      desc: `${formatUsage(night.usageBreakdown.night)} of ${night.appName} today came late at night. Night Lock adds a pause after 11 PM.`,
      cta: "Turn on",
      icon: "moon",
      packageName: night.packageName,
    });
  }

  // 2. One app takes most of the time and isn't on Deep yet.
  const top = [...targets].sort((a, b) => b.usageMs - a.usageMs)[0];
  if (top && top.usageMs >= 2 * MIN_PATTERN_MS && top.usageMs / total >= 0.5) {
    const s = settingsOf(top.packageName);
    if (s && s.intensity < 2) {
      out.push({
        id: `deep-${top.packageName}`,
        kind: "deep",
        title: `Go deeper on ${top.appName}`,
        desc: `${pct(top.usageMs, total)}% of your focus-target time today. Deep intensity makes each open count.`,
        cta: "Set to Deep",
        icon: "layers-outline",
        packageName: top.packageName,
      });
    }
  }

  // 3. Meaningful use today and no focus session all week.
  if (total >= 2 * MIN_PATTERN_MS && !weeklyFocus.some((d) => d.totalMs > 0)) {
    out.push({
      id: "focus-start",
      kind: "focus",
      title: "Start a focus session",
      desc: `${formatUsage(total)} on focus targets today and no focus sessions this week.`,
      cta: "Start",
      icon: "timer-outline",
    });
  }

  return out.slice(0, 2);
}

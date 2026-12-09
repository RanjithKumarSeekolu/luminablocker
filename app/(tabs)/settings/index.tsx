import { Colors, Layout, Radius, Spacing, Typography } from "@/constants/theme";
import {
  isMindfulRemindersEnabled,
  isOverlayEnabled,
  getFocusOption,
  getFocusQuotes,
  getFocusTheme,
  getFocusTimerStyle,
  type FocusOptionKey,
  type FocusTimerStyle,
  getFocusThemes,
  isCallsAllowed,
  isVolumeExitAllowed,
  setMindfulRemindersEnabled,
  setCallsAllowed,
  setFocusOption,
  setFocusQuotes,
  setFocusTheme,
  setFocusTimerStyle,
  setIsVolumeExitAllowed,
  setOverlayEnabled,
} from "@/modules/lumina-blocker";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import Constants from "expo-constants";
import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const readFocusOpts = () =>
  Object.fromEntries(
    (["font", "showTitle", "showClock", "showExitHint"] as FocusOptionKey[]).map(
      (k) => [k, getFocusOption(k)],
    ),
  );

const FONTS = [
  { id: "sans", label: "Sans" },
  { id: "light", label: "Light" },
  { id: "serif", label: "Serif" },
  { id: "mono", label: "Mono" },
];

const FOCUS_SWITCHES: { key: FocusOptionKey; label: string; hint: string }[] = [
  { key: "showTitle", label: "Show “Focus Mode” title", hint: "The heading above the timer." },
  { key: "showClock", label: "Show clock", hint: "The current time above the timer." },
  {
    key: "showExitHint",
    label: "Show exit hint",
    hint: "The hold-to-exit text and bar. Holding volume down still exits.",
  },
];

const TIMER_STYLES: { id: FocusTimerStyle; label: string }[] = [
  { id: "digits", label: "Digits" },
  { id: "ring", label: "Ring" },
  { id: "line", label: "Line" },
  { id: "minimal", label: "Minimal" },
  { id: "clock", label: "Clock" },
];

const APP_VERSION = Constants.expoConfig?.version ?? "1.0.0";

// ─── Section Label ────────────────────────────────────────────────────────────

function SectionLabel({ label }: { label: string }) {
  return <Text style={styles.sectionLabel}>{label}</Text>;
}

// ─── Card ─────────────────────────────────────────────────────────────────────

function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: object;
}) {
  return <View style={[styles.card, style]}>{children}</View>;
}

// ─── Toggle Row ───────────────────────────────────────────────────────────────

function ToggleRow({
  title,
  subtitle,
  value,
  onValueChange,
  topContent,
}: {
  title: string;
  subtitle?: string;
  value: boolean;
  onValueChange: (v: boolean) => void;
  topContent?: React.ReactNode;
}) {
  return (
    <View style={styles.toggleRow}>
      <View style={styles.toggleTextBlock}>
        {topContent}
        <Text style={styles.toggleTitle}>{title}</Text>
        {subtitle ? (
          <Text style={styles.toggleSubtitle}>{subtitle}</Text>
        ) : null}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: Colors.border, true: Colors.primary }}
        thumbColor={Colors.text}
        ios_backgroundColor={Colors.border}
      />
    </View>
  );
}

// ─── Nav Row ──────────────────────────────────────────────────────────────────

function NavRow({
  icon,
  label,
  onPress,
  showDivider = true,
}: {
  icon: React.ReactNode;
  label: string;
  onPress?: () => void;
  showDivider?: boolean;
}) {
  return (
    <>
      <TouchableOpacity
        style={styles.navRow}
        onPress={onPress}
        activeOpacity={0.7}
      >
        <View style={styles.navRowLeft}>
          {icon}
          <Text style={styles.navRowLabel}>{label}</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
      </TouchableOpacity>
      {showDivider && <View style={styles.divider} />}
    </>
  );
}

function readMindfulReminders(): boolean {
  try {
    return isMindfulRemindersEnabled();
  } catch {
    return true;
  }
}

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function SettingsScreen() {
  // Notifications
  const [mindfulReminders, setMindfulReminders] = useState(readMindfulReminders);

  // Appearance
  const [focusModeExitButton, setFocusModeExitButton] = useState(() =>
    isVolumeExitAllowed(),
  );
  const [blockerOverlay, setBlockerOverlay] = useState(() =>
    isOverlayEnabled(),
  );
  const [allowCalls, setAllowCalls] = useState(() => isCallsAllowed());
  const [themes] = useState(() => getFocusThemes());
  const [themeId, setThemeId] = useState(() => getFocusTheme());
  const [timerStyle, setTimerStyle] = useState<FocusTimerStyle>(() =>
    getFocusTimerStyle(),
  );
  const [quotes, setQuotes] = useState(() => getFocusQuotes());
  const [focusOpts, setFocusOpts] = useState<Record<string, string>>(() =>
    readFocusOpts(),
  );

  // Re-read native preferences after returning from Privacy Vault or another
  // screen that may have changed the settings.
  useFocusEffect(
    useCallback(() => {
      setMindfulReminders(readMindfulReminders());
      setFocusModeExitButton(isVolumeExitAllowed());
      setBlockerOverlay(isOverlayEnabled());
      setAllowCalls(isCallsAllowed());
      setThemeId(getFocusTheme());
      setTimerStyle(getFocusTimerStyle());
      setQuotes(getFocusQuotes());
      setFocusOpts(readFocusOpts());
    }, []),
  );

  const handleMindfulRemindersToggle = (value: boolean) => {
    setMindfulReminders(value);
    try {
      setMindfulRemindersEnabled(value);
    } catch {
      // Older native builds do not expose the global reminder setting.
    }
  };

  const handleFocusModeExitToggle = (value: boolean) => {
    setFocusModeExitButton(value);
    setIsVolumeExitAllowed(value);
  };

  const handleThemePick = (id: string) => {
    setThemeId(id);
    setFocusTheme(id);
  };

  const handleFocusOption = (key: FocusOptionKey, value: string) => {
    setFocusOpts((o) => ({ ...o, [key]: value }));
    setFocusOption(key, value);
  };

  const handleTimerStylePick = (s: FocusTimerStyle) => {
    setTimerStyle(s);
    setFocusTimerStyle(s);
  };

  const handleAllowCallsToggle = (value: boolean) => {
    setAllowCalls(value);
    setCallsAllowed(value);
  };

  const handleBlockerOverlayToggle = (value: boolean) => {
    setBlockerOverlay(value);
    setOverlayEnabled(value);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* ── NOTIFICATIONS ── */}
      <SectionLabel label="NOTIFICATIONS" />
      <Card>
        <ToggleRow
          title="Mindful Reminders"
          subtitle="Gentle nudges to breathe and step away from the screen."
          value={mindfulReminders}
          onValueChange={handleMindfulRemindersToggle}
        />
      </Card>

      <View style={styles.sectionGap} />

      {/* ── APPEARANCE ── */}
      <SectionLabel label="APPEARANCE" />
      <Card>
        <ToggleRow
          title="Focus Mode Exit Button"
          subtitle="Enable or disable the exit button during active focus sessions."
          value={focusModeExitButton}
          onValueChange={handleFocusModeExitToggle}
          topContent={
            <Text style={styles.quoteText}>
              "Darkness is the soul's sanctuary."
            </Text>
          }
        />
        <View style={styles.cardDivider} />
        <ToggleRow
          title="Allow Phone Calls"
          subtitle="Let incoming calls through during focus mode."
          value={allowCalls}
          onValueChange={handleAllowCallsToggle}
        />
        <View style={styles.cardDivider} />
        <ToggleRow
          title="Blocker Overlay"
          subtitle="Show a full-screen overlay when a blocked app is opened."
          value={blockerOverlay}
          onValueChange={handleBlockerOverlayToggle}
        />
      </Card>

      <View style={styles.sectionGap} />

      {/* ── FOCUS THEME ── */}
      <SectionLabel label="FOCUS THEME" />
      <View style={styles.themeRow}>
        {themes.map((t) => {
          const selected = t.id === themeId;
          return (
            <TouchableOpacity
              key={t.id}
              style={styles.themeItem}
              activeOpacity={0.8}
              onPress={() => handleThemePick(t.id)}
            >
              <View
                style={[
                  styles.themeSwatch,
                  selected && { borderColor: t.accent, borderWidth: 2 },
                ]}
              >
                <Image
                  source={{ uri: t.preview }}
                  style={StyleSheet.absoluteFill}
                  resizeMode="cover"
                />
                <Text style={[styles.themeSwatchTimer, { color: t.text }]}>
                  25:00
                </Text>
                <View
                  style={[styles.themeSwatchBar, { backgroundColor: t.accent }]}
                />
              </View>
              <Text
                style={[styles.themeName, selected && styles.themeNameSelected]}
              >
                {t.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.sectionGap} />

      {/* ── FOCUS SCREEN ── */}
      <SectionLabel label="TIMER STYLE" />
      <View style={styles.chipRow}>
        {TIMER_STYLES.map((s) => (
          <TouchableOpacity
            key={s.id}
            style={[styles.chip, timerStyle === s.id && styles.chipSelected]}
            activeOpacity={0.8}
            onPress={() => handleTimerStylePick(s.id)}
          >
            <Text
              style={[
                styles.chipText,
                timerStyle === s.id && styles.chipTextSelected,
              ]}
            >
              {s.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.sectionGap} />

      <SectionLabel label="FONT" />
      <View style={styles.chipRow}>
        {FONTS.map((f) => (
          <TouchableOpacity
            key={f.id}
            style={[styles.chip, focusOpts.font === f.id && styles.chipSelected]}
            activeOpacity={0.8}
            onPress={() => handleFocusOption("font", f.id)}
          >
            <Text
              style={[
                styles.chipText,
                focusOpts.font === f.id && styles.chipTextSelected,
              ]}
            >
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.sectionGap} />

      <SectionLabel label="ON THE SCREEN" />
      <Card>
        {FOCUS_SWITCHES.map((s, i) => (
          <React.Fragment key={s.key}>
            {i > 0 && <View style={styles.cardDivider} />}
            <ToggleRow
              title={s.label}
              subtitle={s.hint}
              value={focusOpts[s.key] === "1"}
              onValueChange={(v) => handleFocusOption(s.key, v ? "1" : "0")}
            />
          </React.Fragment>
        ))}
      </Card>

      <View style={styles.sectionGap} />

      <SectionLabel label="CUSTOM QUOTES" />
      <Card>
        <TextInput
          style={styles.quotesInput}
          value={quotes}
          onChangeText={(t) => {
            setQuotes(t);
            setFocusQuotes(t); // saved as you type; no separate Save step
          }}
          multiline
          placeholder={"One quote per line.\nLeave empty to use the theme's own."}
          placeholderTextColor={Colors.textMuted}
          maxLength={2400}
        />
        <Text style={styles.quotesHint}>
          Shown on the focus screen, changing every 2 minutes.
        </Text>
      </Card>

      <View style={styles.sectionGap} />

      {/* ── PRIVACY ── */}
      <SectionLabel label="PRIVACY" />
      <Card style={styles.navCard}>
        <NavRow
          icon={
            <Ionicons
              name="lock-closed-outline"
              size={20}
              color={Colors.text}
              style={styles.navIcon}
            />
          }
          label="App Permissions"
          onPress={() => {
            router.push("/settings/app-permissions");
          }}
        />
        <NavRow
          icon={
            <Ionicons
              name="eye-off-outline"
              size={20}
              color={Colors.text}
              style={styles.navIcon}
            />
          }
          label="Data & Privacy Vault"
          onPress={() => {
            router.push("/settings/data-privacy");
          }}
          showDivider={false}
        />
      </Card>

      <View style={styles.sectionGap} />

      {/* ── ABOUT ── */}
      <View style={styles.aboutSection}>
        {/* Lumina star icon */}
        <View style={styles.aboutIconWrapper}>
          <MaterialCommunityIcons
            name="asterisk"
            size={22}
            color={Colors.primary}
          />
        </View>

        <Text style={styles.aboutTitle}>About Lumina</Text>
        <Text style={styles.aboutBody}>
          A digital sanctuary designed to foster focus{"\n"}and mindful living.
          Crafted for the intentional{"\n"}soul.
        </Text>

        <TouchableOpacity
          onPress={() => Linking.openURL("https://lumina.app/terms")}
        >
          <Text style={styles.aboutLink}>Terms of Service</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => Linking.openURL("https://lumina.app/privacy")}
        >
          <Text style={styles.aboutLink}>Privacy Policy</Text>
        </TouchableOpacity>

        <Text style={styles.versionText}>VERSION {APP_VERSION} (QUIET)</Text>
      </View>
    </ScrollView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.sm },
  chip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipSelected: { borderColor: Colors.primary, backgroundColor: Colors.surfaceSecondary },
  chipText: { color: Colors.textMuted, fontSize: 14 },
  chipTextSelected: { color: Colors.text },
  quotesInput: {
    minHeight: 96,
    padding: Spacing.lg,
    color: Colors.text,
    fontSize: 15,
    textAlignVertical: "top",
  },
  quotesHint: {
    color: Colors.textMuted,
    fontSize: 12,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
  themeRow: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.md },
  themeItem: { width: "30%", flexGrow: 1, alignItems: "center", marginBottom: Spacing.sm },
  themeSwatch: {
    width: "100%",
    aspectRatio: 0.62,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  themeSwatchTimer: { fontSize: 18, fontWeight: "300" },
  themeSwatchBar: { width: "50%", height: 3, marginTop: 10, borderRadius: 2 },
  themeName: { marginTop: Spacing.sm, fontSize: 12, color: Colors.textMuted },
  themeNameSelected: { color: Colors.text },

  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  contentContainer: {
    paddingHorizontal: Layout.screenPadding,
    paddingTop: Spacing.xl,
    paddingBottom: 48,
  },

  // Section label
  sectionLabel: {
    ...Typography.sectionTitle,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },

  sectionGap: {
    height: Layout.sectionGap,
  },

  // Card
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.sm,
    overflow: "hidden",
  },
  navCard: {
    paddingVertical: Spacing.xs,
  },

  // Toggle row
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Layout.cardPadding,
    gap: Spacing.md,
  },
  toggleTextBlock: {
    flex: 1,
    gap: 2,
  },
  toggleTitle: {
    ...Typography.captionStrong,
    color: Colors.text,
  },
  toggleSubtitle: {
    ...Typography.caption,
    color: Colors.textSecondary,
    lineHeight: 17,
    marginTop: 2,
  },
  quoteText: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontStyle: "italic",
    marginBottom: 4,
  },

  // Nav row
  navRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Layout.cardPadding,
    paddingVertical: Spacing.lg,
  },
  navRowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  navIcon: {
    width: 22,
  },
  navRowLabel: {
    ...Typography.captionStrong,
    color: Colors.text,
  },
  cardDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
    marginHorizontal: Layout.cardPadding,
  },

  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
    marginHorizontal: Layout.cardPadding,
  },

  // About
  aboutSection: {
    alignItems: "center",
    paddingTop: Spacing.md,
    gap: Spacing.sm,
  },
  aboutIconWrapper: {
    width: 48,
    height: 48,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surface,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.xs,
  },
  aboutTitle: {
    ...Typography.heading,
    color: Colors.text,
    fontSize: 20,
  },
  aboutBody: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 22,
  },
  aboutLink: {
    ...Typography.body,
    color: Colors.text,
    textDecorationLine: "underline",
    marginTop: 2,
  },
  versionText: {
    ...Typography.caption,
    color: Colors.textMuted,
    letterSpacing: 1.5,
    marginTop: Spacing.sm,
  },
});

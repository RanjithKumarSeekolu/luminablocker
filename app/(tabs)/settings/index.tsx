import {
  Card,
  CardDivider,
  SectionGap,
  SectionLabel,
  ToggleRow,
} from "@/components/SettingsParts";
import { Colors, Layout, Radius, Spacing, Typography } from "@/constants/theme";
import {
  isMindfulRemindersEnabled,
  isOverlayEnabled,
  getFocusOption,
  getFocusTheme,
  getFocusTimerStyle,
  getFocusThemes,
  isCallsAllowed,
  isVolumeExitAllowed,
  setMindfulRemindersEnabled,
  setCallsAllowed,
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
  TouchableOpacity,
  View,
} from "react-native";

const label = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);

const APP_VERSION = Constants.expoConfig?.version ?? "1.0.0";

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
  const [timerStyle, setTimerStyle] = useState(() => getFocusTimerStyle());
  const [font, setFont] = useState(() => getFocusOption("font"));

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
      setFont(getFocusOption("font"));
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

  const handleAllowCallsToggle = (value: boolean) => {
    setAllowCalls(value);
    setCallsAllowed(value);
  };

  const handleBlockerOverlayToggle = (value: boolean) => {
    setBlockerOverlay(value);
    setOverlayEnabled(value);
  };

  const theme = themes.find((t) => t.id === themeId);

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

      <SectionGap />

      {/* ── APPEARANCE ── */}
      <SectionLabel label="BEHAVIOUR" />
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
        <CardDivider />
        <ToggleRow
          title="Allow Phone Calls"
          subtitle="Let incoming calls through during focus mode."
          value={allowCalls}
          onValueChange={handleAllowCallsToggle}
        />
        <CardDivider />
        <ToggleRow
          title="Blocker Overlay"
          subtitle="Show a full-screen overlay when a blocked app is opened."
          value={blockerOverlay}
          onValueChange={handleBlockerOverlayToggle}
        />
      </Card>

      <SectionGap />

      {/* ── FOCUS SCREEN ── */}
      <SectionLabel label="FOCUS SCREEN" />
      <Card style={styles.navCard}>
        <TouchableOpacity
          style={styles.focusRow}
          activeOpacity={0.7}
          onPress={() => router.push("/settings/focus-screen")}
        >
          <View style={styles.focusThumb}>
            {theme ? (
              <Image
                source={{ uri: theme.preview }}
                style={StyleSheet.absoluteFill}
                resizeMode="cover"
              />
            ) : null}
          </View>
          <View style={styles.focusText}>
            <Text style={styles.navRowLabel}>Customize focus screen</Text>
            <Text style={styles.focusSummary}>
              {[theme?.name, label(timerStyle), label(font)].filter(Boolean).join(" · ")}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
        </TouchableOpacity>
      </Card>

      <SectionGap />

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

      <SectionGap />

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
  focusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    paddingHorizontal: Layout.cardPadding,
    paddingVertical: Spacing.md,
  },
  focusThumb: {
    width: 36,
    height: 56,
    borderRadius: Radius.sm / 2,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  focusText: { flex: 1, gap: 2 },
  focusSummary: { ...Typography.caption, color: Colors.textSecondary },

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


  // Card
  navCard: {
    paddingVertical: Spacing.xs,
  },

  // Toggle row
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

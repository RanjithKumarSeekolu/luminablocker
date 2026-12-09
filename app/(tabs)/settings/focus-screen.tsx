import {
  Card,
  CardDivider,
  SectionGap,
  SectionLabel,
  ToggleRow,
} from "@/components/SettingsParts";
import { Colors, Layout, Radius, Spacing } from "@/constants/theme";
import {
  getFocusOption,
  getFocusQuotes,
  getFocusTheme,
  getFocusThemes,
  getFocusTimerStyle,
  setFocusOption,
  setFocusQuotes,
  setFocusTheme,
  setFocusTimerStyle,
  type FocusOptionKey,
  type FocusTimerStyle,
} from "@/modules/lumina-blocker";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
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

const TIMER_STYLES: { id: FocusTimerStyle; label: string }[] = [
  { id: "digits", label: "Digits" },
  { id: "ring", label: "Ring" },
  { id: "line", label: "Line" },
  { id: "minimal", label: "Minimal" },
  { id: "clock", label: "Clock" },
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

function Chips<T extends string>({
  items,
  value,
  onPick,
}: {
  items: { id: T; label: string }[];
  value: string;
  onPick: (id: T) => void;
}) {
  return (
    <View style={styles.chipRow}>
      {items.map((i) => (
        <TouchableOpacity
          key={i.id}
          style={[styles.chip, value === i.id && styles.chipSelected]}
          activeOpacity={0.8}
          onPress={() => onPick(i.id)}
        >
          <Text style={[styles.chipText, value === i.id && styles.chipTextSelected]}>
            {i.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

export default function FocusScreenSettings() {
  const [themes] = useState(() => getFocusThemes());
  const [themeId, setThemeId] = useState(() => getFocusTheme());
  const [timerStyle, setTimerStyle] = useState<FocusTimerStyle>(() => getFocusTimerStyle());
  const [quotes, setQuotes] = useState(() => getFocusQuotes());
  const [opts, setOpts] = useState<Record<string, string>>(() => readFocusOpts());

  const pickOpt = (key: FocusOptionKey, value: string) => {
    setOpts((o) => ({ ...o, [key]: value }));
    setFocusOption(key, value);
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: Spacing.md }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={20} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Focus Screen</Text>
        <View style={styles.backBtnSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <SectionLabel label="THEME" />
        <View style={styles.themeRow}>
          {themes.map((t) => {
            const selected = t.id === themeId;
            return (
              <TouchableOpacity
                key={t.id}
                style={styles.themeItem}
                activeOpacity={0.8}
                onPress={() => {
                  setThemeId(t.id);
                  setFocusTheme(t.id);
                }}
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
                  <Text style={[styles.themeSwatchTimer, { color: t.text }]}>25:00</Text>
                  <View style={[styles.themeSwatchBar, { backgroundColor: t.accent }]} />
                </View>
                <Text style={[styles.themeName, selected && styles.themeNameSelected]}>
                  {t.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <SectionGap />
        <SectionLabel label="TIMER STYLE" />
        <Chips
          items={TIMER_STYLES}
          value={timerStyle}
          onPick={(s) => {
            setTimerStyle(s);
            setFocusTimerStyle(s);
          }}
        />

        <SectionGap />
        <SectionLabel label="FONT" />
        <Chips items={FONTS} value={opts.font} onPick={(f) => pickOpt("font", f)} />

        <SectionGap />
        <SectionLabel label="ON THE SCREEN" />
        <Card>
          {FOCUS_SWITCHES.map((s, i) => (
            <React.Fragment key={s.key}>
              {i > 0 && <CardDivider />}
              <ToggleRow
                title={s.label}
                subtitle={s.hint}
                value={opts[s.key] === "1"}
                onValueChange={(v) => pickOpt(s.key, v ? "1" : "0")}
              />
            </React.Fragment>
          ))}
        </Card>

        <SectionGap />
        <SectionLabel label="CUSTOM QUOTES" />
        <Card>
          <TextInput
            style={styles.quotesInput}
            value={quotes}
            onChangeText={(t) => {
              setQuotes(t);
              setFocusQuotes(t); // saved as you type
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
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  backBtnSpacer: { width: 38, height: 38 },
  headerTitle: { fontSize: 17, fontWeight: "700", color: Colors.text, letterSpacing: 0.3 },
  content: {
    paddingHorizontal: Layout.screenPadding,
    paddingTop: Spacing.lg,
    paddingBottom: 48,
  },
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
});

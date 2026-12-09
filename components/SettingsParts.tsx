import { Colors, Layout, Radius, Spacing, Typography } from "@/constants/theme";
import React from "react";
import { StyleSheet, Switch, Text, View } from "react-native";

export function SectionLabel({ label }: { label: string }) {
  return <Text style={styles.sectionLabel}>{label}</Text>;
}

export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: object;
}) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function CardDivider() {
  return <View style={styles.cardDivider} />;
}

export function SectionGap() {
  return <View style={styles.sectionGap} />;
}

export function ToggleRow({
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
        {subtitle ? <Text style={styles.toggleSubtitle}>{subtitle}</Text> : null}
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

const styles = StyleSheet.create({
  sectionLabel: {
    ...Typography.sectionTitle,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  sectionGap: { height: Layout.sectionGap },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.sm,
    overflow: "hidden",
  },
  cardDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
    marginHorizontal: Layout.cardPadding,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Layout.cardPadding,
    gap: Spacing.md,
  },
  toggleTextBlock: { flex: 1, gap: 2 },
  toggleTitle: { ...Typography.captionStrong, color: Colors.text },
  toggleSubtitle: {
    ...Typography.caption,
    color: Colors.textSecondary,
    lineHeight: 17,
    marginTop: 2,
  },
});

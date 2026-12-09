import { Colors } from "@/constants/theme";
import type { InsightVisual as Visual } from "@/services/insights";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

// Bars (a series over days) or a stacked split (shares of a whole). `compact`
// drops labels for use inside the small home-screen card.
export function InsightVisual({
  visual,
  color,
  compact = false,
}: {
  visual: Visual;
  color: string;
  compact?: boolean;
}) {
  if (visual.kind === "bars") {
    const max = Math.max(...visual.values, 1);
    const h = compact ? 34 : 64;
    return (
      <View style={s.barsRow}>
        {visual.values.map((v, i) => (
          <View key={i} style={s.barCol}>
            <View style={[s.barTrack, { height: h }]}>
              <View
                style={{
                  height: Math.max((v / max) * h, v > 0 ? 4 : 2),
                  borderRadius: 4,
                  backgroundColor: color,
                  opacity: i === visual.highlight ? 1 : v > 0 ? 0.3 : 0.12,
                }}
              />
            </View>
            {!compact && (
              <Text style={[s.barLabel, i === visual.highlight && { color }]}>
                {visual.labels[i] ?? ""}
              </Text>
            )}
          </View>
        ))}
      </View>
    );
  }

  const total = visual.parts.reduce((a, p) => a + p.value, 0) || 1;
  return (
    <View>
      <View style={[s.splitBar, { height: compact ? 8 : 12 }]}>
        {visual.parts.map((p, i) =>
          p.value > 0 ? (
            <View
              key={i}
              style={{
                flex: p.value,
                backgroundColor: color,
                opacity: i === visual.highlight ? 1 : 0.3,
                marginLeft: i === 0 ? 0 : 2,
              }}
            />
          ) : null,
        )}
      </View>
      {!compact && (
        <View style={s.legend}>
          {visual.parts.map((p, i) => (
            <Text key={i} style={[s.legendItem, i === visual.highlight && { color }]}>
              {p.label} {Math.round((p.value / total) * 100)}%
            </Text>
          ))}
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  barsRow: { flexDirection: "row", alignItems: "flex-end", gap: 6 },
  barCol: { flex: 1, alignItems: "center", gap: 6 },
  barTrack: { width: "100%", justifyContent: "flex-end" },
  barLabel: { color: Colors.textMuted, fontSize: 11 },
  splitBar: { flexDirection: "row", borderRadius: 6, overflow: "hidden", backgroundColor: Colors.border },
  legend: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 10 },
  legendItem: { color: Colors.textMuted, fontSize: 12 },
});

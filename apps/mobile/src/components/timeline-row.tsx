import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import { colors } from "@/constants/theme";

type TimelineRowProps = {
  label: string;
  isToday?: boolean;
  children: ReactNode;
};

export function TimelineRow({ label, isToday = false, children }: TimelineRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.rail}>
        {isToday ? (
          <View style={styles.dotToday}>
            <View style={styles.dotTodayInner} />
          </View>
        ) : (
          <View style={styles.dot} />
        )}
        <View style={styles.line}>
          <View style={styles.lineDashes} />
        </View>
      </View>
      <View style={styles.content}>
        <Text style={styles.label}>{label}</Text>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 12,
  },
  rail: {
    width: 24,
    alignItems: "center",
  },
  dotToday: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  dotTodayInner: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.accent,
  },
  dot: {
    width: 10,
    height: 10,
    marginTop: 5,
    borderRadius: 5,
    backgroundColor: colors.rail,
  },
  // Android can't draw a dashed line on one side only, so this clips a box
  // with a full dashed border down to its left edge.
  line: {
    flex: 1,
    width: 2,
    overflow: "hidden",
  },
  lineDashes: {
    flex: 1,
    width: 8,
    marginVertical: -2,
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: colors.rail,
  },
  content: {
    flex: 1,
    gap: 10,
    paddingBottom: 22,
  },
  label: {
    fontSize: 12,
    lineHeight: 20,
    fontWeight: "600",
    letterSpacing: 1,
    color: colors.muted,
  },
});

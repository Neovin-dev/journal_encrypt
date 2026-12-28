import { StyleSheet, Text, View } from "react-native";

import { colors } from "@/constants/theme";

export function EmptyTimeline() {
  return (
    <View style={styles.box}>
      <Text style={styles.title}>No moments yet</Text>
      <Text style={styles.hint}>Tap + to write your first one.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: "center",
    gap: 6,
    paddingVertical: 48,
  },
  title: {
    fontSize: 19,
    fontWeight: "700",
    color: colors.ink,
  },
  hint: {
    fontSize: 15,
    color: colors.muted,
  },
});

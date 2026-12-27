import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors } from "@/constants/theme";

export function RevisitCard() {
  return (
    <View style={styles.card}>
      <Text style={styles.side}>Card · front</Text>
      <Text style={styles.question}>What were you most worried about on Oct 26?</Text>

      <Pressable style={styles.button} accessibilityRole="button">
        <SymbolView
          name={{ android: "refresh", web: "refresh" }}
          size={16}
          tintColor={colors.onDark}
        />
        <Text style={styles.buttonText}>Flip to read</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 210,
    padding: 20,
    gap: 12,
    borderRadius: 18,
    backgroundColor: colors.ink,
  },
  side: {
    fontSize: 12,
    color: colors.onDarkMuted,
  },
  question: {
    fontSize: 21,
    lineHeight: 28,
    fontWeight: "700",
    color: colors.onDark,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 8,
    height: 44,
    marginTop: "auto",
    paddingHorizontal: 18,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.onDarkBorder,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.onDark,
  },
});

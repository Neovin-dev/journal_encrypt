import { SymbolView } from "expo-symbols";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { colors } from "@/constants/theme";

export function HomeHeader() {
  return (
    <View style={styles.header}>
      <View style={styles.titleRow}>
        <Text style={styles.title}>Your journey</Text>
        <Pressable style={styles.search} accessibilityRole="button" accessibilityLabel="Search">
          <SymbolView
            name={{ android: "search", web: "search" }}
            size={20}
            tintColor={colors.ink}
          />
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
      >
        <Pressable style={[styles.chip, styles.chipActive]} accessibilityRole="button">
          <Text style={[styles.chipText, styles.chipTextActive]}>All</Text>
        </Pressable>
        <Pressable style={styles.chip} accessibilityRole="button">
          <Text style={styles.chipText}>This week</Text>
        </Pressable>
        <Pressable style={styles.chip} accessibilityRole="button">
          <Text style={styles.chipText}>Milestones</Text>
        </Pressable>
        {/* Revisit cards come in a later phase.
        <Pressable style={styles.chip} accessibilityRole="button">
          <Text style={styles.chipText}>Revisit</Text>
        </Pressable>
        */}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 18,
    paddingBottom: 12,
    gap: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.ink,
  },
  search: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  chips: {
    gap: 8,
    paddingHorizontal: 20,
  },
  chip: {
    height: 34,
    paddingHorizontal: 14,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    justifyContent: "center",
  },
  chipActive: {
    borderColor: colors.ink,
    backgroundColor: colors.ink,
  },
  chipText: {
    fontSize: 13,
    color: colors.ink,
  },
  chipTextActive: {
    fontWeight: "700",
    color: colors.onDark,
  },
});

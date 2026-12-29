import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors } from "@/constants/theme";

export function BottomBar() {
  return (
    <SafeAreaView style={styles.bar} edges={["bottom"]}>
      <Pressable style={styles.item} accessibilityRole="button" accessibilityLabel="Journey">
        <SymbolView
          name={{ android: "conversion_path", web: "conversion_path" }}
          size={24}
          tintColor={colors.accent}
        />
      </Pressable>
      <Pressable style={styles.item} accessibilityRole="button" accessibilityLabel="Cards">
        <SymbolView
          name={{ android: "filter_none", web: "filter_none" }}
          size={22}
          tintColor={colors.muted}
        />
      </Pressable>

      <Pressable
        style={styles.add}
        accessibilityRole="button"
        accessibilityLabel="New moment"
        onPress={() => router.push("/new-moment")}
      >
        <SymbolView name={{ android: "add", web: "add" }} size={28} tintColor={colors.surface} />
      </Pressable>

      <Pressable style={styles.item} accessibilityRole="button" accessibilityLabel="Calendar">
        <SymbolView
          name={{ android: "calendar_today", web: "calendar_today" }}
          size={22}
          tintColor={colors.muted}
        />
      </Pressable>
      <Pressable
        style={styles.item}
        accessibilityRole="button"
        accessibilityLabel="Profile"
        onPress={() => router.push("/profile")}
      >
        <SymbolView
          name={{ android: "person", web: "person" }}
          size={24}
          tintColor={colors.muted}
        />
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  item: {
    width: 56,
    height: 64,
    alignItems: "center",
    justifyContent: "center",
  },
  // The negative margin lifts the button above the top edge of the bar.
  add: {
    width: 56,
    height: 56,
    marginTop: -32,
    borderRadius: 28,
    borderWidth: 4,
    borderColor: colors.background,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 6px 14px rgba(45, 106, 79, 0.3)",
  },
});

import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BottomBar } from "@/components/bottom-bar";
import { EntryCard } from "@/components/entry-card";
import { HomeHeader } from "@/components/home-header";
import { RevisitCard } from "@/components/revisit-card";
import { colors } from "@/constants/theme";

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <HomeHeader />

      <ScrollView contentContainerStyle={styles.timeline}>
        <View style={styles.row}>
          <View style={styles.rail}>
            <View style={styles.dotToday}>
              <View style={styles.dotTodayInner} />
            </View>
            <View style={styles.line}>
              <View style={styles.lineDashes} />
            </View>
          </View>
          <View style={styles.content}>
            <Text style={styles.label}>TODAY · DAY 42</Text>
            <EntryCard />
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.rail}>
            <View style={styles.dot} />
            <View style={styles.line}>
              <View style={styles.lineDashes} />
            </View>
          </View>
          <View style={styles.content}>
            <Text style={styles.label}>REVISIT · FROM 30 DAYS AGO</Text>
            <RevisitCard />
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.rail}>
            <View style={styles.dot} />
            <View style={styles.line}>
              <View style={styles.lineDashes} />
            </View>
          </View>
          <View style={styles.content}>
            <Text style={styles.label}>YESTERDAY · DAY 41</Text>
            <EntryCard />
          </View>
        </View>
      </ScrollView>

      <BottomBar />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  timeline: {
    paddingTop: 22,
    paddingHorizontal: 18,
    paddingBottom: 48,
  },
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

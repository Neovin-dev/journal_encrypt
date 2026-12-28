import { ScrollView, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BottomBar } from "@/components/bottom-bar";
import { EmptyTimeline } from "@/components/empty-timeline";
import { EntryCard } from "@/components/entry-card";
import { HomeHeader } from "@/components/home-header";
// import { RevisitCard } from "@/components/revisit-card";
import { TimelineRow } from "@/components/timeline-row";
import { colors } from "@/constants/theme";
import { entries } from "@/data/sample-entries";
import { formatDate, isToday } from "@/utils/date";

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <HomeHeader />

      <ScrollView contentContainerStyle={styles.timeline}>
        {entries.length === 0 ? (
          <EmptyTimeline />
        ) : (
          <>
            {/* Revisit cards come in a later phase.
            <TimelineRow label="REVISIT · FROM 30 DAYS AGO">
              <RevisitCard />
            </TimelineRow>
            */}

            {entries.map((entry) => (
              <TimelineRow
                key={entry.id}
                label={formatDate(entry.createdAt, "day")}
                isToday={isToday(entry.createdAt)}
              >
                <EntryCard
                  time={formatDate(entry.createdAt, "time")}
                  title={entry.title}
                  body={entry.body}
                />
              </TimelineRow>
            ))}
          </>
        )}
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
});

import { SymbolView } from "expo-symbols";
import { StyleSheet, Text, View } from "react-native";

import { colors } from "@/constants/theme";

type EntryCardProps = {
  time: string;
  title: string | null;
  body: string;
};

export function EntryCard({ time, title, body }: EntryCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <Text style={styles.meta}>{time}</Text>
        <View style={styles.encrypted}>
          <SymbolView
            name={{ android: "lock", web: "lock" }}
            size={13}
            tintColor={colors.muted}
          />
          <Text style={styles.meta}>encrypted</Text>
        </View>
      </View>

      {title ? <Text style={styles.title}>{title}</Text> : null}
      <Text style={styles.body}>{body}</Text>

      <View style={styles.tags}>
        <View style={[styles.tag, styles.tagAccent]}>
          <Text style={[styles.tagText, styles.tagTextAccent]}>win</Text>
        </View>
        <View style={styles.tag}>
          <Text style={styles.tagText}>code</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 18,
    gap: 10,
    borderRadius: 18,
    backgroundColor: colors.surface,
    boxShadow: "0 4px 14px rgba(28, 35, 33, 0.08)",
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  encrypted: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  meta: {
    fontSize: 12,
    color: colors.muted,
  },
  title: {
    fontSize: 19,
    fontWeight: "700",
    color: colors.ink,
  },
  body: {
    fontSize: 15,
    lineHeight: 23,
    color: colors.body,
  },
  tags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 2,
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 13,
    backgroundColor: colors.neutralSoft,
  },
  tagAccent: {
    backgroundColor: colors.accentSoft,
  },
  tagText: {
    fontSize: 12,
    color: colors.muted,
  },
  tagTextAccent: {
    color: colors.accent,
  },
});

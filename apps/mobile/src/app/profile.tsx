import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { getHealth } from "@/api/health";
import { apiUrl } from "@/config/env";
import { colors } from "@/constants/theme";

type ServerStatus = "checking" | "connected" | "database-down" | "unreachable";

const messages: Record<ServerStatus, string> = {
  checking: "Checking the server…",
  connected: "API OK, database connected",
  "database-down": "The server answers, but its database is down",
  unreachable: "Can't reach the server",
};

async function checkServer(): Promise<ServerStatus> {
  try {
    const health = await getHealth();
    return health.database === "connected" ? "connected" : "database-down";
  } catch {
    return "unreachable";
  }
}

export default function ProfileScreen() {
  const [status, setStatus] = useState<ServerStatus>("checking");

  // Runs once, when the screen opens.
  useEffect(() => {
    checkServer().then(setStatus);
  }, []);

  function handleCheckAgain() {
    setStatus("checking");
    checkServer().then(setStatus);
  }

  const checking = status === "checking";

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.topBar}>
        <Pressable
          style={styles.back}
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={() => router.back()}
        >
          <SymbolView
            name={{ android: "arrow_back", web: "arrow_back" }}
            size={22}
            tintColor={colors.ink}
          />
        </Pressable>
        <Text style={styles.heading}>Profile</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>SERVER</Text>
        <View style={styles.statusRow}>
          <View
            style={[
              styles.dot,
              status === "connected" && styles.dotOk,
              (status === "database-down" || status === "unreachable") && styles.dotProblem,
            ]}
          />
          <Text style={styles.status} accessibilityLiveRegion="polite">
            {messages[status]}
          </Text>
        </View>
        <Text style={styles.detail}>{apiUrl ?? "No server address set"}</Text>
        <Text style={styles.detail}>
          Your moments are saved on this phone, so writing works without the server.
        </Text>

        <Pressable
          style={[styles.button, checking && styles.buttonDisabled]}
          accessibilityRole="button"
          onPress={handleCheckAgain}
          disabled={checking}
        >
          <Text style={styles.buttonText}>Check again</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  back: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  heading: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.ink,
  },
  card: {
    margin: 20,
    padding: 18,
    gap: 10,
    borderRadius: 18,
    backgroundColor: colors.surface,
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.8,
    color: colors.muted,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.rail,
  },
  dotOk: {
    backgroundColor: colors.accent,
  },
  dotProblem: {
    backgroundColor: colors.danger,
  },
  status: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: colors.ink,
  },
  detail: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
  },
  button: {
    alignSelf: "flex-start",
    height: 44,
    marginTop: 6,
    paddingHorizontal: 20,
    borderRadius: 22,
    backgroundColor: colors.accent,
    justifyContent: "center",
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.surface,
  },
});

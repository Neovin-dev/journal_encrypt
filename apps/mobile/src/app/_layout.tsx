import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { colors } from "@/constants/theme";
import { SQLiteProvider } from "expo-sqlite";
import { migrateDatabase } from "@/db/migrations";

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <SQLiteProvider databaseName="moments.db" onInit={migrateDatabase}>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          <Stack.Screen
            name="new-moment"
            options={{ animation: "slide_from_bottom" }}
          />
        </Stack>
      </SQLiteProvider>
    </>
  );
}

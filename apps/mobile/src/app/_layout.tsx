import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { colors } from "@/constants/theme";
import { SQLiteProvider } from "expo-sqlite";
import { migrateDatabase } from "@/db/migrations";
import { DEFAULT_KDF_KEY, deriveVaultKey } from "@/crypto/vault-key";

const started = Date.now();
deriveVaultKey("Banana 42", new Uint8Array(16).fill(1), DEFAULT_KDF_KEY)
  .then((key) => key.encoded("base64"))
  .then((text) => console.log(text, Date.now() - started, "ms"))
  .catch((error) => console.error(error));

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

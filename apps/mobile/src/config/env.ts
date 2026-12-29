import Constants from "expo-constants";

const SERVER_PORT = 3000;

// Where the server is. EXPO_PUBLIC_API_URL wins when it is set (see README.md).
// Without it, in development, the server runs on the same PC as Expo, so we reuse the
// address the phone already loaded the app from. That keeps working when the PC's
// Wi-Fi address changes. EXPO_PUBLIC_ values end up inside the app: never put a secret here.
function findApiUrl(): string | null {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/+$/, "");

  const expoHost = Constants.expoConfig?.hostUri?.split(":")[0];
  return expoHost ? `http://${expoHost}:${SERVER_PORT}` : null;
}

// null means we don't know where the server is.
export const apiUrl = findApiUrl();

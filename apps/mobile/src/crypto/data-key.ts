import { AESEncryptionKey } from "expo-crypto";
import * as SecureStore from "expo-secure-store";

const DATA_KEY_NAME = "data-key";
let cachedKey: AESEncryptionKey | null = null;

export async function createDataKey() {
  const key = await AESEncryptionKey.generate();
  const encodedKey = await key.encoded("base64");
  await SecureStore.setItemAsync(DATA_KEY_NAME, encodedKey);
  cachedKey = key;
}

export async function getDataKey(): Promise<AESEncryptionKey> {
  if (cachedKey) return cachedKey;

  const saved = await SecureStore.getItemAsync(DATA_KEY_NAME);
  if (saved === null) throw new Error("Data key is missing");

  const key = await AESEncryptionKey.import(saved, "base64");
  cachedKey = key;
  return key;
}

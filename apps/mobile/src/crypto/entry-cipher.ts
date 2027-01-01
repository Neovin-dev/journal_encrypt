import {
  AESEncryptionKey,
  AESSealedData,
  aesDecryptAsync,
  aesEncryptAsync,
} from "expo-crypto";
import { getDataKey } from "./data-key";

export type EntryContent = {
  kind: "moment" | "entry";
  title: string | null;
  body: string;
};

export async function encryptEntry(
  id: string,
  content: EntryContent,
): Promise<Uint8Array> {
  let key: AESEncryptionKey = await getDataKey();

  const str_content = JSON.stringify(content);

  let encoded_content = new TextEncoder().encode(str_content);
  let encoded_id = new TextEncoder().encode(id);

  const sealed_data = await aesEncryptAsync(encoded_content, key, {
    additionalData: encoded_id,
  });
  return sealed_data.combined();
}

export async function decryptEntry(
  id: string,
  stored: Uint8Array,
): Promise<EntryContent> {
  const key = await getDataKey();

  const encoded_id = new TextEncoder().encode(id);

  const sealed_data = AESSealedData.fromCombined(stored);

  const unlocked_data = await aesDecryptAsync(sealed_data, key, {
    additionalData: encoded_id,
  });

  const text = new TextDecoder().decode(unlocked_data);

  return JSON.parse(text);
}

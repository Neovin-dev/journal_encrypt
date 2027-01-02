import { AESEncryptionKey, getRandomBytes } from "expo-crypto";
import { argon2, hkdfSync } from "react-native-quick-crypto";

export type KdfSettings = {
  memory: number;
  passes: number;
  parallelism: number;
};

export const DEFAULT_KDF_KEY: KdfSettings = {
  memory: 19456,
  passes: 2,
  parallelism: 1,
};

export function createSalt(): Uint8Array {
  return getRandomBytes(16);
}

function deriveRoot(
  password: string,
  salt: Uint8Array,
  settings: KdfSettings,
): Promise<Uint8Array> {
  const cleanPassword = password.normalize("NFKC");

  return new Promise((resolve, reject) => {
    argon2(
      "argon2id",
      { message: cleanPassword, nonce: salt, tagLength: 32, ...settings },
      (error, result) => {
        if (error) reject(error);
        else resolve(new Uint8Array(result));
      },
    );
  });
}

export async function deriveVaultKey(
  password: string,
  salt: Uint8Array,
  settings: KdfSettings,
): Promise<AESEncryptionKey> {
  const root = await deriveRoot(password, salt, settings);
  const vaultBytes = hkdfSync("sha256", root, "", "vault", 32);

  return AESEncryptionKey.import(new Uint8Array(vaultBytes));
}

# Phase 3: Encryption

**Status:** In progress (started 2026-12-29, before the rest of Phase 2)
**Goal:** Nothing the user writes is stored readable on the phone. A password opens the
journal, and a recovery key opens it if the password is forgotten.

The design and its reasons are in [encryption.md](../study/encryption.md). The developer
writes all the encryption code.

## Stage 1: encrypt every entry (works in Expo Go)

- [x] 1. Install `expo-secure-store` (`pnpm expo install expo-secure-store` in `apps/mobile`).
- [x] 2. `src/crypto/data-key.ts`: `createDataKey` makes 32 random bytes and saves them in
      SecureStore; `getDataKey` loads them, remembers them, and throws if they are missing.
- [ ] 3. `src/crypto/entry-cipher.ts`: type `EntryContent` (`kind`, `title`, `body`),
      `encryptEntry(id, content)` gives bytes, `decryptEntry(id, bytes)` gives the content back.
- [ ] 4. `src/db/migrations.ts`: version 2 creates the data key, then replaces the table with
      `id`, `content` (BLOB), `created_at`, `updated_at`, `deleted_at`. Old test moments are deleted.
- [ ] 5. `src/db/entries.ts`: `createMoment` encrypts, `listEntries` decrypts. Screens don't change.
- [ ] 6. Checks: survives a restart; the stored bytes are unreadable; a changed byte, a wrong
      id and a wrong key all fail; the same text twice gives different bytes.

**What stage 1 does not do yet:** the data key is protected by the phone, not by a password.
Uninstalling the app loses the key and the entries.

## Stage 2: password and recovery key (needs a development build)

- [ ] Choose the Argon2id library (O-4) and make a development build.
- [ ] Password + saved salt → Argon2id → HKDF → vault key, which locks the data key. The login key
      is made the same way in Phase 4 (D-042).
- [ ] Recovery key, shown once, also locks the data key.
- [ ] Screens: create vault, unlock, change password, recover. Lock when the app is left.
- [ ] Remove the unlocked data key from SecureStore.

## Stage 3: fingerprint unlock

- [ ] Keep a copy of the data key in SecureStore that needs a fingerprint to read.

## Done when

- Without the password or recovery key, a copy of the phone's database is useless.
- Changing the password doesn't touch the entries.
- Tests cover encrypting, decrypting and every failure case.

## Notes

- The crypto calls planned for stage 1 were type checked against `expo-crypto` 58.0.9 on
  2026-12-29. They have not been run on the phone.
- The key is created only in the migration. If reading code made a new key whenever the old one
  was missing, it would hide the loss and leave every old entry unreadable.

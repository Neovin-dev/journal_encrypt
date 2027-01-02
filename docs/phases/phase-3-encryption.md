# Phase 3: Encryption

**Status:** In progress (started 2026-12-29, before the rest of Phase 2)
**Goal:** Nothing the user writes is stored readable on the phone. A password opens the
journal, and a recovery key opens it if the password is forgotten.

The design and its reasons are in [encryption.md](../study/encryption.md). The developer
writes all the encryption code.

## Stage 1: encrypt every entry (works in Expo Go). Done 2027-01-02

- [x] 1. Install `expo-secure-store` (`pnpm expo install expo-secure-store` in `apps/mobile`).
- [x] 2. `src/crypto/data-key.ts`: `createDataKey` makes 32 random bytes and saves them in
      SecureStore; `getDataKey` loads them, remembers them, and throws if they are missing.
- [x] 3. `src/crypto/entry-cipher.ts`: type `EntryContent` (`kind`, `title`, `body`),
      `encryptEntry(id, content)` gives bytes, `decryptEntry(id, bytes)` gives the content back.
- [x] 4. `src/db/migrations.ts`: version 2 creates the data key, then replaces the table with
      `id`, `content` (BLOB), `created_at`, `updated_at`, `deleted_at`. Old test moments are deleted.
- [x] 5. `src/db/entries.ts`: `createMoment` encrypts, `listEntries` decrypts. Screens don't change.
- [x] 6. Checks (2027-01-02): works on the phone. On the PC: survives a restart; the stored
      bytes are unreadable; a changed byte, a wrong id and a wrong key all fail; the same text
      twice gives different bytes.

**What stage 1 does not do yet:** the data key is protected by the phone, not by a password.
Uninstalling the app loses the key and the entries.

## Stage 2: password and recovery key (needs a development build)

- [ ] 1a. Android tools on the PC (D-046): JDK 17, Android Studio, SDK Platform 37.0, `ANDROID_HOME`,
      `JAVA_HOME`, USB debugging. The PC side is done (2027-01-02). Left: `adb devices` lists the phone.
      React Native 0.88 uses Gradle 9.4.1, which can't run on Java 27, so Java 17 is needed.
- [ ] 1b. A plain development build with `expo-dev-client`, before adding any library, so a tool
      problem and a library problem can't be mixed up. First on the virtual phone
      `Medium_Phone_API_37.0` (built and installed 2027-01-02), then on the real one.
- [ ] 1c. Development build with `react-native-quick-crypto` (D-048). Built 2027-01-02 and the library is
      inside the app; left: see it work on the phone, which step 2 does. Needs
      `react-native-nitro-modules` 0.36 or newer on React Native 0.88. It is a separate app from
      Expo Go, so it starts with an empty journal.
- [ ] 2. `src/crypto/vault-key.ts`: password + saved salt → Argon2id → HKDF → vault key. The login key is made the same way in
      Phase 4 (D-042). Measure Argon2id on the phone; OWASP's minimum is 19 MiB, 2 passes, 1 lane.
- [ ] 3. Lock and unlock the data key with the vault key (box 1).
- [ ] 4. Table version 3: one row with the salt, the Argon2id settings and the boxes.
- [ ] 5. Screens: create the password, unlock. The data key leaves SecureStore here.
- [ ] 6. Recovery key, shown once, also locks the data key (box 2).
- [ ] 7. Change password, recover, and lock when the app is left.

## Stage 3: fingerprint unlock

- [ ] Keep a copy of the data key in SecureStore that needs a fingerprint to read.

## Done when

- Without the password or recovery key, a copy of the phone's database is useless.
- Changing the password doesn't touch the entries.
- Tests cover encrypting, decrypting and every failure case.

## Notes

- The crypto calls planned for stage 1 were type checked against `expo-crypto` 58.0.9 on
  2026-12-29. The developer confirmed stage 1 on the phone on 2027-01-02.
- The key is created only in the migration. If reading code made a new key whenever the old one
  was missing, it would hide the loss and leave every old entry unreadable.

# How encryption works in Moments

Last updated 2027-01-02. This is the design. Each part says which stage builds it; the task
list and progress are in [phase-3-encryption.md](../phases/phase-3-encryption.md).

**Contents:** [The idea](#1-the-idea) · [Words](#2-words-to-know) · [Keys](#3-the-keys) ·
[Flows](#4-the-flows) · [What is stored where](#5-what-is-stored-where) ·
[When something goes wrong](#6-when-something-goes-wrong) ·
[What it can't protect](#7-what-it-cant-protect-against) · [Code](#8-where-the-code-lives) ·
[Test yourself](#9-test-yourself)

## 1. The idea

Think of a safe inside a house.

- **Your entries** are in the safe.
- **The data key** is the only key that opens the safe.
- That key is kept in two small locked boxes. **Your password** opens one, and **your
  recovery key** opens the other.
- **Our server** can store a copy of the safe and the locked boxes. It can't open any of them.

```
password ──► vault key ──► opens box 1 ─┐
                                        ├─► data key ──► opens every entry
recovery key ──────────► opens box 2 ─┘
```

**One password, two keys (D-042).** The user has one password. The phone makes two keys from it:

```
                          ┌─► login key ──► sent to the server, to log in
password + salt ──► root ─┤
        (Argon2id)        └─► vault key ──► never leaves the phone
                     (HKDF)
```

Neither key can be worked out from the other, so the server can check the login key but can't
open the box. The password itself is never sent.

## 2. Words to know

| Word | Meaning |
|---|---|
| **Encrypt / decrypt** | Lock text so it looks random / unlock it again |
| **AES-256-GCM** | The cipher we use. It hides the text and also notices changes |
| **Key** | 32 random bytes. The same key locks and unlocks |
| **Nonce** | A random number used once for each save, so the same text never looks the same twice. Not secret |
| **Tag** | A 16-byte seal. With the wrong key or a changed byte, decrypting fails |
| **Additional data** | Extra information that is checked but not hidden. We use the entry's `id` |
| **Argon2id** | Turns a password into a key, slowly on purpose, so guessing passwords is expensive |
| **Salt** | A random value mixed in with the password, so two people with the same password get different keys. Not secret |
| **HKDF** | Splits one strong key into several separate keys, using a label for each |
| **SecureStore** | Small storage on the phone, protected by Android's Keystore |

## 3. The keys

| Secret | How it is made | Where it is kept |
|---|---|---|
| **Data key** | 32 random bytes, made once | In memory while unlocked. Saved only in locked form (stage 1: in SecureStore) |
| **Password** | Chosen by the user | In the user's head |
| **Login key** | Password + salt, through Argon2id, then HKDF with the label "login" | Never saved on the phone. The server saves only its hash |
| **Vault key** | Password + salt, through Argon2id, then HKDF with the label "vault" | In memory for a moment, then dropped |
| **Recovery key** | A long random code, shown once | On paper or in a password manager |

**Why not encrypt entries with the password directly?** Changing the password would mean
encrypting every entry again, and a recovery key would be impossible. With a data key in the
middle, only one small box is locked again.

### How long each value lives

| Value | Made | Saved? | Changes when |
|---|---|---|---|
| Salt | At vault creation | Yes, openly, next to box 1 | The password changes |
| Data key | Once, at first start | Only locked, in box 1 and box 2 | Never |
| Vault key and login key | Again each time the password is typed | No | The password or salt changes |
| Box 1 | At vault creation | Yes | The password changes |
| Box 2 | At vault creation | Yes | A new recovery key is made |
| Nonce | At every save or lock | Yes, at the front of the encrypted bytes | Every time |

The salt must be saved: the same password with a different salt gives a different key, and box 1
would never open again.

## 4. The flows

### Save an entry (stage 1)

```
{ kind, title, body }
   │ JSON.stringify
text
   │ TextEncoder
bytes
   │ AES-256-GCM  ◄── data key, new nonce, entry id
nonce + encrypted bytes + tag
   │
SQLite, column `content`
```

### Read an entry (stage 1)

```
SQLite, column `content`
   │ AES-256-GCM  ◄── data key, same entry id
   │ checks the tag first; if it doesn't match, it stops with an error
bytes
   │ TextDecoder, JSON.parse
{ kind, title, body } ──► shown on the screen, never saved as plain text
```

### First start (stage 1)

1. The database update to version 2 makes the data key and saves it in SecureStore.
2. The new table is created.
3. From then on the app only loads the key. If it is missing, the app reports an error and never
   makes a new one, because a new key can't open the old entries.

### Create the vault (stage 2)

1. The user chooses a password.
2. Argon2id turns the password and a new random salt into the vault key.
3. The vault key locks the data key: box 1.
4. The app makes a recovery key, which also locks the data key: box 2.
5. The user sees the recovery key once and confirms it is written down.
6. Both boxes, the salt and the Argon2id settings are saved. The unlocked data key is removed
   from SecureStore.

Existing entries aren't touched, because the data key stays the same.

### Unlock and lock (stage 2)

1. The user types the password.
2. Argon2id makes the vault key again, using the saved salt and settings.
3. The vault key tries to open box 1. **Wrong password:** the tag doesn't match, so it fails. The
   app never needs to save the password to check it.
4. **Right password:** the data key is in memory and the journal opens.
5. **Locking** drops the data key and the decrypted entries from memory.

### Change the password (stage 2)

1. Open box 1 with the old password. This gives the data key.
2. Make a new salt. The new password and new salt give a new vault key and login key.
3. Lock the **same** data key with the new vault key: a new box 1. Entries and box 2 don't change.
4. With sync on, send the old login key as proof, with the new login key, salt and box 1. The
   server replaces all three in one transaction; saving only some could lock the user out.

### Forgot the password (stage 2)

Open box 2 with the recovery key, choose a new password, and make a new box 1. Without the
recovery key nobody can help, including us.

### Fingerprint (stage 3)

A copy of the data key is kept in SecureStore and Android releases it only after a fingerprint.
If the phone's fingerprints change, that copy stops working and the app asks for the vault
password again.

### Sync (Phases 4 and 5)

```
phone A                      server                       phone B
encrypted entry ──────► stores it as it is ──────► decrypts with the data key
```

Entries are encrypted before they leave the phone. The server only checks who is logged in.

### New phone (Phases 4 and 5)

1. Type the email and password. The server returns the salt for that email.
2. The phone makes the login key and the vault key.
3. The server hashes the login key and compares it with the saved hash. If they match, it sends
   the locked boxes and the encrypted entries.
4. The vault key opens box 1 on the phone, and the data key opens the entries.

*Still to decide in Phase 4:* how the recovery key proves who the user is to the server, and what
the server answers when the email doesn't exist (it shouldn't reveal that).

The user types one password, once.

## 5. What is stored where

| Data | On the phone | On our server |
|---|---|---|
| Title, text, kind | Encrypted | Encrypted |
| When it was written | Readable (for sorting) | Encrypted |
| Entry id, change time, deleted or not | Readable | Readable (sync needs them) |
| Data key | Stage 1: in SecureStore. Stage 2: locked | Locked |
| Salt and Argon2id settings | Readable (not secret) | Readable (not secret) |
| Password, vault key, recovery key | Not stored | Never sent |
| Login key | Not stored | Only a hash |

The server can also see the account, the number of entries, their rough size, sync times and the
IP address.

*Still to decide in Phase 5:* how the written time gets into the encrypted part that is synced. In
stage 1 it is only a readable column on the phone.

## 6. When something goes wrong

| What happens | Result |
|---|---|
| Someone copies the phone's database file | They see ids, times and random-looking bytes |
| Our server is hacked | Same, plus the locked boxes. They must guess the password, and Argon2id makes each guess slow |
| Someone learns the login key (not the password) | They can download encrypted data and possibly delete it, but can't read it |
| Someone learns the password | They can log in and read everything. This is the cost of having one password |
| A stored byte is changed, or text is moved to another entry | Decrypting fails with an error |
| The app is uninstalled in stage 1 | The key and the entries are lost |
| The app is uninstalled after sync exists | Log in, type the password, and synced entries come back |
| Password **and** recovery key are lost | The entries can't be recovered |

## 7. What it can't protect against

- Someone holding the phone while the journal is unlocked.
- Malware, a malicious keyboard, or screenshots.
- A weak password, if someone has the locked box and can keep guessing.
- Someone who already has the data key. Changing the password doesn't change the data key.
- In stage 1 only: someone who can open the app, because there is no password yet.

## 8. Where the code lives

All in `apps/mobile/src/`. Stage 1 is built; stage 2 is next.

| File | Job | Stage |
|---|---|---|
| `crypto/data-key.ts` | Makes, saves and loads the data key | 1 |
| `crypto/entry-cipher.ts` | Encrypts and decrypts one entry. Knows no SQL | 1 |
| `db/migrations.ts` | Version 2: makes the key and the new table | 1 |
| `db/entries.ts` | Encrypts before `INSERT`, decrypts after `SELECT` | 1 |
| `crypto/vault-key.ts` | Turns the password and salt into the vault key. Saves nothing | 2 |
| Vault files and screens | Create, unlock, change password, recover | 2 |

Screens call `createMoment` and `listEntries` as before and never touch keys.

**Rules for this code**

1. Never log a key, a password or decrypted text.
2. Never reuse a nonce. Let `expo-crypto` make a new one each time.
3. Never hide a decrypt error by showing empty text.
4. Never invent a cipher. Use the library's functions.
5. Encrypt before anything leaves the phone.

**Libraries:** `expo-crypto` for AES (D-041) and `expo-secure-store` for the key. Argon2id
and HKDF come from `react-native-quick-crypto` (D-048), which needs a development build.

## 9. Test yourself

1. Why isn't the password used directly to encrypt entries?
2. What happens to old entries when the password changes?
3. Why must every save use a new nonce, and why can it be stored openly?
4. How does the app know a password is wrong without saving it?
5. The server is hacked. What does the attacker have?
6. What happens if the salt is lost?

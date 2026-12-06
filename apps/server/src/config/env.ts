// The only file that reads process.env. Everything else imports `config`.
// Values are checked once at startup, so a bad .env stops the server
// immediately with a clear message instead of failing on some request later.

function readRequired(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(
      `Missing environment variable ${name}. Add it to .env (see .env.example).`,
    );
  }
  return value;
}

function readPort(name: string, fallback: number): number {
  const raw = process.env[name]?.trim();
  if (!raw) return fallback;

  const value = Number(raw);
  if (!Number.isInteger(value) || value < 1 || value > 65535) {
    throw new Error(
      `${name} must be a whole number between 1 and 65535, got "${raw}".`,
    );
  }
  return value;
}

export const config = Object.freeze({
  port: readPort("PORT", 3000),
  databaseUrl: readRequired("DATABASE_URL"),
});

export type Config = typeof config;

import type { HealthResponse } from "@journal_app/shared";

import { apiUrl } from "@/config/env";

// Longer than the 2 seconds the server itself waits for its database.
const TIMEOUT_MS = 5000;

function isHealthResponse(value: unknown): value is HealthResponse {
  if (typeof value !== "object" || value === null || !("database" in value)) return false;
  return value.database === "connected" || value.database === "disconnected";
}

// Asks the server how it is doing. Throws if there is no usable answer.
export async function getHealth(): Promise<HealthResponse> {
  if (!apiUrl) throw new Error("The server address is not set.");

  // Without this, a server that never answers would keep the screen waiting.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    // The server answers 503 when its database is down. That is still an answer,
    // so we look at the body and not at the status code.
    const response = await fetch(`${apiUrl}/api/health`, { signal: controller.signal });
    const body: unknown = await response.json();
    if (!isHealthResponse(body)) throw new Error("Unexpected answer from the server.");
    return body;
  } finally {
    clearTimeout(timer);
  }
}

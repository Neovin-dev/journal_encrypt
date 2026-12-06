// Builds the Express app. It doesn't start listening (index.ts does that),
// so tests can create an app with their own pool and call it directly.

import express from "express";
import type { Pool } from "pg";
import { createApiRouter } from "./routes/index.js";

export interface AppDeps {
  pool: Pool;
}

export function createApp(deps: AppDeps) {
  const app = express();

  app.use(express.json());
  app.use("/api", createApiRouter(deps));

  return app;
}

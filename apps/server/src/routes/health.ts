// GET /api/health
// Task 7 (yours): use deps.pool to check the database and answer accordingly.

import { Router } from "express";
import type { AppDeps } from "../app.js";
import { createGetHealth } from "../controller/health.js";

export function createHealthRouter(deps: AppDeps): Router {
  const router = Router();

  router.get("/", createGetHealth(deps));

  return router;
}

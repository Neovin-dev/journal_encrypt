// GET /api/health
// Task 7 (yours): use deps.pool to check the database and answer accordingly.

import { Router } from "express";
import type { AppDeps } from "../app.js";

export function createHealthRouter(_deps: AppDeps): Router {
  const router = Router();

  router.get("/", (_req, res) => {
    res.json({ status: "ok", message: "Server is running" });
  });

  return router;
}

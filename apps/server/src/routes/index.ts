// Collects every route under /api. Add new routers here.

import { Router } from "express";
import type { AppDeps } from "../app.js";
import { createHealthRouter } from "./health.js";

export function createApiRouter(deps: AppDeps): Router {
  const router = Router();

  router.use("/health", createHealthRouter(deps));

  return router;
}

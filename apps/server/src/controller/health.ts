import type { AppDeps } from "../app.js";
import type { Request, Response } from "express";
import { checkConnection } from "../db/pool.js";
import type { HealthResponse } from "@journal_app/shared";

export function createGetHealth(deps: AppDeps) {
  return async (_req: Request, res: Response<HealthResponse>) => {
    try {
      await checkConnection(deps.pool);
      res.status(200).json({ database: "connected" });
    } catch (error) {
      res.status(503).json({ database: "disconnected" });
      console.error("error", error);
    }
  };
}

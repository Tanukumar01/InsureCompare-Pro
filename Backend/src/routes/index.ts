import { Router } from "express";

import { authRouter } from "./auth.route.js";
import { comparisonRouter } from "./comparison.route.js";
import { documentRouter } from "./document.route.js";

export const apiRouter = Router();

apiRouter.get("/health", (_req, res) => {
  res.json({ ok: true });
});

apiRouter.use("/auth", authRouter);
apiRouter.use("/documents", documentRouter);
apiRouter.use("/comparisons", comparisonRouter);

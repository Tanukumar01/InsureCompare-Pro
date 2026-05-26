import { Router } from "express";
import { z } from "zod";

import { comparisonController } from "../controllers/comparison.controller.js";
import { authenticate, authenticateSse } from "../middlewares/auth.middleware.js";
import { validateBody, validateParams } from "../middlewares/validate.middleware.js";
import { asyncHandler } from "../utils/async-handler.js";

const createComparisonSchema = z.object({
  referenceDocumentId: z.uuid(),
  comparisonDocumentIds: z.array(z.uuid()).min(1),
});

const jobParamsSchema = z.object({
  jobId: z.uuid(),
});

export const comparisonRouter = Router();

comparisonRouter.get(
  "/:jobId/stream",
  authenticateSse,
  validateParams(jobParamsSchema),
  asyncHandler(comparisonController.stream),
);

comparisonRouter.use(authenticate);
comparisonRouter.get("/", asyncHandler(comparisonController.list));
comparisonRouter.post(
  "/",
  validateBody(createComparisonSchema),
  asyncHandler(comparisonController.create),
);
comparisonRouter.get(
  "/:jobId",
  validateParams(jobParamsSchema),
  asyncHandler(comparisonController.get),
);

import type { Request, Response } from "express";

import { comparisonService } from "../services/comparison.service.js";
import { progressService } from "../services/progress.service.js";

export const comparisonController = {
  async create(req: Request, res: Response) {
    const job = await comparisonService.createJob(
      req.user!.id,
      req.body.referenceDocumentId,
      req.body.comparisonDocumentIds,
    );

    res.status(202).json(job);
  },

  async list(req: Request, res: Response) {
    const jobs = await comparisonService.listJobs(req.user!.id);
    res.json({ jobs });
  },

  async get(req: Request, res: Response) {
    const jobId = Array.isArray(req.params.jobId) ? req.params.jobId[0] : req.params.jobId;
    const job = await comparisonService.getJob(req.user!.id, jobId);
    res.json({ job });
  },

  async stream(req: Request, res: Response) {
    const jobId = Array.isArray(req.params.jobId) ? req.params.jobId[0] : req.params.jobId;

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders();

    const unsubscribe = progressService.subscribe(jobId, (event) => {
      res.write(`data: ${JSON.stringify(event)}\n\n`);
    });

    const keepAlive = setInterval(() => {
      res.write(": ping\n\n");
    }, 15000);

    req.on("close", () => {
      clearInterval(keepAlive);
      unsubscribe();
      res.end();
    });
  },
};

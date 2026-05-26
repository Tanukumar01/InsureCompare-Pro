import { randomUUID } from "node:crypto";

import { comparisonRepo } from "../repos/comparison.repo.js";
import { documentRepo } from "../repos/document.repo.js";
import { AppError } from "../utils/app-error.js";
import { llmService } from "./llm.service.js";
import { progressService } from "./progress.service.js";

export const comparisonService = {
  async createJob(ownerId: string, referenceDocumentId: string, comparisonDocumentIds: string[]) {
    const referenceDocument = await documentRepo.findById(referenceDocumentId, ownerId);

    if (!referenceDocument) {
      throw new AppError("Reference document not found", 404);
    }

    if (referenceDocument.type !== "reference") {
      throw new AppError("Selected reference document is not a placement slip", 400);
    }

    if (referenceDocument.status !== "processed" || !referenceDocument.extractedText) {
      throw new AppError("Reference document is not ready for comparison", 400);
    }

    const comparisonDocuments = await documentRepo.findManyByIds(comparisonDocumentIds, ownerId);

    if (comparisonDocuments.length !== comparisonDocumentIds.length) {
      throw new AppError("One or more comparison documents were not found", 404);
    }

    const invalidDocument = comparisonDocuments.find(
      (document) =>
        document.type !== "comparison" ||
        document.status !== "processed" ||
        !document.extractedText,
    );

    if (invalidDocument) {
      throw new AppError(
        `Document "${invalidDocument.originalName}" is not ready for comparison`,
        400,
      );
    }

    const jobId = randomUUID();

    await comparisonRepo.createJob({
      id: jobId,
      ownerId,
      referenceDocumentId,
      status: "queued",
      totalDocuments: comparisonDocuments.length,
      processedDocuments: 0,
      failedDocuments: 0,
    });

    await comparisonRepo.createJobItems(
      comparisonDocuments.map((document) => ({
        id: randomUUID(),
        jobId,
        comparisonDocumentId: document.id,
        status: "queued",
      })),
    );

    progressService.publish({
      type: "job.queued",
      jobId,
      message: "Comparison job queued",
      progress: 0,
    });

    setImmediate(() => {
      void this.processJob(jobId);
    });

    return { jobId };
  },

  async processJob(jobId: string) {
    const job = await comparisonRepo.findJobByIdForWorker(jobId);

    if (!job) {
      return;
    }

    if (!job.referenceDocument.extractedText) {
      await comparisonRepo.updateJob(job.id, {
        status: "failed",
        startedAt: new Date(),
        completedAt: new Date(),
      });

      progressService.publish({
        type: "job.failed",
        jobId,
        message: "Reference document does not contain extracted text",
        progress: 100,
      });
      return;
    }

    await comparisonRepo.updateJob(job.id, {
      status: "processing",
      startedAt: new Date(),
    });

    progressService.publish({
      type: "job.started",
      jobId,
      message: "Comparison started",
      progress: 0,
    });

    let processedDocuments = 0;
    let failedDocuments = 0;

    for (const item of job.items) {
      const documentName = item.comparisonDocument.originalName;
      const documentText = item.comparisonDocument.extractedText;

      await comparisonRepo.updateJobItem(item.id, {
        status: "processing",
        startedAt: new Date(),
      });

      progressService.publish({
        type: "document.started",
        jobId,
        documentId: item.comparisonDocumentId,
        documentName,
        message: `Processing ${documentName}`,
        progress: Math.round((processedDocuments / job.totalDocuments) * 100),
      });

      try {
        if (!documentText) {
          throw new AppError("Extracted text is missing for this document", 400);
        }

        const findings = await llmService.compareDocuments(
          job.referenceDocument.extractedText,
          documentText,
          documentName,
        );

        processedDocuments += 1;

        await comparisonRepo.updateJobItem(item.id, {
          status: "completed",
          mismatchData: findings.mismatches,
          summary: findings.summary,
          completedAt: new Date(),
          errorMessage: null,
        });

        await comparisonRepo.updateJob(job.id, {
          processedDocuments,
          failedDocuments,
        });

        progressService.publish({
          type: "document.completed",
          jobId,
          documentId: item.comparisonDocumentId,
          documentName,
          message: `${documentName} processed`,
          summary: findings.summary,
          progress: Math.round(((processedDocuments + failedDocuments) / job.totalDocuments) * 100),
        });
      } catch (error) {
        failedDocuments += 1;
        const message = error instanceof Error ? error.message : "Document comparison failed";

        await comparisonRepo.updateJobItem(item.id, {
          status: "failed",
          errorMessage: message,
          completedAt: new Date(),
        });

        await comparisonRepo.updateJob(job.id, {
          processedDocuments,
          failedDocuments,
        });

        progressService.publish({
          type: "document.failed",
          jobId,
          documentId: item.comparisonDocumentId,
          documentName,
          message: `${documentName} failed`,
          error: message,
          progress: Math.round(((processedDocuments + failedDocuments) / job.totalDocuments) * 100),
        });
      }
    }

    const finalStatus =
      processedDocuments > 0 && failedDocuments > 0
        ? "completed_with_errors"
        : processedDocuments > 0
          ? "completed"
          : "failed";

    await comparisonRepo.updateJob(job.id, {
      status: finalStatus,
      processedDocuments,
      failedDocuments,
      completedAt: new Date(),
    });

    progressService.publish({
      type: finalStatus === "failed" ? "job.failed" : "job.completed",
      jobId,
      message:
        finalStatus === "completed_with_errors"
          ? "Comparison finished with some document failures"
          : finalStatus === "completed"
            ? "Comparison completed"
            : "Comparison failed",
      progress: 100,
    });
  },

  async getJob(ownerId: string, jobId: string) {
    const job = await comparisonRepo.findJobById(jobId, ownerId);

    if (!job) {
      throw new AppError("Comparison job not found", 404);
    }

    return job;
  },

  async listJobs(ownerId: string) {
    return comparisonRepo.listJobsByOwner(ownerId);
  },
};

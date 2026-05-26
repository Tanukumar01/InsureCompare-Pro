import { randomUUID } from "node:crypto";

import { comparisonRepo } from "../repos/comparison.repo.js";
import { documentRepo } from "../repos/document.repo.js";
import { AppError } from "../utils/app-error.js";
import { cloudinaryService } from "./cloudinary.service.js";
import { fileExtractorService } from "./file-extractor.service.js";

type DocumentType = "reference" | "comparison";

export const documentService = {
  async uploadOne(
    ownerId: string,
    type: DocumentType,
    file: Express.Multer.File | undefined,
  ) {
    if (!file) {
      throw new AppError("A file is required", 400);
    }

    const documentId = randomUUID();
    const uploadedFile = await cloudinaryService.uploadDocument({
      documentId,
      ownerId,
      type,
      file,
    });

    const savedDocument = await documentRepo.create({
      id: documentId,
      ownerId,
      type,
      status: "uploaded",
      originalName: file.originalname,
      mimeType: file.mimetype || "application/octet-stream",
      filePath: uploadedFile.secureUrl,
    });

    if (!savedDocument) {
      throw new AppError("Unable to create document record", 500);
    }

    try {
      const extractedText = await fileExtractorService.extractText(
        file.buffer,
        file.originalname,
        file.mimetype,
      );
      const updatedDocument = await documentRepo.updateExtraction(documentId, ownerId, {
        status: "processed",
        extractedText,
        extractionError: null,
      });

      return updatedDocument;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Text extraction failed";
      const updatedDocument = await documentRepo.updateExtraction(documentId, ownerId, {
        status: "failed",
        extractedText: null,
        extractionError: message,
      });

      return updatedDocument;
    }
  },

  async uploadMany(
    ownerId: string,
    type: DocumentType,
    files: Express.Multer.File[] | undefined,
  ) {
    if (!files || files.length === 0) {
      throw new AppError("At least one file is required", 400);
    }

    return Promise.all(files.map((file) => this.uploadOne(ownerId, type, file)));
  },

  async listByOwner(ownerId: string) {
    return documentRepo.listByOwner(ownerId);
  },

  async deleteOne(ownerId: string, documentId: string) {
    const document = await documentRepo.findById(documentId, ownerId);

    if (!document) {
      throw new AppError("Document not found", 404);
    }

    if (document.type === "reference") {
      const linkedJob = await comparisonRepo.findReferenceJobByDocumentId(ownerId, documentId);

      if (linkedJob) {
        throw new AppError(
          "This placement slip is already used in a comparison job and cannot be deleted.",
          409,
        );
      }
    }

    if (document.type === "comparison") {
      const linkedItem = await comparisonRepo.findComparisonItemByDocumentId(ownerId, documentId);

      if (linkedItem) {
        throw new AppError(
          "This policy document is already used in a comparison job and cannot be deleted.",
          409,
        );
      }
    }

    await cloudinaryService.deleteDocument({
      documentId: document.id,
      ownerId,
      type: document.type,
      fileName: document.originalName,
    });

    await documentRepo.deleteById(documentId, ownerId);
  },
};

import { extname } from "node:path";

import { Router } from "express";
import multer from "multer";

import { documentController } from "../controllers/document.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { asyncHandler } from "../utils/async-handler.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
  fileFilter: (_req, file, callback) => {
    const allowedMimeTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel",
      "text/plain",
      "text/markdown",
      "application/json",
    ];
    const extension = extname(file.originalname).toLowerCase();
    const allowedExtensions = [".pdf", ".docx", ".xlsx", ".xls", ".txt", ".md", ".json"];

    if (allowedMimeTypes.includes(file.mimetype) || allowedExtensions.includes(extension)) {
      callback(null, true);
      return;
    }

    callback(new Error("Unsupported file type"));
  },
});

export const documentRouter = Router();

documentRouter.use(authenticate);
documentRouter.get("/", asyncHandler(documentController.list));
documentRouter.post(
  "/reference",
  upload.single("file"),
  asyncHandler(documentController.uploadReference),
);
documentRouter.post(
  "/comparison",
  upload.array("files"),
  asyncHandler(documentController.uploadComparison),
);
documentRouter.delete("/:documentId", asyncHandler(documentController.remove));

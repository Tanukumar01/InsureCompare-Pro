import type { Request, Response } from "express";

import { documentService } from "../services/document.service.js";

export const documentController = {
  async uploadReference(req: Request, res: Response) {
    const document = await documentService.uploadOne(req.user!.id, "reference", req.file);
    res.status(201).json({ document });
  },

  async uploadComparison(req: Request, res: Response) {
    const documents = await documentService.uploadMany(req.user!.id, "comparison", req.files as Express.Multer.File[]);
    res.status(201).json({ documents });
  },

  async list(req: Request, res: Response) {
    const documents = await documentService.listByOwner(req.user!.id);
    res.json({ documents });
  },

  async remove(req: Request, res: Response) {
    const documentId = Array.isArray(req.params.documentId)
      ? req.params.documentId[0]
      : req.params.documentId;

    await documentService.deleteOne(req.user!.id, documentId);
    res.status(204).send();
  },
};

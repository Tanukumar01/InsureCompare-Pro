import { createHash } from "node:crypto";
import { extname } from "node:path";

import { env } from "../config/env.js";
import { AppError } from "../utils/app-error.js";

type UploadDocumentParams = {
  documentId: string;
  ownerId: string;
  type: "reference" | "comparison";
  file: Express.Multer.File;
};

type CloudinaryUploadResponse = {
  asset_id: string;
  public_id: string;
  secure_url: string;
  bytes: number;
  original_filename?: string;
  resource_type?: string;
};

function slugifyFileName(fileName: string) {
  const baseName = fileName.slice(0, Math.max(0, fileName.length - extname(fileName).length)) || "document";
  return baseName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "document";
}

function signUpload(params: Record<string, string>) {
  const payload = Object.entries(params)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, value]) => `${key}=${value}`)
    .join("&");

  return createHash("sha1")
    .update(`${payload}${env.CLOUDINARY_API_SECRET}`)
    .digest("hex");
}

function buildPublicId(documentId: string, fileName: string) {
  return `${documentId}-${slugifyFileName(fileName)}`;
}

export const cloudinaryService = {
  async uploadDocument({ documentId, ownerId, type, file }: UploadDocumentParams) {
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const folder = `${env.CLOUDINARY_FOLDER}/${ownerId}/${type}`;
    const publicId = buildPublicId(documentId, file.originalname);
    const signature = signUpload({
      folder,
      public_id: publicId,
      timestamp,
    });

    const formData = new FormData();
    formData.append(
      "file",
      new Blob([new Uint8Array(file.buffer)], {
        type: file.mimetype || "application/octet-stream",
      }),
      file.originalname,
    );
    formData.append("api_key", env.CLOUDINARY_API_KEY);
    formData.append("timestamp", timestamp);
    formData.append("folder", folder);
    formData.append("public_id", publicId);
    formData.append("signature", signature);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/raw/upload`,
      {
        method: "POST",
        body: formData,
      },
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new AppError(`Cloudinary upload failed: ${errorText}`, 502);
    }

    const payload = (await response.json()) as Partial<CloudinaryUploadResponse>;

    if (!payload.secure_url || !payload.public_id) {
      throw new AppError("Cloudinary upload response was missing document URL data", 502);
    }

    return {
      assetId: payload.asset_id ?? null,
      publicId: payload.public_id,
      secureUrl: payload.secure_url,
      bytes: payload.bytes ?? file.size,
    };
  },

  async deleteDocument({
    documentId,
    ownerId,
    type,
    fileName,
  }: {
    documentId: string;
    ownerId: string;
    type: "reference" | "comparison";
    fileName: string;
  }) {
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const folder = `${env.CLOUDINARY_FOLDER}/${ownerId}/${type}`;
    const publicId = `${folder}/${buildPublicId(documentId, fileName)}`;
    const signature = signUpload({
      public_id: publicId,
      timestamp,
    });

    const formData = new FormData();
    formData.append("api_key", env.CLOUDINARY_API_KEY);
    formData.append("timestamp", timestamp);
    formData.append("public_id", publicId);
    formData.append("signature", signature);
    formData.append("resource_type", "raw");

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/raw/destroy`,
      {
        method: "POST",
        body: formData,
      },
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new AppError(`Cloudinary delete failed: ${errorText}`, 502);
    }
  },
};

import { extname } from "node:path";

import mammoth from "mammoth";
import pdfParse from "pdf-parse";
import * as XLSX from "xlsx";

import { AppError } from "../utils/app-error.js";

export const fileExtractorService = {
  async extractText(fileBuffer: Buffer, fileName: string, mimeType: string) {
    const extension = extname(fileName).toLowerCase();

    if (mimeType === "application/pdf" || extension === ".pdf") {
      const parsed = await pdfParse(fileBuffer);
      return parsed.text.trim();
    }

    if (
      mimeType ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      extension === ".docx"
    ) {
      const parsed = await mammoth.extractRawText({ buffer: fileBuffer });
      return parsed.value.trim();
    }

    if (
      mimeType ===
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
      mimeType === "application/vnd.ms-excel" ||
      extension === ".xlsx" ||
      extension === ".xls"
    ) {
      const workbook = XLSX.read(fileBuffer, { type: "buffer" });
      const sheetText = workbook.SheetNames.map((sheetName) => {
        const sheet = workbook.Sheets[sheetName];
        const rows = XLSX.utils.sheet_to_json<(string | number | boolean | null)[]>(sheet, {
          header: 1,
          blankrows: false,
          defval: "",
        });

        const content = rows
          .map((row) =>
            row
              .map((cell) => String(cell).trim())
              .filter(Boolean)
              .join(" | "),
          )
          .filter(Boolean)
          .join("\n");

        return content ? `Sheet: ${sheetName}\n${content}` : "";
      })
        .filter(Boolean)
        .join("\n\n");

      return sheetText.trim();
    }

    if (
      mimeType.startsWith("text/") ||
      mimeType === "application/json" ||
      extension === ".txt" ||
      extension === ".md"
    ) {
      return fileBuffer.toString("utf8").trim();
    }

    throw new AppError(
      "Unsupported file type. Upload PDF, DOCX, XLSX, XLS, TXT, MD, or JSON documents.",
      400,
    );
  },
};

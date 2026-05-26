export type User = {
  id: string;
  email: string;
  role: "admin";
};

export type DocumentRecord = {
  id: string;
  ownerId: string;
  type: "reference" | "comparison";
  status: "uploaded" | "processed" | "failed";
  originalName: string;
  mimeType: string;
  filePath: string;
  extractedText: string | null;
  extractionError: string | null;
  createdAt: string;
  updatedAt: string;
};

export type MismatchItem = {
  clause: string;
  referenceText: string;
  comparisonText: string;
  severity: "low" | "medium" | "high" | "critical";
  explanation: string;
  recommendation: string;
};

export type ComparisonItem = {
  id: string;
  jobId: string;
  comparisonDocumentId: string;
  status: "queued" | "processing" | "completed" | "failed";
  mismatchData: MismatchItem[] | null;
  summary: string | null;
  errorMessage: string | null;
  createdAt: string;
  startedAt: string | null;
  completedAt: string | null;
  comparisonDocument: DocumentRecord;
};

export type ComparisonJob = {
  id: string;
  ownerId: string;
  referenceDocumentId: string;
  status: "queued" | "processing" | "completed" | "completed_with_errors" | "failed";
  totalDocuments: number;
  processedDocuments: number;
  failedDocuments: number;
  createdAt: string;
  startedAt: string | null;
  completedAt: string | null;
  referenceDocument: DocumentRecord;
  items: ComparisonItem[];
};

export type ProgressEvent =
  | {
      type: "job.queued" | "job.started" | "job.completed" | "job.failed";
      jobId: string;
      message: string;
      progress: number;
    }
  | {
      type: "document.started" | "document.completed" | "document.failed";
      jobId: string;
      documentId: string;
      documentName: string;
      message: string;
      progress: number;
      summary?: string;
      error?: string;
    };

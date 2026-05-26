import type { ComparisonJob, DocumentRecord, ProgressEvent, User } from "./types";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000/api";

type RequestOptions = RequestInit & {
  token?: string;
};

async function request<T>(path: string, options: RequestOptions = {}) {
  const headers = new Headers(options.headers);

  if (options.token) {
    headers.set("Authorization", `Bearer ${options.token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const data = (await response.json().catch(() => ({}))) as { message?: string } & T;

  if (!response.ok) {
    throw new Error(data.message ?? "Request failed");
  }

  return data;
}

export const api = {
  login(email: string, password: string) {
    return request<{ token: string; user: User }>("/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });
  },

  me(token: string) {
    return request<{ user: User }>("/auth/me", { token });
  },

  listDocuments(token: string) {
    return request<{ documents: DocumentRecord[] }>("/documents", { token });
  },

  deleteDocument(token: string, documentId: string) {
    return request<void>(`/documents/${documentId}`, {
      method: "DELETE",
      token,
    });
  },

  uploadReference(token: string, file: File) {
    const formData = new FormData();
    formData.append("file", file);

    return request<{ document: DocumentRecord }>("/documents/reference", {
      method: "POST",
      body: formData,
      token,
    });
  },

  uploadComparison(token: string, files: File[]) {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append("files", file);
    });

    return request<{ documents: DocumentRecord[] }>("/documents/comparison", {
      method: "POST",
      body: formData,
      token,
    });
  },

  createComparison(token: string, referenceDocumentId: string, comparisonDocumentIds: string[]) {
    return request<{ jobId: string }>("/comparisons", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ referenceDocumentId, comparisonDocumentIds }),
      token,
    });
  },

  listComparisons(token: string) {
    return request<{ jobs: ComparisonJob[] }>("/comparisons", { token });
  },

  getComparison(token: string, jobId: string) {
    return request<{ job: ComparisonJob }>(`/comparisons/${jobId}`, { token });
  },

  streamUrl(jobId: string, token: string) {
    const url = new URL(`${API_BASE_URL}/comparisons/${jobId}/stream`);
    url.searchParams.set("token", token);
    return url.toString();
  },
};

export function formatProgressEvent(event: ProgressEvent) {
  return "documentName" in event ? `${event.documentName}: ${event.message}` : event.message;
}

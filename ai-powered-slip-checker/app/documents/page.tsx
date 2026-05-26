"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useCallback, useEffect, useMemo, useRef, useState } from "react";

import { api } from "@/lib/api";
import type { ComparisonItem, ComparisonJob, DocumentRecord, User } from "@/lib/types";

const storageKey = "slip-checker-auth";

const sideNavItems = [
  { icon: "dashboard", label: "Dashboard", href: "/dashboard", active: false },
  { icon: "compare_arrows", label: "Comparisons", href: "/comparisons", active: false },
  { icon: "description", label: "Documents", href: "/documents", active: true },
  { icon: "history", label: "Activity Logs", href: "/activity", active: false },
  { icon: "settings", label: "Settings", href: "/settings", active: false },
];

const statusTabs = ["All Status", "Ready", "Analyzing", "Uploaded", "Failed", "Queued"] as const;
const itemsPerPage = 8;

type StatusTab = (typeof statusTabs)[number];

type DocumentRow = {
  id: string;
  filename: string;
  typeLabel: string;
  uploadedLabel: string;
  uploadedAt: string;
  fileSizeLabel: string;
  statusLabel: Exclude<StatusTab, "All Status">;
  statusClassName: string;
  jobIdLabel: string;
  searchJobId: string;
  fileUrl: string;
  icon: string;
  iconClassName: string;
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function documentTypeLabel(document: DocumentRecord) {
  if (document.type === "reference") {
    return "Placement Slip";
  }

  const lowerName = document.originalName.toLowerCase();
  if (lowerName.endsWith(".pdf")) {
    return "Policy PDF";
  }
  if (lowerName.endsWith(".docx")) {
    return "Policy DOCX";
  }
  if (lowerName.endsWith(".xlsx") || lowerName.endsWith(".xls")) {
    return "Excel Workbook";
  }
  if (lowerName.endsWith(".json")) {
    return "JSON Document";
  }
  if (lowerName.endsWith(".md")) {
    return "Markdown Doc";
  }
  if (lowerName.endsWith(".txt")) {
    return "Text Document";
  }

  return "Comparison Doc";
}

function documentIcon(document: DocumentRecord) {
  const lowerName = document.originalName.toLowerCase();

  if (lowerName.endsWith(".pdf")) {
    return { icon: "picture_as_pdf", iconClassName: "text-[var(--primary-container)]" };
  }
  if (lowerName.endsWith(".docx")) {
    return { icon: "draft", iconClassName: "text-[var(--secondary)]" };
  }
  if (lowerName.endsWith(".xlsx") || lowerName.endsWith(".xls")) {
    return { icon: "table_chart", iconClassName: "text-[color:#2f7a59]" };
  }
  if (lowerName.endsWith(".json")) {
    return { icon: "data_object", iconClassName: "text-[var(--secondary)]" };
  }
  if (lowerName.endsWith(".md") || lowerName.endsWith(".txt")) {
    return { icon: "description", iconClassName: "text-[var(--tertiary-container)]" };
  }

  return { icon: "insert_drive_file", iconClassName: "text-[var(--on-surface-variant)]" };
}

function statusPresentation(document: DocumentRecord, comparisonItem?: ComparisonItem) {
  if (comparisonItem) {
    if (comparisonItem.status === "completed") {
      return {
        statusLabel: "Ready" as const,
        statusClassName:
          "border-[rgba(88,172,135,0.28)] bg-[rgba(198,233,214,0.7)] text-[color:#2f7a59]",
      };
    }

    if (comparisonItem.status === "processing") {
      return {
        statusLabel: "Analyzing" as const,
        statusClassName:
          "border-[rgba(45,97,114,0.18)] bg-[rgba(206,223,229,0.82)] text-[var(--secondary)]",
      };
    }

    if (comparisonItem.status === "queued") {
      return {
        statusLabel: "Queued" as const,
        statusClassName:
          "border-[rgba(138,87,34,0.22)] bg-[rgba(234,223,206,0.8)] text-[var(--tertiary-container)]",
      };
    }

    return {
      statusLabel: "Failed" as const,
      statusClassName:
        "border-[rgba(180,71,45,0.2)] bg-[rgba(241,199,186,0.72)] text-[var(--error)]",
    };
  }

  if (document.status === "processed") {
    return {
      statusLabel: "Ready" as const,
      statusClassName:
        "border-[rgba(88,172,135,0.28)] bg-[rgba(198,233,214,0.7)] text-[color:#2f7a59]",
    };
  }

  if (document.status === "uploaded") {
    return {
      statusLabel: "Uploaded" as const,
      statusClassName:
        "border-[rgba(138,87,34,0.22)] bg-[rgba(234,223,206,0.8)] text-[var(--tertiary-container)]",
    };
  }

  return {
    statusLabel: "Failed" as const,
    statusClassName:
      "border-[rgba(180,71,45,0.2)] bg-[rgba(241,199,186,0.72)] text-[var(--error)]",
  };
}

function SideNav() {
  return (
    <nav className="fixed top-0 left-0 hidden h-screen w-[19.9rem] flex-col border-r border-[color:rgba(124,95,69,0.12)] bg-[rgba(38,87,102,0.97)] md:flex">
      <div className="px-7 pt-8">
        <h1 className="text-[29px] leading-[1.1] font-bold tracking-[-0.04em] text-[var(--primary-fixed)]">
          InsureCompare
          <br />
          Pro
        </h1>
        <p className="mt-2 text-[14px] tracking-[0.06em] text-[rgba(255,243,227,0.72)]">
          Enterprise Broker Portal
        </p>
      </div>

      <div className="flex-1 space-y-2 px-0 pt-14">
        {sideNavItems.map((item) => (
          <Link
            key={item.label}
            className={`flex items-center gap-4 border-l-4 px-6 py-4 text-[15px] font-medium transition ${
              item.active
                ? "border-[var(--primary-fixed)] bg-[rgba(255,243,227,0.14)] text-[var(--primary-fixed)]"
                : "border-transparent text-[rgba(255,243,227,0.72)] hover:bg-[rgba(255,243,227,0.12)] hover:text-[var(--primary-fixed)]"
            }`}
            href={item.href}
          >
            <span className="material-symbols-outlined text-[22px]">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </div>

      <div className="mt-auto px-5 pb-6">
        <Link
          className="flex h-[66px] w-full items-center justify-center gap-3 rounded-[14px] bg-[var(--primary-container)] text-[15px] font-medium text-[var(--on-primary-container)] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] transition hover:bg-[color:rgba(182,93,35,0.92)]"
          href="/dashboard"
        >
          <span
            className="material-symbols-outlined text-[22px]"
            style={{ fontVariationSettings: '"FILL" 1' }}
          >
            add
          </span>
          New Comparison
        </Link>
      </div>
    </nav>
  );
}

export default function DocumentsPage() {
  const router = useRouter();
  const referenceUploadRef = useRef<HTMLInputElement | null>(null);
  const comparisonUploadRef = useRef<HTMLInputElement | null>(null);
  const [token] = useState(
    () => (typeof window === "undefined" ? "" : window.localStorage.getItem(storageKey) ?? ""),
  );
  const [user, setUser] = useState<User | null>(null);
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [jobs, setJobs] = useState<ComparisonJob[]>([]);
  const [isBusy, setIsBusy] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [deletingDocumentId, setDeletingDocumentId] = useState("");
  const [notice, setNotice] = useState("");
  const [globalQuery, setGlobalQuery] = useState("");
  const [tableQuery, setTableQuery] = useState("");
  const [selectedType, setSelectedType] = useState("All Document Type");
  const [selectedStatus, setSelectedStatus] = useState<StatusTab>("All Status");
  const [currentPage, setCurrentPage] = useState(1);

  const bootstrap = useCallback(async (authToken: string) => {
    const [{ user: currentUser }, { documents: nextDocuments }, { jobs: nextJobs }] =
      await Promise.all([
        api.me(authToken),
        api.listDocuments(authToken),
        api.listComparisons(authToken),
      ]);

    startTransition(() => {
      setUser(currentUser);
      setDocuments(nextDocuments);
      setJobs(nextJobs);
    });
  }, []);

  useEffect(() => {
    const storedToken = window.localStorage.getItem(storageKey);

    if (!storedToken) {
      router.replace("/");
      return;
    }

    void (async () => {
      try {
        await bootstrap(storedToken);
      } catch (error) {
        window.localStorage.removeItem(storageKey);
        router.replace("/");
        setNotice(error instanceof Error ? error.message : "Unable to load documents");
      } finally {
        setIsBusy(false);
      }
    })();
  }, [bootstrap, router]);

  const latestComparisonItemByDocumentId = useMemo(() => {
    const entries = new Map<string, ComparisonItem>();

    jobs.forEach((job) => {
      job.items.forEach((item) => {
        if (!entries.has(item.comparisonDocumentId)) {
          entries.set(item.comparisonDocumentId, item);
        }
      });
    });

    return entries;
  }, [jobs]);

  const rows = useMemo<DocumentRow[]>(() => {
    return documents.map((document) => {
      const item = latestComparisonItemByDocumentId.get(document.id);
      const presentation = statusPresentation(document, item);
      const icon = documentIcon(document);

      return {
        id: document.id,
        filename: document.originalName,
        typeLabel: documentTypeLabel(document),
        uploadedLabel: formatDate(document.createdAt),
        uploadedAt: document.createdAt,
        fileSizeLabel: "--",
        statusLabel: presentation.statusLabel,
        statusClassName: presentation.statusClassName,
        jobIdLabel: item ? item.jobId.slice(0, 8) : "--",
        searchJobId: item?.jobId ?? "",
        fileUrl: document.filePath,
        icon: icon.icon,
        iconClassName: icon.iconClassName,
      };
    });
  }, [documents, latestComparisonItemByDocumentId]);

  const typeOptions = useMemo(() => {
    return ["All Document Type", ...new Set(rows.map((row) => row.typeLabel))];
  }, [rows]);

  const filteredRows = useMemo(() => {
    const query = `${globalQuery} ${tableQuery}`.trim().toLowerCase();

    return rows.filter((row) => {
      const matchesQuery =
        query.length === 0 ||
        row.filename.toLowerCase().includes(query) ||
        row.typeLabel.toLowerCase().includes(query) ||
        row.searchJobId.toLowerCase().includes(query);
      const matchesType = selectedType === "All Document Type" || row.typeLabel === selectedType;
      const matchesStatus = selectedStatus === "All Status" || row.statusLabel === selectedStatus;

      return matchesQuery && matchesType && matchesStatus;
    });
  }, [globalQuery, rows, selectedStatus, selectedType, tableQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / itemsPerPage));
  const activePage = Math.min(currentPage, totalPages);
  const paginatedRows = filteredRows.slice((activePage - 1) * itemsPerPage, activePage * itemsPerPage);
  const showingFrom = filteredRows.length === 0 ? 0 : (activePage - 1) * itemsPerPage + 1;
  const showingTo = Math.min(activePage * itemsPerPage, filteredRows.length);

  async function refreshAll() {
    if (!token) {
      return;
    }

    setIsBusy(true);
    setNotice("");

    try {
      await bootstrap(token);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Refresh failed");
    } finally {
      setIsBusy(false);
    }
  }

  async function handleReferenceUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!token || !file) {
      return;
    }

    setIsUploading(true);
    setNotice("Uploading placement slip...");

    try {
      const { document } = await api.uploadReference(token, file);
      setDocuments((current) => [document, ...current.filter((item) => item.id !== document.id)]);
      setNotice(
        document.status === "processed"
          ? "Placement slip uploaded successfully."
          : `Placement slip upload completed with parsing issue: ${document.extractionError ?? "Unknown error"}`,
      );
      await refreshAll();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Reference upload failed");
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  }

  async function handleComparisonUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);

    if (!token || files.length === 0) {
      return;
    }

    setIsUploading(true);
    setNotice("Uploading comparison documents...");

    try {
      const { documents: uploadedDocuments } = await api.uploadComparison(token, files);
      setDocuments((current) => [
        ...uploadedDocuments,
        ...current.filter((item) => !uploadedDocuments.some((uploaded) => uploaded.id === item.id)),
      ]);
      setNotice(`Uploaded ${uploadedDocuments.length} comparison document${uploadedDocuments.length > 1 ? "s" : ""}.`);
      await refreshAll();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Comparison upload failed");
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  }

  async function handleDeleteDocument(documentId: string, fileName: string) {
    if (!token) {
      return;
    }

    const confirmed = window.confirm(`Delete "${fileName}"?`);

    if (!confirmed) {
      return;
    }

    setDeletingDocumentId(documentId);
    setNotice("");

    try {
      await api.deleteDocument(token, documentId);
      setDocuments((current) => current.filter((document) => document.id !== documentId));
      setNotice(`Deleted ${fileName}.`);
      await refreshAll();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Delete failed");
    } finally {
      setDeletingDocumentId("");
    }
  }

  if (isBusy && !user) {
    return (
      <div className="portal-compact h-screen overflow-hidden bg-[var(--background)] text-[var(--on-background)]">
        <SideNav />
        <div className="page-shell h-screen md:ml-[19.9rem]">
          <p className="muted">Loading documents...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="portal-compact h-screen overflow-hidden bg-[var(--background)] text-[var(--on-background)]">
      <SideNav />

      <div className="flex h-screen min-h-0 flex-col md:ml-[19.9rem]">
        <header className="shrink-0 border-b border-[color:rgba(124,95,69,0.14)] bg-[rgba(251,246,239,0.88)] backdrop-blur-xl">
          <div className="flex min-h-20 items-center justify-between gap-6 px-8 py-4 md:px-10">
            <label className="flex h-11 w-full max-w-[406px] items-center gap-3 rounded-[12px] border border-[rgba(124,95,69,0.16)] bg-[var(--surface-container)] px-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]">
              <span className="material-symbols-outlined text-[20px] text-[var(--secondary)]">
                search
              </span>
              <input
                className="w-full bg-transparent text-[15px] text-[var(--on-background)] outline-none placeholder:text-[var(--on-surface-variant)]"
                onChange={(event) => {
                  setGlobalQuery(event.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Global search..."
                value={globalQuery}
              />
            </label>

            <div className="flex items-center gap-5">
              <button
                className="ghost-button !rounded-[12px] !px-5 !py-3"
                onClick={refreshAll}
                type="button"
              >
                Refresh
              </button>
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 overflow-hidden rounded-full ring-1 ring-[rgba(255,255,255,0.08)]">
                  <Image
                    alt="User profile"
                    className="h-full w-full object-cover"
                    height={44}
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuD6s9XIjZstkQZu8iPnX2Nt2uDflCxRHQKKmPqDiDpmbJtb5hjIBu4cfiWlDrNQBO8pfawDtfIw63Trv3UzARIjDmHPoMgArMk7r_3JcE7LEnkZp48ETgGr-J118po8MnDqXF5oNO5lb-sOcbF0f-zhd8i4qD9PuGWha1WCM6LIsXbeVRs9vn6cXiVySyXtcx6LFNLdG-YWawaifZZS0tqtezgglMlZkHxjZmD1TjemUUSq12dIBSarSXWa3X2iiGOB08D5N3Ct48p9"
                    width={44}
                  />
                </div>
                <span className="hidden text-[15px] font-medium text-[var(--on-background)] xl:inline">
                  {user?.email}
                </span>
              </div>
            </div>
          </div>
        </header>

        <main className="dashboard-scroll min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-[1480px] px-8 py-9 md:px-10">
            <div className="mb-10 flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
              <div>
                <h2 className="text-[56px] leading-[0.98] font-bold tracking-[-0.045em] text-[var(--on-background)]">
                  Documents
                </h2>
                <p className="mt-3 text-[18px] text-[var(--on-surface-variant)]">
                  Manage your live document repository
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <input
                  accept=".pdf,.docx,.xlsx,.xls,.txt,.md,.json"
                  className="hidden"
                  onChange={handleReferenceUpload}
                  ref={referenceUploadRef}
                  type="file"
                />
                <input
                  accept=".pdf,.docx,.xlsx,.xls,.txt,.md,.json"
                  className="hidden"
                  multiple
                  onChange={handleComparisonUpload}
                  ref={comparisonUploadRef}
                  type="file"
                />
                <button
                  className="ghost-button !rounded-[12px] !px-5 !py-3"
                  disabled={isUploading || deletingDocumentId.length > 0}
                  onClick={() => referenceUploadRef.current?.click()}
                  type="button"
                >
                  Upload Slip
                </button>
                <button
                  className="primary-button !rounded-[12px] !px-6 !py-3"
                  disabled={isUploading || deletingDocumentId.length > 0}
                  onClick={() => comparisonUploadRef.current?.click()}
                  type="button"
                >
                  {isUploading ? "Uploading..." : "Upload Policies"}
                </button>
              </div>
            </div>

            {notice ? (
              <div className="mb-6 rounded-[16px] border border-[rgba(124,95,69,0.14)] bg-[rgba(255,250,244,0.86)] px-5 py-4 text-[15px] text-[var(--secondary)]">
                {notice}
              </div>
            ) : null}

            <div className="mb-8 grid grid-cols-1 gap-5 xl:grid-cols-[1.35fr_0.8fr_1.05fr]">
              <label className="flex h-[58px] items-center gap-4 rounded-[14px] border border-[rgba(124,95,69,0.16)] bg-[var(--surface-container-low)] px-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.48)]">
                <span className="material-symbols-outlined text-[28px] text-[var(--secondary)]">
                  search
                </span>
                <input
                  className="w-full bg-transparent text-[16px] text-[var(--on-background)] outline-none placeholder:text-[var(--on-surface-variant)]"
                  onChange={(event) => {
                    setTableQuery(event.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search filenames or job IDs..."
                  value={tableQuery}
                />
              </label>

              <label className="flex h-[58px] items-center justify-between rounded-[14px] border border-[rgba(124,95,69,0.16)] bg-[var(--surface-container-low)] px-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.48)]">
                <div className="flex items-center gap-4">
                  <span className="material-symbols-outlined text-[22px] text-[var(--secondary)]">
                    filter_list
                  </span>
                  <select
                    className="bg-transparent text-[16px] text-[var(--on-background)] outline-none"
                    onChange={(event) => {
                      setSelectedType(event.target.value);
                      setCurrentPage(1);
                    }}
                    value={selectedType}
                  >
                    {typeOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
                <span className="material-symbols-outlined text-[22px] text-[var(--secondary)]">
                  expand_more
                </span>
              </label>

              <div className="flex flex-wrap items-center gap-3 rounded-[14px] border border-[rgba(124,95,69,0.16)] bg-[var(--surface-container-low)] px-4 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.48)]">
                <span className="material-symbols-outlined text-[21px] text-[var(--secondary)]">
                  stacked_bar_chart
                </span>
                {statusTabs.map((status) => {
                  const active = selectedStatus === status;

                  return (
                    <button
                      className={`rounded-full px-4 py-2 text-[14px] font-medium transition ${
                        active
                          ? "bg-[var(--secondary-container)] text-[var(--primary-fixed)] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
                          : "text-[var(--on-background)] hover:bg-[rgba(45,97,114,0.08)]"
                      }`}
                      key={status}
                      onClick={() => {
                        setSelectedStatus(status);
                        setCurrentPage(1);
                      }}
                      type="button"
                    >
                      {status}
                    </button>
                  );
                })}
              </div>
            </div>

            <section className="dashboard-card overflow-hidden rounded-[20px]">
              <div className="grid grid-cols-[2.5fr_1.1fr_1fr_0.75fr_1fr_1fr_0.8fr] gap-4 border-b border-[rgba(124,95,69,0.16)] bg-[var(--surface-container)] px-8 py-7 text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--on-surface-variant)]">
                <span>Filename</span>
                <span>Type</span>
                <span>Date Uploaded</span>
                <span>File Size</span>
                <span>Status</span>
                <span>Job ID</span>
                <span>Action</span>
              </div>

              {paginatedRows.length === 0 ? (
                <div className="px-8 py-10 text-[16px] text-[var(--on-surface-variant)]">
                  No live documents match the current filters.
                </div>
              ) : null}

              {paginatedRows.map((row) => (
                <div
                  key={row.id}
                  className="grid grid-cols-[2.5fr_1.1fr_1fr_0.75fr_1fr_1fr_0.8fr] gap-4 border-b border-[rgba(67,70,85,0.18)] px-8 py-7 text-[16px] text-[var(--on-background)]"
                >
                  <div className="flex items-center gap-4">
                    <span className={`material-symbols-outlined text-[30px] ${row.iconClassName}`}>
                      {row.icon}
                    </span>
                    <span className="font-medium">{row.filename}</span>
                  </div>
                  <div>{row.typeLabel}</div>
                  <div>{row.uploadedLabel}</div>
                  <div>{row.fileSizeLabel}</div>
                  <div>
                    <span className={`inline-flex rounded-full border px-4 py-2 text-[13px] font-semibold ${row.statusClassName}`}>
                      {row.statusLabel}
                    </span>
                  </div>
                  <div className="font-mono text-[14px] text-[var(--secondary)]">{row.jobIdLabel}</div>
                  <div className="flex items-center">
                    <div className="flex items-center gap-2">
                      <a
                        className="rounded-[10px] border border-[rgba(124,95,69,0.16)] px-3 py-2 text-[14px] font-medium text-[var(--secondary)] transition hover:bg-[var(--surface-container-low)]"
                        href={row.fileUrl}
                        rel="noreferrer"
                        target="_blank"
                      >
                        Open
                      </a>
                      <button
                        className="rounded-[10px] border border-[rgba(180,71,45,0.22)] px-3 py-2 text-[14px] font-medium text-[var(--error)] transition hover:bg-[rgba(241,199,186,0.45)]"
                        disabled={deletingDocumentId === row.id || isUploading}
                        onClick={() => void handleDeleteDocument(row.id, row.filename)}
                        type="button"
                      >
                        {deletingDocumentId === row.id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              <div className="flex items-center justify-between px-8 py-6">
                <span className="text-[15px] font-medium text-[var(--on-background)]">
                  Showing {showingFrom} to {showingTo} of {filteredRows.length} results
                </span>
                <div className="flex items-center gap-2 text-[15px] text-[var(--on-surface-variant)]">
                  <button
                    className={`rounded-[8px] px-3 py-2 ${activePage === 1 ? "opacity-40" : "hover:bg-[var(--surface-container-low)]"}`}
                    disabled={activePage === 1}
                    onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                    type="button"
                  >
                    Prev
                  </button>
                  {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
                    <button
                      className={`flex h-10 min-w-10 items-center justify-center rounded-[8px] px-3 ${
                        activePage === pageNumber
                          ? "bg-[var(--primary-container)] text-[var(--on-primary-container)]"
                          : "hover:bg-[var(--surface-container-low)]"
                      }`}
                      key={pageNumber}
                      onClick={() => setCurrentPage(pageNumber)}
                      type="button"
                    >
                      {pageNumber}
                    </button>
                  ))}
                  <button
                    className={`rounded-[8px] px-3 py-2 ${activePage === totalPages ? "opacity-40" : "hover:bg-[var(--surface-container-low)]"}`}
                    disabled={activePage === totalPages}
                    onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                    type="button"
                  >
                    Next
                  </button>
                </div>
              </div>
            </section>
          </div>
        </main>

        <footer className="shrink-0 border-t border-[rgba(124,95,69,0.14)] bg-[rgba(251,246,239,0.9)] px-8 py-5 md:px-10">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="flex flex-wrap items-center gap-4 text-[14px]">
              <span className="font-semibold text-[var(--on-background)]">InsureComparePro</span>
              <span className="text-[rgba(124,95,69,0.72)]">|</span>
              <span className="text-[var(--on-surface-variant)]">Connected to live backend records</span>
            </div>
            <div className="flex flex-wrap gap-7 text-[14px] text-[var(--on-background)]">
              <Link className="hover:text-[var(--secondary)]" href="/dashboard">
                Dashboard
              </Link>
              <Link className="hover:text-[var(--secondary)]" href="/comparisons">
                Comparisons
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

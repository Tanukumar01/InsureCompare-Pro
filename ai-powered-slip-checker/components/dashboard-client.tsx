"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  startTransition,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { api, formatProgressEvent } from "@/lib/api";
import type {
  ComparisonJob,
  DocumentRecord,
  MismatchItem,
  ProgressEvent,
  User,
} from "@/lib/types";

const storageKey = "slip-checker-auth";

const sideNavItems = [
  { icon: "dashboard", label: "Dashboard", href: "/dashboard", active: true },
  { icon: "compare_arrows", label: "Comparisons", href: "/comparisons", active: false },
  { icon: "description", label: "Documents", href: "/documents", active: false },
  { icon: "history", label: "Activity Logs", href: "/activity", active: false },
  { icon: "settings", label: "Settings", href: "/settings", active: false },
];

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}

function statusTone(status: string) {
  if (status.includes("failed") || status === "critical" || status === "high") {
    return "tone-danger";
  }

  if (status.includes("processing") || status.includes("queued") || status === "medium") {
    return "tone-warn";
  }

  return "tone-success";
}

export function DashboardClient() {
  const router = useRouter();
  const streamRef = useRef<EventSource | null>(null);
  const [token] = useState(() =>
    typeof window === "undefined" ? "" : window.localStorage.getItem(storageKey) ?? "",
  );
  const [user, setUser] = useState<User | null>(null);
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [jobs, setJobs] = useState<ComparisonJob[]>([]);
  const [selectedReferenceId, setSelectedReferenceId] = useState("");
  const [selectedComparisonIds, setSelectedComparisonIds] = useState<string[]>([]);
  const [currentJob, setCurrentJob] = useState<ComparisonJob | null>(null);
  const [progress, setProgress] = useState(0);
  const [events, setEvents] = useState<ProgressEvent[]>([]);
  const [notice, setNotice] = useState("");
  const [isBusy, setIsBusy] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const deferredEvents = useDeferredValue(events);

  const referenceDocuments = useMemo(
    () => documents.filter((document) => document.type === "reference"),
    [documents],
  );
  const comparisonDocuments = useMemo(
    () => documents.filter((document) => document.type === "comparison"),
    [documents],
  );

  function disconnectStream() {
    streamRef.current?.close();
    streamRef.current = null;
  }

  const syncJob = useCallback(async (authToken: string, jobId: string) => {
    const [{ job }, { jobs: nextJobs }] = await Promise.all([
      api.getComparison(authToken, jobId),
      api.listComparisons(authToken),
    ]);

    startTransition(() => {
      setCurrentJob(job);
      setJobs(nextJobs);
      setProgress(
        job.totalDocuments > 0
          ? Math.round(((job.processedDocuments + job.failedDocuments) / job.totalDocuments) * 100)
          : 0,
      );
    });
  }, []);

  const connectToStream = useCallback((authToken: string, jobId: string) => {
    disconnectStream();

    const source = new EventSource(api.streamUrl(jobId, authToken));
    streamRef.current = source;

    source.onmessage = (event) => {
      const parsed = JSON.parse(event.data) as ProgressEvent;
      setEvents((current) => [parsed, ...current].slice(0, 40));
      setProgress(parsed.progress);

      if (
        parsed.type === "document.completed" ||
        parsed.type === "document.failed" ||
        parsed.type === "job.completed" ||
        parsed.type === "job.failed"
      ) {
        void syncJob(authToken, jobId);
      }

      if (parsed.type === "job.completed" || parsed.type === "job.failed") {
        source.close();
      }
    };

    source.onerror = () => {
      source.close();
    };
  }, [syncJob]);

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

    const latestReference = nextDocuments.find((document) => document.type === "reference");
    const latestComparisons = nextDocuments
      .filter((document) => document.type === "comparison")
      .map((document) => document.id);

    setSelectedReferenceId((current) => current || latestReference?.id || "");
    setSelectedComparisonIds((current) => (current.length > 0 ? current : latestComparisons));

    if (nextJobs[0]) {
      await syncJob(authToken, nextJobs[0].id);

      if (nextJobs[0].status === "queued" || nextJobs[0].status === "processing") {
        connectToStream(authToken, nextJobs[0].id);
      }
    }
  }, [connectToStream, syncJob]);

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
        setNotice(error instanceof Error ? error.message : "Unable to load dashboard");
      } finally {
        setIsBusy(false);
      }
    })();

    return () => {
      disconnectStream();
    };
  }, [bootstrap, router]);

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

    if (!file || !token) {
      return;
    }

    setNotice("Uploading reference document...");

    try {
      const { document } = await api.uploadReference(token, file);
      setDocuments((current) => [document, ...current.filter((item) => item.id !== document.id)]);
      setSelectedReferenceId(document.id);
      setNotice(
        document.status === "processed"
          ? "Reference document uploaded and parsed."
          : `Reference upload saved, but parsing failed: ${document.extractionError ?? "Unknown error"}`,
      );
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Reference upload failed");
    } finally {
      event.target.value = "";
    }
  }

  async function handleComparisonUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);

    if (files.length === 0 || !token) {
      return;
    }

    setNotice("Uploading comparison documents...");

    try {
      const { documents: uploadedDocuments } = await api.uploadComparison(token, files);
      setDocuments((current) => [
        ...uploadedDocuments,
        ...current.filter(
          (item) => !uploadedDocuments.some((uploadedDocument) => uploadedDocument.id === item.id),
        ),
      ]);
      setSelectedComparisonIds((current) => [
        ...new Set([...uploadedDocuments.map((document) => document.id), ...current]),
      ]);
      setNotice("Comparison documents uploaded.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Comparison upload failed");
    } finally {
      event.target.value = "";
    }
  }

  async function handleCreateComparison() {
    if (!token || !selectedReferenceId || selectedComparisonIds.length === 0) {
      setNotice("Choose one reference document and at least one comparison document.");
      return;
    }

    setIsSubmitting(true);
    setNotice("Queueing comparison job...");
    setEvents([]);
    setProgress(0);

    try {
      const { jobId } = await api.createComparison(
        token,
        selectedReferenceId,
        selectedComparisonIds,
      );
      await syncJob(token, jobId);
      connectToStream(token, jobId);
      setNotice("Comparison job queued. Live updates are streaming below.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Failed to start comparison");
    } finally {
      setIsSubmitting(false);
    }
  }

  function toggleComparisonDocument(documentId: string) {
    setSelectedComparisonIds((current) =>
      current.includes(documentId)
        ? current.filter((id) => id !== documentId)
        : [...current, documentId],
    );
  }

  function handleLogout() {
    disconnectStream();
    window.localStorage.removeItem(storageKey);
    router.replace("/");
  }

  if (isBusy && !user) {
    return (
      <div className="portal-compact h-screen overflow-hidden bg-[var(--background)] text-[var(--on-background)]">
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
        </nav>
        <div className="page-shell h-screen md:ml-[19.9rem]">
          <p className="muted">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="portal-compact h-screen overflow-hidden bg-[var(--background)] text-[var(--on-background)]">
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
      </nav>

      <div className="page-shell dashboard-scroll h-screen overflow-y-auto md:ml-[19.9rem]">
        <header className="page-header">
          <div>
            <p className="eyebrow">Dashboard</p>
            <h1>Upload, compare, stream, review.</h1>
            <p className="lede small">
              Signed in as <strong>{user?.email}</strong>. Backend jobs run asynchronously and
              store mismatch JSON per comparison document.
            </p>
          </div>

          <div className="header-actions">
            <button className="ghost-button" onClick={refreshAll} type="button">
              Refresh
            </button>
            <button className="ghost-button" onClick={handleLogout} type="button">
              Log out
            </button>
          </div>
        </header>

        {notice ? <p className="notice">{notice}</p> : null}

        <section className="stats-grid">
          <article className="stat-card">
            <span>Reference docs</span>
            <strong>{referenceDocuments.length}</strong>
          </article>
          <article className="stat-card">
            <span>Comparison docs</span>
            <strong>{comparisonDocuments.length}</strong>
          </article>
          <article className="stat-card">
            <span>Jobs created</span>
            <strong>{jobs.length}</strong>
          </article>
          <article className="stat-card">
            <span>Live progress</span>
            <strong>{progress}%</strong>
          </article>
        </section>

        <section className="dashboard-grid">
          <article className="panel">
            <div className="panel-heading">
              <h2>1. Upload documents</h2>
              <p>PDF, DOCX, XLSX, XLS, TXT, MD, and JSON are supported.</p>
            </div>

            <div className="upload-grid">
              <label className="upload-card">
                <span className="upload-title">Placement slip</span>
                <span className="upload-copy">Choose the reference document.</span>
                <input accept=".pdf,.docx,.xlsx,.xls,.txt,.md,.json" onChange={handleReferenceUpload} type="file" />
              </label>

              <label className="upload-card">
                <span className="upload-title">Policies</span>
                <span className="upload-copy">Upload one or more comparison documents.</span>
                <input
                  accept=".pdf,.docx,.xlsx,.xls,.txt,.md,.json"
                  multiple
                  onChange={handleComparisonUpload}
                  type="file"
                />
              </label>
            </div>

            <div className="selector-stack">
              <div>
                <label className="selector-label" htmlFor="reference-select">
                  Reference document
                </label>
                <select
                  className="select-input"
                  id="reference-select"
                  onChange={(event) => setSelectedReferenceId(event.target.value)}
                  value={selectedReferenceId}
                >
                  <option value="">Select a reference document</option>
                  {referenceDocuments.map((document) => (
                    <option key={document.id} value={document.id}>
                      {document.originalName} ({document.status})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <p className="selector-label">Comparison documents</p>
                <div className="document-checklist">
                  {comparisonDocuments.map((document) => (
                    <label className="check-row" key={document.id}>
                      <input
                        checked={selectedComparisonIds.includes(document.id)}
                        onChange={() => toggleComparisonDocument(document.id)}
                        type="checkbox"
                      />
                      <span>{document.originalName}</span>
                      <strong className={statusTone(document.status)}>{document.status}</strong>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <button
              className="primary-button"
              disabled={isSubmitting}
              onClick={handleCreateComparison}
              type="button"
            >
              {isSubmitting ? "Starting comparison..." : "2. Start async comparison"}
            </button>
          </article>

          <article className="panel">
            <div className="panel-heading">
              <h2>Live progress</h2>
              <p>Progress is streamed over Server-Sent Events.</p>
            </div>

            <div className="progress-card">
              <div className="progress-meta">
                <span>{currentJob ? `Job ${currentJob.id.slice(0, 8)}` : "No job selected"}</span>
                <strong>{progress}%</strong>
              </div>
              <div className="progress-track">
                <div className="progress-bar" style={{ width: `${progress}%` }} />
              </div>
              {currentJob ? (
                <div className="job-meta-grid">
                  <span className={statusTone(currentJob.status)}>{currentJob.status}</span>
                  <span>{currentJob.processedDocuments} completed</span>
                  <span>{currentJob.failedDocuments} failed</span>
                  <span>{currentJob.totalDocuments} total</span>
                </div>
              ) : null}
            </div>

            <div className="event-log">
              {deferredEvents.length === 0 ? (
                <p className="muted">Progress events will appear here after a job starts.</p>
              ) : (
                deferredEvents.map((event, index) => (
                  <article className="event-row" key={`${event.type}-${index}`}>
                    <strong>{event.type}</strong>
                    <p>{formatProgressEvent(event)}</p>
                  </article>
                ))
              )}
            </div>
          </article>
        </section>

        <section className="results-grid">
          <article className="panel">
            <div className="panel-heading">
              <h2>3. Results</h2>
              <p>Each policy result is stored separately, even if another document fails.</p>
            </div>

            {!currentJob ? (
              <p className="muted">Run a comparison or select one from the recent jobs list.</p>
            ) : (
              <div className="result-stack">
                {currentJob.items.map((item) => {
                  const mismatches = (item.mismatchData ?? []) as MismatchItem[];

                  return (
                    <article className="result-card" key={item.id}>
                      <div className="result-header">
                        <div>
                          <h3>{item.comparisonDocument.originalName}</h3>
                          <p>{item.summary ?? item.errorMessage ?? "No summary available yet."}</p>
                        </div>
                        <span className={statusTone(item.status)}>{item.status}</span>
                      </div>

                      {mismatches.length > 0 ? (
                        <div className="mismatch-list">
                          {mismatches.map((mismatch, mismatchIndex) => (
                            <div className="mismatch-card" key={`${item.id}-${mismatchIndex}`}>
                              <div className="mismatch-head">
                                <strong>{mismatch.clause}</strong>
                                <span className={statusTone(mismatch.severity)}>{mismatch.severity}</span>
                              </div>
                              <p><strong>Slip:</strong> {mismatch.referenceText}</p>
                              <p><strong>Policy:</strong> {mismatch.comparisonText}</p>
                              <p><strong>Why:</strong> {mismatch.explanation}</p>
                              <p><strong>Action:</strong> {mismatch.recommendation}</p>
                            </div>
                          ))}
                        </div>
                      ) : item.status === "completed" ? (
                        <p className="muted">No mismatches returned for this document.</p>
                      ) : null}
                    </article>
                  );
                })}
              </div>
            )}
          </article>

          <article className="panel">
            <div className="panel-heading">
              <h2>Recent jobs</h2>
              <p>Reload any job and continue watching it if it is still running.</p>
            </div>

            <div className="job-list">
              {jobs.length === 0 ? (
                <p className="muted">No jobs yet.</p>
              ) : (
                jobs.map((job) => (
                  <button
                    className={`job-row ${currentJob?.id === job.id ? "job-row-active" : ""}`}
                    key={job.id}
                    onClick={() => void syncJob(token, job.id)}
                    type="button"
                  >
                    <div>
                      <strong>{job.referenceDocument.originalName}</strong>
                      <p>{formatDate(job.createdAt)}</p>
                    </div>
                    <span className={statusTone(job.status)}>{job.status}</span>
                  </button>
                ))
              )}
            </div>
          </article>
        </section>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useCallback, useEffect, useMemo, useState } from "react";

import { api } from "@/lib/api";
import type { ComparisonJob, MismatchItem, User } from "@/lib/types";

const storageKey = "slip-checker-auth";

const sideNavItems = [
  { icon: "dashboard", label: "Dashboard", href: "/dashboard", active: false },
  { icon: "compare_arrows", label: "Comparisons", href: "/comparisons", active: true },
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

function sourcePreview(text: string | null | undefined) {
  if (!text) {
    return "No extracted text is available for this document yet.";
  }

  return text.replace(/\s+/g, " ").trim().slice(0, 240);
}

function userInitials(email: string | undefined) {
  if (!email) {
    return "U";
  }

  return email.slice(0, 2).toUpperCase();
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

      <div className="mt-6 px-5 pt-6">
        <Link
          className="flex h-[60px] w-full items-center justify-center gap-3 rounded-[12px] bg-[var(--primary-container)] text-[15px] font-medium text-[var(--on-primary-container)] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] transition hover:bg-[color:rgba(182,93,35,0.92)]"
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

      <div className="flex-1 space-y-2 px-0 pt-10">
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
  );
}

export default function ComparisonsPage() {
  const router = useRouter();
  const [token] = useState(
    () => (typeof window === "undefined" ? "" : window.localStorage.getItem(storageKey) ?? ""),
  );
  const [user, setUser] = useState<User | null>(null);
  const [jobs, setJobs] = useState<ComparisonJob[]>([]);
  const [currentJobId, setCurrentJobId] = useState("");
  const [isBusy, setIsBusy] = useState(true);
  const [notice, setNotice] = useState("");

  const bootstrap = useCallback(async (authToken: string) => {
    const [{ user: currentUser }, { jobs: nextJobs }] = await Promise.all([
      api.me(authToken),
      api.listComparisons(authToken),
    ]);

    startTransition(() => {
      setUser(currentUser);
      setJobs(nextJobs);
      setCurrentJobId((current) => current || nextJobs[0]?.id || "");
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
        setNotice(error instanceof Error ? error.message : "Unable to load comparisons");
      } finally {
        setIsBusy(false);
      }
    })();
  }, [bootstrap, router]);

  const currentJob = useMemo(
    () => jobs.find((job) => job.id === currentJobId) ?? jobs[0] ?? null,
    [currentJobId, jobs],
  );

  const allMismatches = useMemo(() => {
    if (!currentJob) {
      return [] as Array<
        MismatchItem & { documentName: string; itemId: string; itemStatus: string }
      >;
    }

    return currentJob.items.flatMap((item) =>
      (item.mismatchData ?? []).map((mismatch, index) => ({
        ...mismatch,
        documentName: item.comparisonDocument.originalName,
        itemId: `${item.id}-${index}`,
        itemStatus: item.status,
      })),
    );
  }, [currentJob]);

  const criticalCount = useMemo(
    () => allMismatches.filter((mismatch) => mismatch.severity === "critical").length,
    [allMismatches],
  );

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

  if (isBusy && !user) {
    return (
      <div className="portal-compact h-screen overflow-hidden bg-[var(--background)] text-[var(--on-background)]">
        <SideNav />
        <div className="page-shell h-screen md:ml-[19.9rem]">
          <p className="muted">Loading comparisons...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="portal-compact h-screen overflow-hidden bg-[var(--background)] text-[var(--on-background)]">
      <SideNav />

      <div className="flex h-screen min-h-0 flex-col md:ml-[19.9rem]">
        <header className="shrink-0 border-b border-[color:rgba(124,95,69,0.14)] bg-[rgba(251,246,239,0.88)] backdrop-blur-xl">
          <div className="flex h-20 items-center justify-between px-8 md:px-10">
            <div>
              <p className="eyebrow">Comparisons</p>
            </div>
            <div className="flex items-center gap-4">
              <button className="ghost-button" onClick={refreshAll} type="button">
                Refresh
              </button>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--secondary)] text-[13px] font-semibold text-[var(--primary-fixed)]">
                {userInitials(user?.email)}
              </div>
              <span className="hidden text-[15px] font-medium text-[var(--on-background)] xl:inline">
                {user?.email}
              </span>
            </div>
          </div>
        </header>

        <main className="dashboard-scroll min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-[1380px] px-8 py-10 md:px-10">
            <div className="mb-8 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
              <div>
                <h2 className="text-[48px] leading-[0.98] font-bold tracking-[-0.045em] text-[var(--on-background)]">
                  Comparison Workspace
                </h2>
                <p className="mt-3 max-w-3xl text-[18px] text-[var(--on-surface-variant)]">
                  Review only saved backend comparison results, summaries, and mismatch data.
                </p>
              </div>
              <Link className="primary-button" href="/dashboard">
                New Comparison
              </Link>
            </div>

            {notice ? <p className="notice">{notice}</p> : null}

            {jobs.length === 0 ? (
              <section className="panel">
                <div className="panel-heading">
                  <h2>No comparisons yet</h2>
                  <p>Start a comparison from the dashboard after uploading documents.</p>
                </div>
                <Link className="primary-button" href="/dashboard">
                  Go to dashboard
                </Link>
              </section>
            ) : (
              <>
                <section className="results-grid">
                  <article className="panel">
                    <div className="panel-heading">
                      <h2>Saved jobs</h2>
                      <p>Select a backend comparison job to inspect its actual results.</p>
                    </div>
                    <div className="job-list">
                      {jobs.map((job) => (
                        <button
                          className={`job-row ${currentJob?.id === job.id ? "job-row-active" : ""}`}
                          key={job.id}
                          onClick={() => setCurrentJobId(job.id)}
                          type="button"
                        >
                          <div>
                            <strong>{job.referenceDocument.originalName}</strong>
                            <p>{formatDate(job.createdAt)}</p>
                          </div>
                          <span className={statusTone(job.status)}>{job.status}</span>
                        </button>
                      ))}
                    </div>
                  </article>

                  <article className="panel">
                    <div className="panel-heading">
                      <h2>Job summary</h2>
                      <p>Counts and summary are pulled directly from the saved comparison job.</p>
                    </div>
                    {currentJob ? (
                      <div className="stack">
                        <div className="progress-card">
                          <div className="progress-meta">
                            <span>Job {currentJob.id.slice(0, 8)}</span>
                            <strong className={statusTone(currentJob.status)}>{currentJob.status}</strong>
                          </div>
                          <div className="job-meta-grid">
                            <span>{currentJob.totalDocuments} total</span>
                            <span>{currentJob.processedDocuments} completed</span>
                            <span>{currentJob.failedDocuments} failed</span>
                            <span>{criticalCount} critical</span>
                          </div>
                        </div>

                        <div className="stat-card">
                          <span>Reference document</span>
                          <strong>{currentJob.referenceDocument.originalName}</strong>
                        </div>

                        <div className="stat-card">
                          <span>Created</span>
                          <strong>{formatDate(currentJob.createdAt)}</strong>
                        </div>

                        <div className="stat-card">
                          <span>Completed</span>
                          <strong>
                            {currentJob.completedAt ? formatDate(currentJob.completedAt) : "Still running"}
                          </strong>
                        </div>
                      </div>
                    ) : null}
                  </article>
                </section>

                {currentJob ? (
                  <>
                    <section className="dashboard-grid">
                      <article className="panel">
                        <div className="panel-heading">
                          <h2>Reference source</h2>
                          <p>{currentJob.referenceDocument.originalName}</p>
                        </div>
                        <div className="result-card">
                          <p>{sourcePreview(currentJob.referenceDocument.extractedText)}</p>
                        </div>
                      </article>

                      <article className="panel">
                        <div className="panel-heading">
                          <h2>Comparison documents</h2>
                          <p>Saved outputs for each document in this job.</p>
                        </div>
                        <div className="result-stack">
                          {currentJob.items.map((item) => (
                            <article className="result-card" key={item.id}>
                              <div className="result-header">
                                <div>
                                  <h3>{item.comparisonDocument.originalName}</h3>
                                  <p>{item.summary ?? item.errorMessage ?? "No summary available."}</p>
                                </div>
                                <span className={statusTone(item.status)}>{item.status}</span>
                              </div>
                              <p className="muted">
                                {sourcePreview(item.comparisonDocument.extractedText)}
                              </p>
                            </article>
                          ))}
                        </div>
                      </article>
                    </section>

                    <section className="panel">
                      <div className="panel-heading">
                        <h2>Mismatch matrix</h2>
                        <p>
                          {allMismatches.length === 0
                            ? "No saved mismatches for this job."
                            : `${allMismatches.length} saved mismatch${allMismatches.length > 1 ? "es" : ""} from backend results.`}
                        </p>
                      </div>

                      {allMismatches.length === 0 ? (
                        <p className="muted">No mismatch data is available for the selected job.</p>
                      ) : (
                        <div className="mismatch-list">
                          {allMismatches.map((mismatch) => (
                            <article className="mismatch-card" key={mismatch.itemId}>
                              <div className="mismatch-head">
                                <strong>{mismatch.clause}</strong>
                                <span className={statusTone(mismatch.severity)}>{mismatch.severity}</span>
                              </div>
                              <p><strong>Document:</strong> {mismatch.documentName}</p>
                              <p><strong>Slip:</strong> {mismatch.referenceText}</p>
                              <p><strong>Policy:</strong> {mismatch.comparisonText}</p>
                              <p><strong>Why:</strong> {mismatch.explanation}</p>
                              <p><strong>Action:</strong> {mismatch.recommendation}</p>
                            </article>
                          ))}
                        </div>
                      )}
                    </section>
                  </>
                ) : null}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

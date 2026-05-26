"use client";

import Image from "next/image";
import Link from "next/link";

const sideNavItems = [
  { icon: "dashboard", label: "Dashboard", href: "/dashboard", active: false },
  { icon: "compare_arrows", label: "Comparisons", href: "/comparisons", active: false },
  { icon: "description", label: "Documents", href: "/documents", active: false },
  { icon: "history", label: "Activity Logs", href: "/activity", active: true },
  { icon: "settings", label: "Settings", href: "/settings", active: false },
];

const metricCards = [
  {
    title: "Total Events",
    value: "1,284,091",
    icon: "bar_chart",
    iconClassName: "text-[var(--primary-fixed)] bg-[rgba(180,197,255,0.12)]",
  },
  {
    title: "AI Success Rate",
    value: "99.82%",
    icon: "auto_awesome",
    iconClassName: "text-[var(--secondary)] bg-[rgba(76,215,246,0.12)]",
  },
  {
    title: "System Uptime",
    value: "99.99%",
    icon: "dns",
    iconClassName: "text-[#2fe58a] bg-[rgba(47,229,138,0.12)]",
  },
];

const activityEntries = [
  {
    icon: "auto_awesome",
    iconColor: "text-[var(--primary-fixed)]",
    time: "2024-05-24 14:02:11.492",
    tags: ["AI Analysis", "Success"],
    tagStyles: [
      "bg-[rgba(180,197,255,0.16)] text-[var(--primary-fixed)]",
      "bg-[rgba(47,229,138,0.14)] text-[#43e0b1]",
    ],
    title: "AI Comparison Completed for Job #8492",
    detail: "User: usr_9421   Duration: 1.2s",
  },
  {
    icon: "warning",
    iconColor: "text-[var(--tertiary)]",
    time: "2024-05-24 13:58:02.108",
    tags: ["System", "Warning"],
    tagStyles: [
      "bg-[rgba(255,185,95,0.16)] text-[var(--tertiary)]",
      "bg-[rgba(255,185,95,0.16)] text-[var(--tertiary)]",
    ],
    title: "Threshold Alert: 85% match in clause 4b - High variance detected",
    detail: "Node: compute-04-prd   Lat: 242ms",
  },
  {
    icon: "cloud_upload",
    iconColor: "text-[var(--secondary)]",
    time: "2024-05-24 13:45:55.001",
    tags: ["Document", "Info"],
    tagStyles: [
      "bg-[rgba(76,215,246,0.14)] text-[var(--secondary)]",
      "bg-[rgba(37,99,235,0.18)] text-[var(--primary-fixed)]",
    ],
    title: "New Document Uploaded: alpha_corp_v2.pdf",
    detail: "Size: 4.2 MB   MD5: 8f2b...3a1c",
  },
  {
    icon: "error",
    iconColor: "text-[var(--error)]",
    time: "2024-05-24 13:30:12.882",
    tags: ["Auth", "Error"],
    tagStyles: [
      "bg-[rgba(147,0,10,0.18)] text-[var(--error)]",
      "bg-[rgba(147,0,10,0.18)] text-[var(--error)]",
    ],
    title: "Authentication Failure: Invalid API Key Secret Hash",
    detail: "IP: 192.168.1.1   Security Report",
    highlight: true,
  },
];

function SideNav() {
  return (
    <nav className="fixed top-0 left-0 hidden h-screen w-[19.9rem] flex-col border-r border-[color:rgba(67,70,85,0.2)] bg-[rgba(1,15,31,0.96)] md:flex">
      <div className="px-7 pt-8">
        <h1 className="text-[29px] leading-[1.1] font-bold tracking-[-0.04em] text-[var(--primary-fixed)]">
          InsureCompare Pro
        </h1>
        <p className="mt-2 text-[14px] tracking-[0.06em] text-[var(--on-surface-variant)]">
          Enterprise Broker Portal
        </p>
      </div>

      <div className="flex-1 space-y-2 px-0 pt-14">
        {sideNavItems.map((item) => (
          <Link
            key={item.label}
            className={`flex items-center gap-4 border-l-4 px-6 py-4 text-[15px] font-medium transition ${
              item.active
                ? "border-[var(--primary-fixed)] bg-[rgba(37,99,235,0.16)] text-[var(--primary-fixed)]"
                : "border-transparent text-[var(--on-surface-variant)] hover:bg-[var(--surface-container-highest)] hover:text-[var(--primary-fixed)]"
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
          className="flex h-[66px] w-full items-center justify-center gap-3 rounded-[14px] bg-[var(--primary-container)] text-[15px] font-medium text-[var(--on-primary-container)] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] transition hover:bg-[#315fd6]"
          href="/comparisons"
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

export default function ActivityPage() {
  return (
    <div className="portal-compact h-screen overflow-hidden bg-[var(--background)] text-[var(--on-background)]">
      <SideNav />

      <div className="flex h-screen min-h-0 flex-col md:ml-[19.9rem]">
        <header className="shrink-0 border-b border-[color:rgba(67,70,85,0.28)] bg-[rgba(9,24,40,0.9)] backdrop-blur-xl">
          <div className="flex min-h-20 items-center justify-between gap-6 px-8 py-4 md:px-10">
            <div className="flex min-w-0 flex-1 items-center gap-4">
              <div className="flex h-12 w-full max-w-[720px] items-center gap-3 rounded-full border border-[rgba(67,70,85,0.5)] bg-[rgba(8,18,31,0.7)] px-5">
                <span className="material-symbols-outlined text-[22px] text-[var(--on-surface-variant)]">
                  search
                </span>
                <span className="truncate text-[16px] text-[var(--on-surface-variant)]">
                  Search logs, event IDs, or user actions...
                </span>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="h-10 w-10 overflow-hidden rounded-full ring-1 ring-[rgba(255,255,255,0.08)]">
                <Image
                  alt="User profile"
                  className="h-full w-full object-cover"
                  height={40}
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuD6s9XIjZstkQZu8iPnX2Nt2uDflCxRHQKKmPqDiDpmbJtb5hjIBu4cfiWlDrNQBO8pfawDtfIw63Trv3UzARIjDmHPoMgArMk7r_3JcE7LEnkZp48ETgGr-J118po8MnDqXF5oNO5lb-sOcbF0f-zhd8i4qD9PuGWha1WCM6LIsXbeVRs9vn6cXiVySyXtcx6LFNLdG-YWawaifZZS0tqtezgglMlZkHxjZmD1TjemUUSq12dIBSarSXWa3X2iiGOB08D5N3Ct48p9"
                  width={40}
                />
              </div>
            </div>
          </div>
        </header>

        <main className="dashboard-scroll min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-[1460px] px-8 py-9 md:px-10">
            <div className="mb-8">
              <h2 className="text-[44px] font-bold tracking-[-0.04em] text-[var(--on-background)]">
                Activity Logs
              </h2>
              <p className="mt-2 text-[17px] text-[var(--on-surface-variant)]">
                Historical record of system events and AI analysis runs.
              </p>
            </div>

            <div className="mb-8 grid grid-cols-1 gap-6 xl:grid-cols-3">
              {metricCards.map((card) => (
                <section
                  key={card.title}
                  className="dashboard-card flex items-center justify-between rounded-[18px] px-6 py-6"
                >
                  <div>
                    <p className="text-[14px] uppercase tracking-[0.16em] text-[var(--on-surface-variant)]">
                      {card.title}
                    </p>
                    <p className="mt-3 text-[20px] font-semibold text-[var(--on-background)]">
                      {card.value}
                    </p>
                  </div>
                  <div className={`rounded-[12px] p-4 ${card.iconClassName}`}>
                    <span className="material-symbols-outlined text-[24px]">
                      {card.icon}
                    </span>
                  </div>
                </section>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-7 xl:grid-cols-[1.8fr_0.9fr]">
              <section className="dashboard-card rounded-[20px] overflow-hidden">
                <div className="flex items-center justify-between border-b border-[rgba(67,70,85,0.26)] px-6 py-5">
                  <div className="flex items-center gap-4">
                    <h3 className="text-[20px] font-semibold text-[var(--on-background)]">
                      Recent Activity
                    </h3>
                    <span className="h-3 w-3 rounded-full bg-[#2fd16f]" />
                  </div>
                  <div className="flex gap-3">
                    <button className="rounded-[10px] border border-[rgba(67,70,85,0.4)] px-4 py-2 text-[14px] text-[var(--on-background)] transition hover:border-[rgba(180,197,255,0.3)]">
                      Export CSV
                    </button>
                    <button className="rounded-[10px] border border-[rgba(67,70,85,0.4)] px-4 py-2 text-[14px] text-[var(--on-background)] transition hover:border-[rgba(180,197,255,0.3)]">
                      Filters
                    </button>
                  </div>
                </div>

                <div>
                  {activityEntries.map((entry) => (
                    <article
                      key={entry.time}
                      className="border-b border-[rgba(67,70,85,0.16)] px-6 py-6"
                    >
                      <div className="flex items-start gap-5">
                        <span className={`material-symbols-outlined mt-1 text-[28px] ${entry.iconColor}`}>
                          {entry.icon}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="mb-3 flex flex-wrap items-center gap-3">
                            <span className="font-mono text-[15px] text-[var(--on-surface-variant)]">
                              {entry.time}
                            </span>
                            {entry.tags.map((tag, index) => (
                              <span
                                key={`${entry.time}-${tag}`}
                                className={`rounded-full px-3 py-1 text-[12px] font-semibold uppercase tracking-[0.05em] ${entry.tagStyles[index]}`}
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                          <p className="text-[19px] text-[var(--on-background)]">
                            {entry.title}
                          </p>
                          <p className="mt-2 text-[16px] text-[var(--on-surface-variant)]">
                            {entry.highlight ? (
                              <>
                                IP: 192.168.1.1{" "}
                                <span className="text-[var(--error)] underline">
                                  Security Report
                                </span>
                              </>
                            ) : (
                              entry.detail
                            )}
                          </p>
                        </div>
                      </div>
                    </article>
                  ))}

                  <div className="px-6 py-7 font-mono text-[15px] italic text-[rgba(195,198,215,0.5)]">
                    Rendering earlier events from 2024-05-23...
                  </div>
                </div>
              </section>

              <div className="space-y-7">
                <section className="dashboard-card rounded-[20px] p-6">
                  <div className="mb-5 flex items-center gap-3 border-b border-[rgba(67,70,85,0.26)] pb-4">
                    <span className="material-symbols-outlined text-[24px] text-[var(--primary-fixed)]">
                      code
                    </span>
                    <h3 className="text-[20px] font-semibold text-[var(--on-background)]">
                      Event Inspector
                    </h3>
                  </div>
                  <div className="flex min-h-[235px] flex-col items-center justify-center text-center">
                    <span className="material-symbols-outlined mb-5 text-[72px] text-[rgba(67,70,85,0.45)]">
                      rectangle
                    </span>
                    <p className="max-w-[320px] text-[17px] leading-8 text-[var(--on-surface-variant)]">
                      Select a log entry to view granular event telemetry.
                    </p>
                  </div>
                </section>

                <section className="rounded-[18px] border border-[rgba(67,70,85,0.28)] bg-[rgba(20,31,72,0.72)] px-6 py-6">
                  <h3 className="text-[18px] font-semibold text-[var(--primary-fixed)]">
                    Live System Health
                  </h3>
                  <div className="mt-4 flex items-center justify-between text-[15px] text-[var(--on-background)]">
                    <span>API Endpoint v2.4</span>
                    <span className="font-semibold text-[#43e0b1]">Stable</span>
                  </div>
                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-[rgba(47,65,89,0.95)]">
                    <div className="h-2 w-[82%] rounded-full bg-[var(--primary-fixed)]" />
                  </div>
                </section>
              </div>
            </div>
          </div>
        </main>

        <footer className="shrink-0 border-t border-[rgba(67,70,85,0.25)] bg-[rgba(6,20,34,0.92)] px-8 py-5 md:px-10">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <span className="text-[14px] text-[var(--on-background)]">
              © 2024 InsureCompare Pro. Licensed for Brokerage Use.
            </span>
            <div className="flex gap-7 text-[14px] text-[var(--on-background)]">
              <Link className="hover:text-[var(--primary-fixed)]" href="#">
                Privacy Policy
              </Link>
              <Link className="hover:text-[var(--primary-fixed)]" href="#">
                Terms of Service
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

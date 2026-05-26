"use client";

import Image from "next/image";
import Link from "next/link";

const sideNavItems = [
  { icon: "dashboard", label: "Dashboard", href: "/dashboard", active: false },
  { icon: "compare_arrows", label: "Comparisons", href: "/comparisons", active: false },
  { icon: "description", label: "Documents", href: "/documents", active: false },
  { icon: "history", label: "Activity Logs", href: "/activity", active: false },
  { icon: "settings", label: "Settings", href: "/settings", active: true },
];

const securityItems = [
  {
    title: "Multi-factor authentication",
    detail: "Require OTP verification for every broker admin sign-in.",
    status: "Enabled",
    statusClassName:
      "border-[rgba(52,211,153,0.2)] bg-[rgba(16,185,129,0.12)] text-[#43e0b1]",
  },
  {
    title: "Session timeout",
    detail: "Automatically sign out inactive users after 30 minutes.",
    status: "30 min",
    statusClassName:
      "border-[rgba(180,197,255,0.2)] bg-[rgba(180,197,255,0.12)] text-[var(--primary-fixed)]",
  },
  {
    title: "API key rotation",
    detail: "Last rotated 12 days ago. Recommended cadence: every 30 days.",
    status: "Due Soon",
    statusClassName:
      "border-[rgba(255,185,95,0.22)] bg-[rgba(153,97,0,0.2)] text-[var(--tertiary)]",
  },
];

const integrations = [
  { name: "OpenAI Analysis Engine", state: "Connected" },
  { name: "SharePoint Repository", state: "Connected" },
  { name: "Claims Data Warehouse", state: "Pending" },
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

function Toggle({ enabled }: { enabled: boolean }) {
  return (
    <span
      className={`inline-flex h-7 w-12 items-center rounded-full px-1 transition ${
        enabled ? "bg-[var(--primary-container)]" : "bg-[rgba(67,70,85,0.7)]"
      }`}
    >
      <span
        className={`h-5 w-5 rounded-full bg-white transition ${
          enabled ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </span>
  );
}

export default function SettingsPage() {
  return (
    <div className="portal-compact h-screen overflow-hidden bg-[var(--background)] text-[var(--on-background)]">
      <SideNav />

      <div className="flex h-screen min-h-0 flex-col md:ml-[19.9rem]">
        <header className="shrink-0 border-b border-[color:rgba(67,70,85,0.28)] bg-[rgba(9,24,40,0.9)] backdrop-blur-xl">
          <div className="flex min-h-20 items-center justify-between gap-6 px-8 py-4 md:px-10">
            <div className="flex min-w-0 flex-1 items-center gap-4">
              <div className="flex h-11 w-full max-w-[420px] items-center gap-3 rounded-[12px] border border-[rgba(67,70,85,0.5)] bg-[rgba(8,18,31,0.7)] px-4">
                <span className="material-symbols-outlined text-[20px] text-[var(--on-surface-variant)]">
                  search
                </span>
                <span className="truncate text-[15px] text-[var(--on-surface-variant)]">
                  Search settings, policies, or team controls...
                </span>
              </div>
            </div>

            <div className="flex items-center gap-5">
              <button className="rounded-full p-1 text-[var(--on-surface-variant)] transition hover:text-[var(--primary-fixed)]">
                <span className="material-symbols-outlined text-[26px]">
                  notifications
                </span>
              </button>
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
            <div className="mb-10 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
              <div>
                <h2 className="text-[52px] leading-[0.98] font-bold tracking-[-0.04em] text-[var(--on-background)]">
                  Settings
                </h2>
                <p className="mt-3 text-[18px] text-[var(--on-surface-variant)]">
                  Configure profile, security, notifications, and integration preferences.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button className="rounded-[12px] border border-[rgba(67,70,85,0.45)] bg-[rgba(21,34,53,0.92)] px-5 py-3 text-[14px] font-medium text-[var(--on-background)] transition hover:border-[rgba(180,197,255,0.3)]">
                  Audit Settings
                </button>
                <button className="rounded-[12px] bg-[var(--primary-container)] px-5 py-3 text-[14px] font-medium text-[var(--on-primary-container)] transition hover:bg-[#315fd6]">
                  Save Changes
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-7 xl:grid-cols-[1.1fr_0.9fr]">
              <div className="space-y-7">
                <section className="dashboard-card rounded-[20px] p-8">
                  <div className="mb-6 flex items-center gap-4">
                    <div className="h-16 w-16 overflow-hidden rounded-full ring-1 ring-[rgba(255,255,255,0.08)]">
                      <Image
                        alt="Alex Mercer profile"
                        className="h-full w-full object-cover"
                        height={64}
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuD6s9XIjZstkQZu8iPnX2Nt2uDflCxRHQKKmPqDiDpmbJtb5hjIBu4cfiWlDrNQBO8pfawDtfIw63Trv3UzARIjDmHPoMgArMk7r_3JcE7LEnkZp48ETgGr-J118po8MnDqXF5oNO5lb-sOcbF0f-zhd8i4qD9PuGWha1WCM6LIsXbeVRs9vn6cXiVySyXtcx6LFNLdG-YWawaifZZS0tqtezgglMlZkHxjZmD1TjemUUSq12dIBSarSXWa3X2iiGOB08D5N3Ct48p9"
                        width={64}
                      />
                    </div>
                    <div>
                      <h3 className="text-[24px] font-semibold text-[var(--on-background)]">
                        Alex Mercer
                      </h3>
                      <p className="mt-1 text-[15px] text-[var(--on-surface-variant)]">
                        Senior Broker Admin • London Market Operations
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div className="space-y-2">
                      <label className="text-[13px] uppercase tracking-[0.14em] text-[var(--on-surface-variant)]">
                        Full Name
                      </label>
                      <div className="rounded-[12px] border border-[rgba(67,70,85,0.45)] bg-[rgba(11,25,40,0.65)] px-4 py-3 text-[16px]">
                        Alex Mercer
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[13px] uppercase tracking-[0.14em] text-[var(--on-surface-variant)]">
                        Work Email
                      </label>
                      <div className="rounded-[12px] border border-[rgba(67,70,85,0.45)] bg-[rgba(11,25,40,0.65)] px-4 py-3 text-[16px]">
                        alex.mercer@insurecompare.pro
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[13px] uppercase tracking-[0.14em] text-[var(--on-surface-variant)]">
                        Role
                      </label>
                      <div className="rounded-[12px] border border-[rgba(67,70,85,0.45)] bg-[rgba(11,25,40,0.65)] px-4 py-3 text-[16px]">
                        Enterprise Broker Admin
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[13px] uppercase tracking-[0.14em] text-[var(--on-surface-variant)]">
                        Default Region
                      </label>
                      <div className="rounded-[12px] border border-[rgba(67,70,85,0.45)] bg-[rgba(11,25,40,0.65)] px-4 py-3 text-[16px]">
                        EMEA
                      </div>
                    </div>
                  </div>
                </section>

                <section className="dashboard-card rounded-[20px] p-8">
                  <div className="mb-6 flex items-center justify-between">
                    <h3 className="text-[24px] font-semibold text-[var(--on-background)]">
                      Security Controls
                    </h3>
                    <span className="rounded-full border border-[rgba(52,211,153,0.2)] bg-[rgba(16,185,129,0.12)] px-3 py-1 text-[12px] font-semibold text-[#43e0b1]">
                      Secure
                    </span>
                  </div>

                  <div className="space-y-4">
                    {securityItems.map((item) => (
                      <div
                        key={item.title}
                        className="rounded-[16px] border border-[rgba(67,70,85,0.28)] bg-[rgba(11,25,40,0.55)] p-5"
                      >
                        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                          <div>
                            <h4 className="text-[18px] font-semibold text-[var(--on-background)]">
                              {item.title}
                            </h4>
                            <p className="mt-2 text-[15px] leading-7 text-[var(--on-surface-variant)]">
                              {item.detail}
                            </p>
                          </div>
                          <span
                            className={`inline-flex rounded-full border px-3 py-1 text-[12px] font-semibold ${item.statusClassName}`}
                          >
                            {item.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              <div className="space-y-7">
                <section className="dashboard-card rounded-[20px] p-8">
                  <h3 className="text-[24px] font-semibold text-[var(--on-background)]">
                    Notification Preferences
                  </h3>
                  <div className="mt-6 space-y-5">
                    <div className="flex items-center justify-between rounded-[16px] border border-[rgba(67,70,85,0.28)] bg-[rgba(11,25,40,0.55)] px-5 py-4">
                      <div>
                        <p className="text-[17px] font-medium text-[var(--on-background)]">
                          Comparison completion alerts
                        </p>
                        <p className="mt-1 text-[14px] text-[var(--on-surface-variant)]">
                          Notify when AI comparison jobs finish processing.
                        </p>
                      </div>
                      <Toggle enabled />
                    </div>
                    <div className="flex items-center justify-between rounded-[16px] border border-[rgba(67,70,85,0.28)] bg-[rgba(11,25,40,0.55)] px-5 py-4">
                      <div>
                        <p className="text-[17px] font-medium text-[var(--on-background)]">
                          Critical mismatch alerts
                        </p>
                        <p className="mt-1 text-[14px] text-[var(--on-surface-variant)]">
                          Send immediate alerts for high-severity wording conflicts.
                        </p>
                      </div>
                      <Toggle enabled />
                    </div>
                    <div className="flex items-center justify-between rounded-[16px] border border-[rgba(67,70,85,0.28)] bg-[rgba(11,25,40,0.55)] px-5 py-4">
                      <div>
                        <p className="text-[17px] font-medium text-[var(--on-background)]">
                          Weekly usage digest
                        </p>
                        <p className="mt-1 text-[14px] text-[var(--on-surface-variant)]">
                          Receive broker team activity summary every Monday.
                        </p>
                      </div>
                      <Toggle enabled={false} />
                    </div>
                  </div>
                </section>

                <section className="dashboard-card rounded-[20px] p-8">
                  <h3 className="text-[24px] font-semibold text-[var(--on-background)]">
                    Integrations
                  </h3>
                  <div className="mt-6 space-y-4">
                    {integrations.map((integration) => (
                      <div
                        key={integration.name}
                        className="flex items-center justify-between rounded-[16px] border border-[rgba(67,70,85,0.28)] bg-[rgba(11,25,40,0.55)] px-5 py-4"
                      >
                        <div>
                          <p className="text-[17px] font-medium text-[var(--on-background)]">
                            {integration.name}
                          </p>
                          <p className="mt-1 text-[14px] text-[var(--on-surface-variant)]">
                            Enterprise service connection state
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 text-[12px] font-semibold ${
                            integration.state === "Connected"
                              ? "bg-[rgba(16,185,129,0.12)] text-[#43e0b1]"
                              : "bg-[rgba(255,185,95,0.16)] text-[var(--tertiary)]"
                          }`}
                        >
                          {integration.state}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="rounded-[20px] border border-[rgba(67,70,85,0.28)] bg-[rgba(20,31,72,0.72)] px-8 py-7">
                  <h3 className="text-[22px] font-semibold text-[var(--primary-fixed)]">
                    Platform Defaults
                  </h3>
                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-[14px] bg-[rgba(11,25,40,0.5)] px-4 py-4">
                      <p className="text-[13px] uppercase tracking-[0.14em] text-[var(--on-surface-variant)]">
                        Clause Match Threshold
                      </p>
                      <p className="mt-3 text-[24px] font-semibold text-[var(--on-background)]">
                        85%
                      </p>
                    </div>
                    <div className="rounded-[14px] bg-[rgba(11,25,40,0.5)] px-4 py-4">
                      <p className="text-[13px] uppercase tracking-[0.14em] text-[var(--on-surface-variant)]">
                        Default Output
                      </p>
                      <p className="mt-3 text-[24px] font-semibold text-[var(--on-background)]">
                        PDF + JSON
                      </p>
                    </div>
                  </div>
                </section>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

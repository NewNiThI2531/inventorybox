"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  FileWarning,
  Home,
  LayoutDashboard,
  LockKeyhole,
  LogIn,
  PackageSearch,
  RefreshCw,
  ShieldAlert,
  Wrench,
} from "lucide-react";
import { useSyncExternalStore, type ComponentType } from "react";
import { LanguageToggle } from "../layout/language-toggle";
import { ThemeToggle } from "../layout/theme-toggle";
import { getBrowserLocale } from "../../i18n/client";
import {
  defaultLocale,
  getDictionary,
  type Locale,
} from "../../i18n/dictionaries";

export type StatusCode = 400 | 401 | 403 | 404 | 500 | 503;

type StatusVisualConfig = {
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  toneIconClass: string;
  dotClass: string;
};

const STATUS_VISUALS: Record<StatusCode, StatusVisualConfig> = {
  400: {
    icon: FileWarning,
    toneIconClass: "tone-icon-gold",
    dotClass: "bg-[var(--app-signal-warn)]",
  },
  401: {
    icon: LockKeyhole,
    toneIconClass: "tone-icon-blue",
    dotClass: "bg-[var(--app-signal-info)]",
  },
  403: {
    icon: ShieldAlert,
    toneIconClass: "tone-icon-orange",
    dotClass: "bg-[var(--app-accent)]",
  },
  404: {
    icon: PackageSearch,
    toneIconClass: "tone-icon-blue",
    dotClass: "bg-[var(--app-signal-info)]",
  },
  500: {
    icon: AlertTriangle,
    toneIconClass: "tone-icon-orange",
    dotClass: "bg-[var(--app-signal-danger)]",
  },
  503: {
    icon: Wrench,
    toneIconClass: "tone-icon-gold",
    dotClass: "bg-[var(--app-signal-warn)]",
  },
};

export type StatusPageProps = {
  code: StatusCode;
  locale?: Locale;
  title?: string;
  description?: string;
  siteName?: string;
  runtimeState?: string;
  updatedAt?: string;
  errorDigest?: string;
  onRetry?: () => void;
  showLanguageToggle?: boolean;
  usePlainLinks?: boolean;
};

function formatUpdatedAt(value: string, locale: Locale): string | null {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  try {
    return new Intl.DateTimeFormat(locale === "th" ? "th-TH" : "en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

function BrandMark() {
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-md bg-[#1A477A] text-white">
      <svg
        viewBox="0 0 120 120"
        role="img"
        aria-hidden="true"
        className="size-6"
      >
        <path
          d="M33 42 L60 28 L87 42 L60 56 Z"
          fill="none"
          stroke="#FFFFFF"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="7"
        />
        <path
          d="M33 42 V76 L60 92 L87 76 V42"
          fill="none"
          stroke="#FFFFFF"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="7"
        />
        <path
          d="M60 56 V92"
          fill="none"
          stroke="#7EC7F2"
          strokeLinecap="round"
          strokeWidth="7"
        />
        <path
          d="M40 66 L53 78 L82 49"
          fill="none"
          stroke="#F3BC3C"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="8"
        />
      </svg>
    </span>
  );
}

const subscribeNoop = () => () => {};
const getServerLocaleSnapshot = (): Locale => defaultLocale;

export function StatusPage({
  code,
  locale: providedLocale,
  title,
  description,
  siteName,
  runtimeState,
  updatedAt,
  errorDigest,
  onRetry,
  showLanguageToggle = true,
  usePlainLinks = false,
}: StatusPageProps) {
  const browserLocale = useSyncExternalStore(
    subscribeNoop,
    getBrowserLocale,
    getServerLocaleSnapshot
  );

  const activeLocale = providedLocale ?? browserLocale;
  const t = getDictionary(activeLocale);
  const copy = t.status.codes[code];
  const actions = t.status.actions;
  const meta = t.status.meta;
  const visual = STATUS_VISUALS[code];
  const StatusIcon = visual.icon;

  const brandName = siteName?.trim() || t.app.name;
  const resolvedTitle = title || copy.title;
  const resolvedDescription = description || copy.description;
  const formattedUpdatedAt = updatedAt
    ? formatUpdatedAt(updatedAt, activeLocale)
    : null;

  function handleRetry() {
    if (onRetry) {
      onRetry();
      return;
    }
    if (typeof window !== "undefined") {
      window.location.reload();
    }
  }

  function handleGoBack() {
    if (typeof window !== "undefined" && window.history.length > 1) {
      window.history.back();
      return;
    }
    if (typeof window !== "undefined") {
      window.location.href = "/";
    }
  }

  const renderLink = (
    href: string,
    className: string,
    children: React.ReactNode
  ) => {
    if (usePlainLinks) {
      return (
        <a href={href} className={className}>
          {children}
        </a>
      );
    }
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  };

  return (
    <main className="app-page flex min-h-svh flex-col">
      <nav className="sticky top-0 z-20 border-b border-[var(--app-border)] bg-[var(--app-glass-bg)] backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          {renderLink(
            "/",
            "inline-flex items-center gap-3 text-lg font-bold text-[var(--app-text)] transition hover:opacity-90",
            <>
              <BrandMark />
              <span className="flex flex-col leading-tight">
                <span>{brandName}</span>
                <span className="text-[11px] font-semibold text-[var(--app-muted)]">
                  {t.app.tagline}
                </span>
              </span>
            </>
          )}

          <div className="flex items-center gap-2 text-sm">
            {showLanguageToggle ? (
              <LanguageToggle currentLocale={activeLocale} />
            ) : null}
            <ThemeToggle />
          </div>
        </div>
      </nav>

      <div className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-4 py-8 sm:px-6 sm:py-12 lg:py-16">
        <section
          aria-labelledby="status-page-title"
          className="app-panel relative w-full max-w-2xl overflow-hidden rounded-xl p-6 sm:p-9"
        >
          <div className="relative">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="app-status-pill inline-flex items-center gap-2 rounded-md px-3 py-1 text-xs font-semibold tracking-wide">
                <span className={`size-2 rounded-full ${visual.dotClass}`} />
                <span className="tabular-nums">HTTP {code}</span>
                <span className="opacity-40" aria-hidden="true">
                  ·
                </span>
                <span>{copy.badge}</span>
              </span>

              <span className="text-xs font-semibold text-[var(--app-muted)]">
                {brandName}
              </span>
            </div>

            <div className="mt-7 flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-6">
              <div
                className={`cute-icon grid size-14 shrink-0 place-items-center rounded-lg sm:size-16 ${visual.toneIconClass}`}
              >
                <StatusIcon
                  className="relative z-10 size-7 sm:size-8"
                  aria-hidden={true}
                />
              </div>

              <div className="min-w-0">
                <p
                  aria-hidden="true"
                  className="text-5xl font-black leading-none tracking-tight tabular-nums text-[var(--app-text)] sm:text-6xl"
                >
                  {code}
                </p>
                <h1
                  id="status-page-title"
                  className="mt-2 text-2xl font-bold leading-tight tracking-tight text-[var(--app-text)] sm:text-3xl"
                >
                  {resolvedTitle}
                </h1>
              </div>
            </div>

            <p className="mt-5 text-sm leading-7 text-[var(--app-muted)] sm:text-base">
              {resolvedDescription}
            </p>

            {code === 503 ? (
              <div className="app-soft-panel mt-6 rounded-lg p-4 text-sm">
                <p className="font-semibold text-[var(--app-text)]">
                  {meta.maintenanceNote}
                </p>
                {(runtimeState || formattedUpdatedAt) && (
                  <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--app-border)] pt-3 text-xs text-[var(--app-muted)]">
                    {runtimeState ? (
                      <span className="inline-flex items-center gap-1.5">
                        <span className="font-semibold">{meta.serviceState}:</span>
                        <span className="rounded bg-[var(--app-surface-muted)] px-2 py-0.5 font-mono font-semibold uppercase tracking-wide text-[var(--app-text)]">
                          {runtimeState}
                        </span>
                      </span>
                    ) : null}
                    {formattedUpdatedAt ? (
                      <span className="inline-flex items-center gap-1.5 tabular-nums">
                        <span className="font-semibold">{meta.lastUpdated}:</span>
                        <span>{formattedUpdatedAt}</span>
                      </span>
                    ) : null}
                  </div>
                )}
              </div>
            ) : null}

            {code === 500 && errorDigest ? (
              <div className="app-soft-panel mt-6 flex flex-wrap items-center justify-between gap-2 rounded-lg px-4 py-3 text-xs text-[var(--app-muted)]">
                <span className="font-semibold">{meta.referenceCode}</span>
                <code className="rounded bg-[var(--app-surface-muted)] px-2.5 py-1 font-mono font-semibold tabular-nums text-[var(--app-text)]">
                  {errorDigest}
                </code>
              </div>
            ) : null}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              {code === 401 || code === 403 ? (
                <>
                  {renderLink(
                    "/login",
                    "app-primary-action inline-flex h-11 items-center justify-center gap-2 rounded-md px-5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1A477A]/20",
                    <>
                      <LogIn className="size-4" aria-hidden="true" />
                      <span>{actions.signIn}</span>
                    </>
                  )}
                  {renderLink(
                    "/",
                    "app-secondary-action inline-flex h-11 items-center justify-center gap-2 rounded-md px-5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1A477A]/20",
                    <>
                      <Home className="size-4" aria-hidden="true" />
                      <span>{actions.backToHome}</span>
                    </>
                  )}
                </>
              ) : code === 500 || code === 503 ? (
                <>
                  <button
                    type="button"
                    onClick={handleRetry}
                    className="app-primary-action inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md px-5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1A477A]/20"
                  >
                    <RefreshCw className="size-4" aria-hidden="true" />
                    <span>{actions.tryAgain}</span>
                  </button>
                  {renderLink(
                    "/",
                    "app-secondary-action inline-flex h-11 items-center justify-center gap-2 rounded-md px-5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1A477A]/20",
                    <>
                      <Home className="size-4" aria-hidden="true" />
                      <span>{actions.backToHome}</span>
                    </>
                  )}
                </>
              ) : code === 404 ? (
                <>
                  {renderLink(
                    "/",
                    "app-primary-action inline-flex h-11 items-center justify-center gap-2 rounded-md px-5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1A477A]/20",
                    <>
                      <Home className="size-4" aria-hidden="true" />
                      <span>{actions.backToHome}</span>
                    </>
                  )}
                  {renderLink(
                    "/dashboard",
                    "app-secondary-action inline-flex h-11 items-center justify-center gap-2 rounded-md px-5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1A477A]/20",
                    <>
                      <LayoutDashboard className="size-4" aria-hidden="true" />
                      <span>{actions.openDashboard}</span>
                    </>
                  )}
                </>
              ) : (
                <>
                  {renderLink(
                    "/",
                    "app-primary-action inline-flex h-11 items-center justify-center gap-2 rounded-md px-5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1A477A]/20",
                    <>
                      <Home className="size-4" aria-hidden="true" />
                      <span>{actions.backToHome}</span>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={handleGoBack}
                    className="app-secondary-action inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md px-5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1A477A]/20"
                  >
                    <ArrowLeft className="size-4" aria-hidden="true" />
                    <span>{actions.goBack}</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

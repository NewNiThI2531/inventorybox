"use client";

import { FormEvent, useState } from "react";
import { Eye, EyeOff, HelpCircle, LockKeyhole, ShieldCheck } from "lucide-react";
import type { Dictionary } from "../../i18n/dictionaries";

type LoginFormProps = {
  labels: Dictionary["login"];
};

export function LoginForm({ labels }: LoginFormProps) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [showRecoveryHint, setShowRecoveryHint] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setIsSubmitting(true);

    try {
      // Send the password to the server route so the real password stays in .env.
      const response = await fetch("/api/login", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ password: password.trim() }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);

        if (data?.message === "APP_PASSWORD is not configured") {
          setError(labels.missingPassword);
          return;
        }

        if (data?.debug) {
          setError(
            `${labels.invalidPassword} (${data.debug.submittedLength}/${data.debug.expectedLength})`
          );
          return;
        }

        setError(labels.invalidPassword);
        return;
      }

      // Use a full page navigation so the freshly set auth cookie is applied.
      window.location.href = "/dashboard";
    } catch {
      setError(labels.connectError);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="app-panel w-full rounded-lg p-6 sm:p-8"
    >
      {/* Header */}
      <div className="mb-6 sm:mb-7">
        <div className="mb-4 inline-flex items-center gap-2 rounded border border-[var(--app-border)] bg-[var(--app-surface-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--app-muted)] sm:mb-5">
          <span className="size-1.5 rounded-full bg-[var(--app-accent)]" />
          <ShieldCheck
            className="size-3.5 text-[var(--app-primary)]"
            aria-hidden="true"
          />
          {labels.privateAccess}
        </div>

        <h2 className="flex items-center gap-3 text-2xl font-bold tracking-tight text-[var(--app-text)] sm:text-3xl">
          <span className="grid size-10 shrink-0 place-items-center rounded border border-[var(--app-border)] bg-[var(--app-surface-soft)] text-[var(--app-primary)]">
            <LockKeyhole className="size-5" aria-hidden="true" />
          </span>
          {labels.title}
        </h2>
        <p className="mt-3 text-sm leading-6 text-[var(--app-muted)] sm:text-base">
          {labels.description}
        </p>
      </div>

      {/* Password field */}
      <label
        htmlFor="password"
        className="block text-sm font-semibold text-[var(--app-text)]"
      >
        {labels.password}
      </label>

      <div className="relative mt-2">
        <LockKeyhole
          className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[var(--app-muted)]"
          aria-hidden="true"
        />
        <input
          id="password"
          type={isPasswordVisible ? "text" : "password"}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="h-12 w-full rounded border border-[var(--app-border-strong)] bg-[var(--app-surface-soft)] px-10 pr-24 text-base text-[var(--app-text)] outline-none transition placeholder:text-[var(--app-muted)] focus:border-[var(--app-primary)] focus:bg-[var(--app-surface)] focus:ring-4 focus:ring-[#1A477A]/15"
          placeholder={labels.passwordPlaceholder}
          autoComplete="current-password"
          required
        />
        <button
          type="button"
          onClick={() => setIsPasswordVisible((current) => !current)}
          className="absolute right-1.5 top-1/2 inline-flex h-8 -translate-y-1/2 cursor-pointer items-center gap-1 rounded-md px-2.5 text-xs font-semibold text-[var(--app-muted)] transition hover:bg-[var(--app-surface-muted)] hover:text-[var(--app-text)]"
        >
          {isPasswordVisible ? (
            <EyeOff className="size-3.5" aria-hidden="true" />
          ) : (
            <Eye className="size-3.5" aria-hidden="true" />
          )}
          {isPasswordVisible ? labels.hidePassword : labels.showPassword}
        </button>
      </div>

      {/* Error state */}
      {error ? (
        <p
          role="alert"
          aria-live="polite"
          className="mt-3 rounded-md border border-[var(--app-signal-danger)]/25 bg-[var(--app-signal-danger-soft)] px-3 py-2 text-sm font-medium text-[var(--app-signal-danger)]"
        >
          {error}
        </p>
      ) : null}

      {/* Submit action */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="app-button-primary mt-5 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded px-4 text-sm font-semibold text-white transition focus:outline-none focus:ring-4 focus:ring-[#1A477A]/20 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <LockKeyhole className="size-4" aria-hidden="true" />
        {isSubmitting ? labels.submitting : labels.submit}
      </button>

      <div className="mt-5 flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={() => setShowRecoveryHint((current) => !current)}
          aria-expanded={showRecoveryHint}
          className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[var(--app-muted)] transition hover:text-[var(--app-primary)]"
        >
          <HelpCircle className="size-3.5" aria-hidden="true" />
          {labels.forgotPasswordToggle}
        </button>

        {showRecoveryHint ? (
          <div className="app-soft-panel w-full rounded-md px-3.5 py-3 text-left text-xs leading-5 text-[var(--app-muted)]">
            {labels.forgotPasswordHint}
          </div>
        ) : null}

        <p className="text-center text-xs leading-5 text-[var(--app-muted)]">
          {labels.protectedNote}
        </p>
      </div>
    </form>
  );
}

"use client";

import { FormEvent, useState } from "react";
import { Eye, EyeOff, LockKeyhole, ShieldCheck } from "lucide-react";
import type { Dictionary } from "../../i18n/dictionaries";

type LoginFormProps = {
  labels: Dictionary["login"];
};

export function LoginForm({ labels }: LoginFormProps) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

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
      className="app-panel w-full rounded-2xl p-5 sm:p-8"
    >
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#E3EAF2] bg-[#F8FAFC] px-3 py-1.5 text-xs font-bold text-[#374756] sm:mb-6">
          <span className="size-2 rounded-full bg-[#F3BC3C]" />
          <ShieldCheck className="size-3.5 text-[#0C2C5B]" aria-hidden="true" />
          {labels.privateAccess}
        </div>

        <h2 className="flex items-center gap-3 text-3xl font-bold tracking-tight text-[#0C2C5B] sm:text-4xl">
          <span className="grid size-12 shrink-0 place-items-center rounded-lg border border-[#E3EAF2] bg-[#F8FAFC] text-[#3381B1]">
            <LockKeyhole className="size-6" aria-hidden="true" />
          </span>
          {labels.title}
        </h2>
        <p className="mt-5 text-base leading-7 text-[#374756]">
          {labels.description}
        </p>
      </div>

      {/* Password field */}
      <label
        htmlFor="password"
        className="block text-sm font-semibold text-slate-800"
      >
        {labels.password}
      </label>

      <div className="relative mt-2">
        <LockKeyhole
          className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          id="password"
          type={isPasswordVisible ? "text" : "password"}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="h-13 w-full rounded-xl border border-[var(--app-border-strong)] bg-[var(--app-surface)] px-12 py-4 text-base text-[var(--app-text)] outline-none transition placeholder:text-[var(--app-muted)] focus:border-[#3381B1] focus:ring-4 focus:ring-[#3381B1]/20"
          placeholder={labels.passwordPlaceholder}
          autoComplete="current-password"
          required
        />
        <button
          type="button"
          onClick={() => setIsPasswordVisible((current) => !current)}
          className="absolute right-2 top-1/2 inline-flex h-9 -translate-y-1/2 items-center gap-1 rounded-lg px-3 text-xs font-bold text-slate-500 transition hover:bg-slate-50 hover:text-[#0C2C5B]"
        >
          {isPasswordVisible ? (
            <EyeOff className="size-4" aria-hidden="true" />
          ) : (
            <Eye className="size-4" aria-hidden="true" />
          )}
          {isPasswordVisible ? labels.hidePassword : labels.showPassword}
        </button>
      </div>

      {/* Error state */}
      {error ? (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
          {error}
        </p>
      ) : null}

      {/* Submit action */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="app-button-primary mt-6 inline-flex h-13 w-full items-center justify-center gap-2 rounded-xl px-4 py-4 text-sm font-bold text-white transition hover:-translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-[#3381B1]/30 disabled:cursor-not-allowed disabled:bg-slate-400"
      >
        <LockKeyhole className="size-4" aria-hidden="true" />
        {isSubmitting ? labels.submitting : labels.submit}
      </button>

      <p className="mt-6 text-center text-sm leading-6 text-slate-500">
        {labels.protectedNote}
      </p>
    </form>
  );
}

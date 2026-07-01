"use client";

import { FormEvent, useState } from "react";

export function LoginForm() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setIsSubmitting(true);

    try {
      // Send the password to the server route so the real password stays in .env.
      const response = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ password }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);

        setError(
          data?.message === "APP_PASSWORD is not configured"
            ? "ยังไม่ได้ตั้งค่า APP_PASSWORD"
            : "รหัสผ่านไม่ถูกต้อง"
        );
        return;
      }

      // Use a full page navigation so the freshly set auth cookie is applied.
      window.location.assign("/dashboard");
    } catch {
      setError("ไม่สามารถเชื่อมต่อระบบ Login ได้");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full rounded-lg border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
    >
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 sm:mb-6">
          <span className="size-2 rounded-full bg-emerald-500" />
          Private access
        </div>

        <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          Login
        </h2>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          เข้าสู่ InventoryBox ด้วยรหัสผ่านส่วนตัวของคุณ
        </p>
      </div>

      {/* Password field */}
      <label
        htmlFor="password"
        className="block text-sm font-semibold text-slate-800"
      >
        Password
      </label>

      <input
        id="password"
        type="password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        className="mt-2 h-12 w-full rounded-lg border border-slate-300 bg-white px-4 text-base text-slate-950 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
        placeholder="Enter password"
        autoComplete="current-password"
        required
      />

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
        className="mt-6 h-12 w-full rounded-lg bg-slate-950 px-4 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
      >
        {isSubmitting ? "กำลังเข้าสู่ระบบ..." : "Login"}
      </button>

      <p className="mt-6 text-center text-xs text-slate-500">
        Protected with a personal password.
      </p>
    </form>
  );
}

"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

type LogoutButtonProps = {
  label: string;
  pendingLabel: string;
};

export function LogoutButton({ label, pendingLabel }: LogoutButtonProps) {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);

    await fetch("/api/logout", {
      method: "POST",
    });

    router.push("/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isLoggingOut}
      className="inline-flex h-9 cursor-pointer items-center gap-2 rounded border border-[var(--app-border-strong)] bg-[var(--app-surface-soft)] px-3.5 text-sm font-semibold text-[var(--app-text)] transition hover:border-[var(--app-signal-danger)]/50 hover:bg-[var(--app-signal-danger-soft)] hover:text-[var(--app-signal-danger)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1A477A]/20 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <LogOut className="size-4" aria-hidden="true" />
      {isLoggingOut ? pendingLabel : label}
    </button>
  );
}

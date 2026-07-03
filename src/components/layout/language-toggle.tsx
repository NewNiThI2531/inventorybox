"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { type Locale } from "../../i18n/dictionaries";

type LanguageToggleProps = {
  currentLocale: Locale;
};

export function LanguageToggle({ currentLocale }: LanguageToggleProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  async function switchLanguage(locale: Locale) {
    if (locale === currentLocale || isPending) {
      return;
    }

    setIsPending(true);

    await fetch("/api/language", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ locale }),
    });

    router.refresh();
    setIsPending(false);
  }

  return (
    <div className="inline-flex rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] p-1 shadow-sm">
      {(["th", "en"] as const).map((locale) => (
        <button
          key={locale}
          type="button"
          disabled={isPending}
          onClick={() => switchLanguage(locale)}
          className={`h-8 rounded-md px-3 text-xs font-bold uppercase transition ${
            locale === currentLocale
              ? "bg-[#0C2C5B] text-white"
              : "text-[var(--app-muted)] hover:bg-[var(--app-surface-muted)] hover:text-[var(--app-text)]"
          }`}
        >
          {locale}
        </button>
      ))}
    </div>
  );
}

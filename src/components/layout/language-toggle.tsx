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
    <div className="inline-flex rounded border border-[var(--app-border-strong)] bg-[var(--app-surface-soft)] p-0.5">
      {(["th", "en"] as const).map((locale) => (
        <button
          key={locale}
          type="button"
          disabled={isPending}
          onClick={() => switchLanguage(locale)}
          className={`h-8 cursor-pointer rounded-sm px-2.5 text-xs font-bold uppercase transition ${
            locale === currentLocale
              ? "bg-[#1A477A] text-white"
              : "text-[var(--app-muted)] hover:bg-[var(--app-surface-muted)] hover:text-[var(--app-text)]"
          }`}
        >
          {locale}
        </button>
      ))}
    </div>
  );
}

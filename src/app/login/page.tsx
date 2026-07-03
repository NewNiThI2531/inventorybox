import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LoginForm } from "../../components/auth/login-form";
import { LoginPreviewPanel } from "../../components/auth/login-preview-panel";
import { LanguageToggle } from "../../components/layout/language-toggle";
import { MobileLoginHeader } from "../../components/auth/mobile-login-header";
import { ThemeToggle } from "../../components/layout/theme-toggle";
import { getServerDictionary } from "../../i18n/server";

export default async function LoginPage() {
  const { locale, t } = await getServerDictionary();

  return (
    <main className="app-page relative overflow-hidden">
      <div className="pointer-events-none absolute -left-24 top-10 size-72 rounded-full bg-[#3381B1]/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-10 size-80 rounded-full bg-[#0C2C5B]/5 blur-3xl" />
      {/* Desktop: preview panel on the left, login form on the right. */}
      <div className="relative grid min-h-svh lg:grid-cols-[1.05fr_0.95fr]">
        <LoginPreviewPanel />

        {/* Mobile and desktop: centered login card. */}
        <section className="flex min-h-svh items-center justify-center px-4 py-6 sm:px-8 sm:py-10">
          <div className="flex w-full max-w-[460px] flex-col gap-6">
            <div className="flex items-center justify-between gap-3">
              <Link
                href="/"
                className="app-button-secondary inline-flex w-fit items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold shadow-sm transition hover:-translate-y-0.5"
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                {t.common.backToHome}
              </Link>
              <div className="flex items-center gap-2">
                <LanguageToggle currentLocale={locale} />
                <ThemeToggle />
              </div>
            </div>
            <MobileLoginHeader t={t.login} app={t.app} />
            <LoginForm labels={t.login} />
          </div>
        </section>
      </div>
    </main>
  );
}

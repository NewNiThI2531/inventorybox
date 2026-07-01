import { LoginForm } from "../../components/auth/login-form";
import { LoginPreviewPanel } from "../../components/auth/login-preview-panel";
import { MobileLoginHeader } from "../../components/auth/mobile-login-header";

export default function LoginPage() {
  return (
    <main className="min-h-svh bg-[#f6f7f9] text-slate-950">
      {/* Desktop: preview panel on the left, login form on the right. */}
      <div className="grid min-h-svh lg:grid-cols-[1.05fr_0.95fr]">
        <LoginPreviewPanel />

        {/* Mobile and desktop: centered login card. */}
        <section className="flex min-h-svh items-center justify-center px-4 py-6 sm:px-8 sm:py-10">
          <div className="flex w-full max-w-md flex-col gap-6">
            <MobileLoginHeader />
          <LoginForm />
          </div>
        </section>
      </div>
    </main>
  );
}

import { BackToDashboardLink } from "../../components/layout/back-to-dashboard-link";
import { ItemsManager } from "../../components/items/items-manager";
import { LanguageToggle } from "../../components/layout/language-toggle";
import { ThemeToggle } from "../../components/layout/theme-toggle";
import { getServerDictionary } from "../../i18n/server";

export default async function ItemsPage() {
  const { locale } = await getServerDictionary();
  const isThai = locale === "th";

  return (
    <main className="app-page">
      <div className="app-shell">
        <header className="app-page-header flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <BackToDashboardLink />
            <h1 className="mt-2 text-3xl font-bold text-slate-950">
              {isThai ? "ของใช้" : "Items"}
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              {isThai
                ? "จัดการของใช้ส่วนตัว พร้อมราคา เรตติ้ง รูปภาพ และโหมดซื้อของ"
                : "Manage personal items with prices, ratings, photos, and Shop Mode."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <LanguageToggle currentLocale={locale} />
            <ThemeToggle />
            <div className="app-status-pill rounded-xl px-4 py-3 text-sm font-semibold">
              Production
            </div>
          </div>
        </header>

        <ItemsManager initialItems={[]} locale={locale} />
      </div>
    </main>
  );
}

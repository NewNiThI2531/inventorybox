import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getServerDictionary } from "../../i18n/server";

export async function BackToDashboardLink() {
  const { t } = await getServerDictionary();

  return (
    <Link
      href="/dashboard"
      className="app-secondary-action group inline-flex w-fit items-center gap-2 rounded-lg px-3 py-2 text-sm font-bold transition hover:-translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-[#3381B1]/20"
    >
      <span
        aria-hidden="true"
        className="grid size-6 place-items-center rounded-full bg-[#0C2C5B] text-base leading-none text-white shadow-sm transition group-hover:-translate-x-0.5"
      >
        <ArrowLeft className="size-4" />
      </span>
      {t.common.backToDashboard}
    </Link>
  );
}

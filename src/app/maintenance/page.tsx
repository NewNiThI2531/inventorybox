import type { Metadata } from "next";
import { headers } from "next/headers";
import { StatusPage } from "../../components/status/status-page";
import { getServerDictionary } from "../../i18n/server";
import {
  getSiteStatus,
  normalizeHostname,
} from "../../lib/maintenance/site-status";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "503 · Maintenance | InventoryBox",
  description: "InventoryBox is temporarily under maintenance.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function MaintenancePage() {
  const [{ locale }, headerList] = await Promise.all([
    getServerDictionary(),
    headers(),
  ]);

  let siteName = headerList.get("x-maintenance-site-name") ?? undefined;
  let runtimeState = headerList.get("x-maintenance-runtime-state") ?? undefined;
  let updatedAt = headerList.get("x-maintenance-updated-at") ?? undefined;

  if (!siteName && !runtimeState && !updatedAt) {
    const hostname = normalizeHostname(
      headerList.get("x-forwarded-host") || headerList.get("host")
    );
    if (hostname) {
      const status = await getSiteStatus(hostname);
      siteName = status.siteName;
      runtimeState = status.runtimeState;
      updatedAt = status.updatedAt;
    }
  }

  return (
    <StatusPage
      code={503}
      locale={locale}
      siteName={siteName}
      runtimeState={runtimeState}
      updatedAt={updatedAt}
    />
  );
}

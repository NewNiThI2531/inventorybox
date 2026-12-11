import type { Metadata } from "next";
import { StatusPage } from "../components/status/status-page";
import { getServerDictionary } from "../i18n/server";

export const metadata: Metadata = {
  title: "404 · Page Not Found | InventoryBox",
  description: "The requested page could not be found.",
};

export default async function NotFound() {
  const { locale } = await getServerDictionary();

  return <StatusPage code={404} locale={locale} />;
}

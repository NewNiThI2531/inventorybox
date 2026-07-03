import { cookies } from "next/headers";
import { defaultLocale, getDictionary, isLocale } from "./dictionaries";

export async function getServerDictionary() {
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get("inventorybox_locale")?.value;
  const locale = isLocale(cookieLocale) ? cookieLocale : defaultLocale;

  return {
    locale,
    t: getDictionary(locale),
  };
}

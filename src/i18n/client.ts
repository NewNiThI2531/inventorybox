"use client";

import { dictionaries, defaultLocale, isLocale, type Locale } from "./dictionaries";

export function getBrowserLocale(): Locale {
  if (typeof document === "undefined") {
    return defaultLocale;
  }

  const cookieLocale = document.cookie
    .split("; ")
    .find((item) => item.startsWith("inventorybox_locale="))
    ?.split("=")[1];

  return isLocale(cookieLocale) ? cookieLocale : defaultLocale;
}

export function getBrowserDictionary() {
  return dictionaries[getBrowserLocale()];
}

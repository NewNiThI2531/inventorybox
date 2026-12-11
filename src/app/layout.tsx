import type { Metadata } from "next";
import { getServerDictionary } from "../i18n/server";
import "./globals.css";

export const metadata: Metadata = {
  title: "InventoryBox",
  description: "Personal inventory tracker for your everyday items and shopping list.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { locale } = await getServerDictionary();

  return (
    <html lang={locale} suppressHydrationWarning>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("inventorybox_theme")||"light";document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme="light";}`,
          }}
        />
        {children}
      </body>
    </html>
  );
}

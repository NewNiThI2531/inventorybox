import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "InventoryBox",
  description: "Personal dashboard for items, notes, expenses, and bills.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}

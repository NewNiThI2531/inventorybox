"use client";

import { useEffect } from "react";
import { StatusPage } from "../components/status/status-page";
import "./globals.css";

type GlobalErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
  unstable_retry?: () => void;
};

export default function GlobalError({
  error,
  reset,
  unstable_retry,
}: GlobalErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  function handleRetry() {
    if (typeof unstable_retry === "function") {
      unstable_retry();
      return;
    }
    if (typeof reset === "function") {
      reset();
      return;
    }
    if (typeof window !== "undefined") {
      window.location.reload();
    }
  }

  return (
    <html lang="th" suppressHydrationWarning>
      <head>
        <title>500 · Error | InventoryBox</title>
      </head>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("inventorybox_theme")||"light";document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme="light";}`,
          }}
        />
        <StatusPage
          code={500}
          errorDigest={error.digest}
          onRetry={handleRetry}
          showLanguageToggle={false}
          usePlainLinks={true}
        />
      </body>
    </html>
  );
}

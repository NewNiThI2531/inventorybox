"use client";

import { useEffect } from "react";
import { StatusPage } from "../components/status/status-page";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
  unstable_retry?: () => void;
};

export default function ErrorPage({
  error,
  reset,
  unstable_retry,
}: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  function handleRetry() {
    if (typeof unstable_retry === "function") {
      unstable_retry();
      return;
    }
    reset();
  }

  return (
    <StatusPage
      code={500}
      errorDigest={error.digest}
      onRetry={handleRetry}
    />
  );
}

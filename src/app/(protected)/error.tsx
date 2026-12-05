"use client";

import { useEffect } from "react";
import { ErrorFallback } from "@/components/ui/ErrorFallback";

export default function ProtectedError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Protected route error:", error);
  }, [error]);

  return (
    <div className="py-10">
      <ErrorFallback
        title="Unable to load page"
        description="We couldn't fetch the latest data right now. Please try again."
        backHref="/dashboard"
        backLabel="Back to dashboard"
        onRetry={reset}
      />
    </div>
  );
}

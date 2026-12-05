"use client";

import { useEffect } from "react";
import { ErrorFallback } from "@/components/ui/ErrorFallback";

export default function LeadsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Leads route error:", error);
  }, [error]);

  return (
    <div className="py-10">
      <ErrorFallback
        title="Unable to load leads"
        description="There was a problem loading lead records. Please retry or return to the leads list."
        backHref="/leads"
        backLabel="Back to leads"
        onRetry={reset}
      />
    </div>
  );
}

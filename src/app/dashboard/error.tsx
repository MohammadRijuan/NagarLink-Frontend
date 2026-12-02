"use client";

import { ErrorState } from "@/components/shared/error-state";

export default function DashboardError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="grid min-h-[50dvh] place-items-center px-4">
      <ErrorState
        title="The dashboard could not be loaded"
        description="Retry to reload this dashboard view."
        onRetry={reset}
      />
    </main>
  );
}

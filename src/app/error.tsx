"use client";

import { ErrorState } from "@/components/shared/error-state";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="grid min-h-dvh place-items-center px-4">
      <ErrorState
        title="The page could not be rendered"
        description="Use retry to attempt rendering again."
        onRetry={reset}
      />
    </main>
  );
}

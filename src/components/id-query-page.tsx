"use client";

import { useSearchParams } from "next/navigation";
import { type ReactNode, Suspense } from "react";

interface IdQueryPageProps {
  render: (id: string) => ReactNode;
}

function IdQueryPageContent({ render }: IdQueryPageProps) {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");

  if (!id) {
    return (
      <p className="text-sm text-danger">
        This link is missing a required reference and cannot be opened directly.
        Please navigate here from its list page.
      </p>
    );
  }

  return render(id);
}

/**
 * The project uses `output: "export"` (static hosting), so dynamic route
 * segments such as `[id]` cannot be used for content created after build
 * time. Detail pages instead live at a fixed static path and read the
 * record id from a `?id=` query string parameter in the browser, matching
 * the "dynamic detail routes under static export" guidance in
 * docs/architecture.md. `useSearchParams` requires a Suspense boundary, so
 * this component provides one.
 */
export function IdQueryPage(props: IdQueryPageProps) {
  return (
    <Suspense
      fallback={<p className="text-sm text-foreground-secondary">Loading…</p>}
    >
      <IdQueryPageContent {...props} />
    </Suspense>
  );
}

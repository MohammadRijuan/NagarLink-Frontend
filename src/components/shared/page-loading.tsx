export function PageLoading() {
  return (
    <main className="space-y-4 p-6" aria-busy="true" aria-label="Loading page">
      <div className="h-8 w-52 animate-pulse rounded-md bg-muted" />
      <div className="h-4 w-80 max-w-full animate-pulse rounded bg-muted" />
      <div className="h-64 animate-pulse rounded-lg border border-border bg-muted/40" />
    </main>
  );
}

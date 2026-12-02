export function LoadingState({ label = "Loading..." }: { label?: string }) {
  return (
    <output className="flex min-h-40 w-full items-center justify-center">
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <span className="size-5 animate-spin rounded-full border-2 border-border border-t-primary" />
        {label}
      </div>
    </output>
  );
}

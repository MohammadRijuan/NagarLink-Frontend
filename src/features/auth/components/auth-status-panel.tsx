import type { ReactNode } from "react";

interface AuthStatusPanelProps {
  action?: ReactNode;
  description: string;
  title: string;
}

export function AuthStatusPanel({
  action,
  description,
  title,
}: AuthStatusPanelProps) {
  return (
    <main className="page-shell grid min-h-svh place-items-center py-10">
      <section
        aria-labelledby="auth-status-heading"
        className="w-full max-w-md border border-border bg-surface p-6 sm:p-8"
      >
        <h1
          className="font-display text-3xl tracking-tight text-foreground"
          id="auth-status-heading"
        >
          {title}
        </h1>
        <p className="mt-3 text-sm leading-6 text-foreground-secondary">
          {description}
        </p>
        {action && <div className="mt-6">{action}</div>}
      </section>
    </main>
  );
}

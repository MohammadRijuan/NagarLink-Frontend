import { Landmark } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

interface AuthLayoutProps {
  children: ReactNode;
  description: string;
  title: string;
}

export function AuthLayout({ children, description, title }: AuthLayoutProps) {
  return (
    <div className="min-h-svh bg-canvas">
      <header className="page-shell flex items-center justify-between border-b border-border py-5 sm:py-6">
        <Link
          aria-label="NagarLink home"
          className="inline-flex items-center gap-3 text-lg font-semibold tracking-tight text-foreground"
          href="/"
        >
          <span className="inline-flex size-10 items-center justify-center rounded-sm border border-border bg-surface text-primary">
            <Landmark aria-hidden="true" size={20} strokeWidth={1.8} />
          </span>
          NagarLink
        </Link>
        <Link
          className="text-sm font-medium text-primary underline-offset-4 hover:underline"
          href="/"
        >
          Back to home
        </Link>
      </header>

      <main className="page-shell grid min-h-[calc(100svh-8rem)] place-items-center py-10 sm:py-14">
        <section
          aria-labelledby="auth-heading"
          className="w-full max-w-md border border-border bg-surface p-5 sm:p-8"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            NagarLink account
          </p>
          <h1
            className="mt-3 font-display text-4xl leading-tight tracking-tight text-foreground"
            id="auth-heading"
          >
            {title}
          </h1>
          <p className="mt-3 text-sm leading-6 text-foreground-secondary">
            {description}
          </p>
          <div className="mt-7">{children}</div>
        </section>
      </main>
    </div>
  );
}

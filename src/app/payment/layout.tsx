import type { ReactNode } from "react";

export default function PaymentLayout({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-canvas px-4 py-10">
      <section className="w-full max-w-lg border border-border bg-surface p-6">
        {children}
      </section>
    </main>
  );
}

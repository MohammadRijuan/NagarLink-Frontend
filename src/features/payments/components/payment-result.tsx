"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AuthGuard } from "@/features/auth/components/auth-guard";
import { usePayment } from "../hooks/use-payments";
import { readPendingPayment } from "../types/payment";

interface PaymentResultProps {
  description: string;
  title: string;
  tone: "success" | "pending" | "danger";
}

const toneStyles = {
  success: "border-success/30 bg-success/10 text-success",
  pending: "border-amber/30 bg-amber/10 text-amber",
  danger: "border-danger/30 bg-danger/10 text-danger",
} as const;

function PaymentResultContent({
  description,
  title,
  tone,
}: PaymentResultProps) {
  const [pointer] = useState(() =>
    typeof window === "undefined" ? null : readPendingPayment(),
  );
  const paymentQuery = usePayment(pointer?.paymentId ?? null);

  useEffect(() => {
    // The pointer is only needed to look up live status here; it is cleared
    // once this page has read it so a later visit does not reuse a stale id.
    if (pointer) {
      try {
        window.sessionStorage.removeItem("nagarlink.pending-payment");
      } catch {
        // Ignore storage errors.
      }
    }
  }, [pointer]);

  return (
    <div className="page-shell max-w-2xl py-16">
      <section className={`border p-6 sm:p-8 ${toneStyles[tone]}`}>
        <h1 className="font-display text-3xl tracking-tight">{title}</h1>
        <p className="mt-3 text-sm leading-6">{description}</p>

        {pointer && (
          <div className="mt-5 rounded-sm bg-surface/60 p-4 text-sm text-foreground">
            {paymentQuery.isPending && <p>Checking the latest status…</p>}
            {paymentQuery.isError && (
              <p>We could not confirm the latest payment status here.</p>
            )}
            {paymentQuery.isSuccess && (
              <p>
                Latest confirmed status:{" "}
                <strong>{paymentQuery.data.status}</strong>
              </p>
            )}
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          {pointer && (
            <Link
              className="inline-flex min-h-11 items-center font-semibold text-primary underline-offset-4 hover:underline"
              href={`/citizen/requests/view?id=${pointer.requestId}`}
            >
              View this service request
            </Link>
          )}
          <Link
            className="inline-flex min-h-11 items-center font-semibold text-primary underline-offset-4 hover:underline"
            href="/citizen/requests"
          >
            Go to my requests
          </Link>
        </div>
      </section>
    </div>
  );
}

export function PaymentResult(props: PaymentResultProps) {
  return (
    <AuthGuard allowedRoles={["CITIZEN"]}>
      <PaymentResultContent {...props} />
    </AuthGuard>
  );
}

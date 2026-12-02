export default function PaymentFailedFoundationPage() {
  return (
    <div>
      <p className="text-sm font-semibold text-destructive">
        Payment return route
      </p>
      <h1 className="mt-2 font-heading text-2xl font-semibold">Failed</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Provider callbacks remain backend-owned. Status reconciliation begins in
        Phase 8.
      </p>
    </div>
  );
}

export default function PaymentUnderReviewFoundationPage() {
  return (
    <div>
      <p className="text-sm font-semibold text-warning">Payment return route</p>
      <h1 className="mt-2 font-heading text-2xl font-semibold">Under review</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Provider callbacks remain backend-owned. Status reconciliation begins in
        Phase 8.
      </p>
    </div>
  );
}

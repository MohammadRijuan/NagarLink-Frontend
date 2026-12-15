"use client";

import { usePublicStats } from "@/hooks/use-stats";

export function PublicStatsStrip() {
  const { data } = usePublicStats();
  const stats = data?.data;

  // Real numbers only: render nothing while loading, on error, or on an empty platform.
  if (!stats || (stats.completedJobs === 0 && stats.activeStaff === 0)) {
    return null;
  }

  const items = [
    { label: "Jobs completed", value: stats.completedJobs },
    { label: "Active service providers", value: stats.activeStaff },
    { label: "Service departments", value: stats.departments },
    {
      label: "Average rating",
      value: stats.averageRating ? `${stats.averageRating} / 5` : "—",
    },
  ];

  return (
    <section
      aria-label="NagarLink in numbers"
      className="border-y border-border bg-surface"
    >
      <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 text-center sm:px-6 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.label}>
            <dd className="font-heading text-3xl font-bold text-primary">
              {item.value}
            </dd>
            <dt className="mt-1 text-sm text-muted-foreground">{item.label}</dt>
          </div>
        ))}
      </dl>
    </section>
  );
}

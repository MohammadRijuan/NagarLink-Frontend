"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface StatusBarChartDatum {
  label: string;
  count: number;
}

export function StatusBarChart({
  data,
  height = 220,
}: {
  data: StatusBarChartDatum[];
  height?: number;
}) {
  if (data.every((item) => item.count === 0)) {
    return (
      <p className="text-sm text-foreground-secondary">No data to chart yet.</p>
    );
  }

  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer height="100%" width="100%">
        <BarChart
          data={data}
          margin={{ top: 4, right: 8, left: -16, bottom: 0 }}
        >
          <CartesianGrid stroke="var(--color-border)" vertical={false} />
          <XAxis
            axisLine={{ stroke: "var(--color-border)" }}
            dataKey="label"
            tick={{ fill: "var(--color-foreground-secondary)", fontSize: 12 }}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            axisLine={false}
            tick={{ fill: "var(--color-foreground-secondary)", fontSize: 12 }}
            tickLine={false}
            width={28}
          />
          <Tooltip
            contentStyle={{
              background: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              borderRadius: 2,
              fontSize: 12,
            }}
            cursor={{ fill: "var(--color-surface-muted)" }}
          />
          <Bar
            dataKey="count"
            fill="var(--color-primary)"
            radius={[2, 2, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

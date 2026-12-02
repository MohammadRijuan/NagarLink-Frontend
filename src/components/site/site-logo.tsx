import Link from "next/link";

export function SiteLogo({
  compact = false,
  variant = "light",
}: {
  compact?: boolean;
  variant?: "light" | "dark";
}) {
  return (
    <Link
      href="/"
      aria-label="NagarLink home"
      className={`group flex w-fit items-center gap-2.5 ${
        variant === "dark" ? "text-white" : "text-foreground"
      }`}
    >
      <span
        className={`grid size-10 shrink-0 place-items-center rounded-xl border ${
          variant === "dark"
            ? "border-white/25 bg-white/10"
            : "border-primary/15 bg-primary/5"
        }`}
      >
        <svg
          aria-hidden="true"
          className={`size-7 ${variant === "dark" ? "text-white" : "text-primary"}`}
          viewBox="0 0 40 40"
          fill="none"
        >
          <path
            d="M15.5 13h-3a7 7 0 0 0 0 14h5m7-14h3a7 7 0 0 1 0 14h-5m-6-7h7"
            stroke="currentColor"
            strokeWidth="3.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle
            cx="12.5"
            cy="13"
            r="2.5"
            className={variant === "dark" ? "fill-sand" : "fill-accent"}
          />
          <circle
            cx="27.5"
            cy="27"
            r="2.5"
            className={variant === "dark" ? "fill-sand" : "fill-accent"}
          />
        </svg>
      </span>
      {!compact ? (
        <span className="font-heading text-lg font-semibold tracking-tight">
          Nagar
          <span className={variant === "dark" ? "text-sand" : "text-secondary"}>
            Link
          </span>
        </span>
      ) : null}
    </Link>
  );
}

import { Landmark } from "lucide-react";
import Link from "next/link";
import { AuthNavigation } from "@/features/auth/components/auth-navigation";
import { PostRequestCta } from "@/features/auth/components/post-request-cta";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/#services", label: "Services" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/contact", label: "Contact" },
] as const;

export function SiteNavbar() {
  return (
    <header className="border-b border-border bg-surface/80 backdrop-blur">
      <div className="page-shell flex flex-wrap items-center justify-between gap-3 py-5 sm:py-6">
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

        <nav
          aria-label="Primary"
          className="order-3 flex w-full basis-full items-center justify-center gap-6 border-t border-border py-3 text-sm font-medium text-foreground-secondary sm:order-none sm:w-auto sm:basis-auto sm:border-0 sm:py-0"
        >
          {NAV_LINKS.map((link) => (
            <Link
              className="transition-colors hover:text-foreground"
              href={link.href}
              key={link.href}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <PostRequestCta />
          <AuthNavigation showSessionStatus={false} />
        </div>
      </div>
    </header>
  );
}

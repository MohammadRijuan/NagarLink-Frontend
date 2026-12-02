import Link from "next/link";
import { SiteLogo } from "@/components/site/site-logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-footer text-foreground">
      <div className="mx-auto grid max-w-6xl gap-9 px-4 py-10 sm:px-6 sm:py-12 md:grid-cols-[1fr_1fr]">
        <div>
          <SiteLogo />
          <p className="mt-4 max-w-sm text-sm leading-6 text-muted-foreground">
            Find service providers, compare quotations, and connect your skills
            with people looking for help.
          </p>
        </div>
        <div className="md:justify-self-end">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Explore
          </p>
          <nav
            className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm sm:grid-cols-3"
            aria-label="Footer navigation"
          >
            <Link className="hover:text-primary" href="/#services">
              Services
            </Link>
            <Link className="hover:text-primary" href="/#how-it-works">
              How it works
            </Link>
            <Link className="hover:text-primary" href="/#why-nagarlink">
              Why NagarLink
            </Link>
            <Link className="hover:text-primary" href="/#about">
              About
            </Link>
            <Link className="hover:text-primary" href="/#become-a-provider">
              For providers
            </Link>
            <Link className="hover:text-primary" href="/contact">
              Contact
            </Link>
          </nav>
        </div>
      </div>
      <div className="border-t border-primary/10 px-4 py-4 text-xs text-muted-foreground sm:px-6">
        <div className="mx-auto max-w-6xl">
          A service marketplace connecting customers and providers.
        </div>
      </div>
    </footer>
  );
}

import { Landmark, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="page-shell grid gap-10 py-12 sm:py-16 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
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
          <p className="mt-4 max-w-sm text-sm leading-6 text-foreground-secondary">
            NagarLink connects citizens with local service departments — report
            an issue, get a fair quotation from verified staff, pay securely,
            and track the work through to completion.
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground">
            Quick links
          </p>
          <ul className="mt-4 space-y-2 text-sm text-foreground-secondary">
            <li>
              <Link className="hover:text-foreground" href="/#services">
                Services
              </Link>
            </li>
            <li>
              <Link className="hover:text-foreground" href="/#how-it-works">
                How it works
              </Link>
            </li>
            <li>
              <Link className="hover:text-foreground" href="/contact">
                Contact
              </Link>
            </li>
            <li>
              <Link
                className="hover:text-foreground"
                href="/citizen/apply-staff"
              >
                Become a staff member
              </Link>
            </li>
            <li>
              <Link className="hover:text-foreground" href="/login">
                Sign in
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground">
            Contact
          </p>
          <ul className="mt-4 space-y-3 text-sm text-foreground-secondary">
            <li className="flex items-start gap-2">
              <Mail aria-hidden="true" className="mt-0.5 shrink-0" size={16} />
              <a
                className="hover:text-foreground"
                href="mailto:support@nagarlink.example"
              >
                support@nagarlink.example
              </a>
            </li>
            <li className="flex items-start gap-2">
              <Phone aria-hidden="true" className="mt-0.5 shrink-0" size={16} />
              <a className="hover:text-foreground" href="tel:+8800000000">
                +880 00 0000 000
              </a>
            </li>
            <li className="flex items-start gap-2">
              <MapPin
                aria-hidden="true"
                className="mt-0.5 shrink-0"
                size={16}
              />
              <span>Civic Services House, Dhaka, Bangladesh</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border py-5">
        <p className="page-shell text-xs text-foreground-secondary">
          © {new Date().getFullYear()} NagarLink. A connected civic services
          platform.
        </p>
      </div>
    </footer>
  );
}

import { Mail, MapPin, Phone } from "lucide-react";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteNavbar } from "@/components/site/site-navbar";

export default function ContactPage() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteNavbar />

      <main className="page-shell py-16 sm:py-20" id="main-content">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Get in touch
        </p>
        <h1 className="mt-3 font-display text-4xl tracking-tight text-foreground sm:text-5xl">
          Contact NagarLink
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-foreground-secondary">
          For an existing service request, the fastest way to get an update is
          to sign in and check your request directly. For anything else —
          partnership questions, platform issues, or general enquiries — reach
          us using the details below.
        </p>

        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          <article className="border border-border bg-surface p-6">
            <span className="inline-flex size-10 items-center justify-center rounded-sm border border-border bg-canvas text-primary">
              <Mail aria-hidden="true" size={20} strokeWidth={1.8} />
            </span>
            <h2 className="mt-4 font-semibold text-foreground">Email</h2>
            <a
              className="mt-2 block text-sm text-primary underline-offset-4 hover:underline"
              href="mailto:support@nagarlink.example"
            >
              support@nagarlink.example
            </a>
          </article>
          <article className="border border-border bg-surface p-6">
            <span className="inline-flex size-10 items-center justify-center rounded-sm border border-border bg-canvas text-primary">
              <Phone aria-hidden="true" size={20} strokeWidth={1.8} />
            </span>
            <h2 className="mt-4 font-semibold text-foreground">Phone</h2>
            <a
              className="mt-2 block text-sm text-primary underline-offset-4 hover:underline"
              href="tel:+8800000000"
            >
              +880 00 0000 000
            </a>
            <p className="mt-1 text-xs text-foreground-secondary">
              Sunday–Thursday, 9am–5pm
            </p>
          </article>
          <article className="border border-border bg-surface p-6">
            <span className="inline-flex size-10 items-center justify-center rounded-sm border border-border bg-canvas text-primary">
              <MapPin aria-hidden="true" size={20} strokeWidth={1.8} />
            </span>
            <h2 className="mt-4 font-semibold text-foreground">Office</h2>
            <p className="mt-2 text-sm text-foreground-secondary">
              Civic Services House, Dhaka, Bangladesh
            </p>
          </article>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}

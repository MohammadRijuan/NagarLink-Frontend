import { ArrowRight, BriefcaseBusiness, Search } from "lucide-react";
import Link from "next/link";
import { FindServiceCta } from "@/components/site/find-service-cta";
import { JoinProviderCta } from "@/components/site/join-provider-cta";

export default function ContactPage() {
  return (
    <main>
      <section className="bg-background">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[.9fr_1.1fr] lg:gap-16">
          <div className="flex flex-col justify-center" data-aos="fade-up">
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-secondary">
              Contact NagarLink
            </p>
            <h1 className="mt-4 max-w-xl font-heading text-4xl font-bold leading-[1.08] tracking-tight sm:text-6xl">
              Looking for help—or ready to offer yours?
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">
              Whether you need a service provider or want to work through
              NagarLink, choose the path that fits. We’ll take you to the
              platform flow for that purpose.
            </p>
          </div>

          <div
            className="divide-y divide-border border-y border-border"
            data-aos="fade-left"
          >
            <div className="grid gap-5 py-7 sm:grid-cols-[3.5rem_1fr_auto] sm:items-center">
              <span className="grid size-12 place-items-center rounded-2xl bg-accent/15 text-primary">
                <Search className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-secondary">
                  For customers
                </p>
                <h2 className="mt-1 font-heading text-xl font-semibold">
                  Need a worker for a job?
                </h2>
                <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                  Tell NagarLink what service you need, then compare quotations
                  and choose a provider.
                </p>
              </div>
              <FindServiceCta className="w-full sm:w-auto" />
            </div>

            <div className="grid gap-5 py-7 sm:grid-cols-[3.5rem_1fr_auto] sm:items-center">
              <span className="grid size-12 place-items-center rounded-2xl bg-sand/30 text-primary">
                <BriefcaseBusiness className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-secondary">
                  For service providers
                </p>
                <h2 className="mt-1 font-heading text-xl font-semibold">
                  Have skills you want to offer?
                </h2>
                <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                  Create a customer account and submit a provider application
                  describing your experience and location.
                </p>
              </div>
              <JoinProviderCta
                label="Apply to join"
                className="w-full sm:w-auto"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-surface">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 sm:py-12 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <p className="font-heading text-lg font-semibold">
              Need to reach NagarLink about something else?
            </p>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              No verified general contact details or message-submission
              destination are configured for this website yet, so we don’t
              publish a contact form or guess an email address or phone number.
            </p>
          </div>
          <Link
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-secondary"
            href="/#about"
          >
            About NagarLink
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  );
}

import {
  ArrowRight,
  BadgeCheck,
  ClipboardList,
  FileCheck2,
  Search,
  Wrench,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { FindServiceCta } from "@/components/site/find-service-cta";
import { JoinProviderCta } from "@/components/site/join-provider-cta";
import { PublicStatsStrip } from "@/components/site/public-stats-strip";
import { ProviderApplicationSection } from "@/components/site/provider-application-section";

const customerSteps = [
  {
    number: "01",
    title: "Tell us what you need",
    text: "Describe the job and share where the work is needed.",
    icon: ClipboardList,
  },
  {
    number: "02",
    title: "Compare quotations",
    text: "Review quotations submitted by providers invited to your request.",
    icon: Search,
  },
  {
    number: "03",
    title: "Choose your provider",
    text: "Select the quotation that works for you before moving forward.",
    icon: FileCheck2,
  },
  {
    number: "04",
    title: "Get the work done",
    text: "Follow the assigned work, review its completion, and share feedback.",
    icon: BadgeCheck,
  },
];

const benefits = [
  {
    audience: "For customers",
    title: "Find help without starting from scratch",
    text: "Describe the job in one request instead of searching through disconnected conversations.",
  },
  {
    audience: "For customers",
    title: "Compare before you choose",
    text: "Review quotations for your request and select a provider before proceeding.",
  },
  {
    audience: "For everyone",
    title: "Keep the work organized",
    text: "The request, selected provider, progress updates, and completion evidence stay connected.",
  },
  {
    audience: "For providers",
    title: "See opportunities that fit your skills",
    text: "Eligible providers receive invitations, respond to the work, and can submit a quotation.",
  },
  {
    audience: "For customers",
    title: "Review completion and leave feedback",
    text: "After work is completed, customers can share feedback about the assignment.",
  },
];

export default function HomePage() {
  return (
    <main>
      <section
        id="top"
        className="scroll-mt-20 overflow-hidden bg-background"
        aria-labelledby="hero-heading"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[1fr_.92fr] lg:gap-16 lg:py-16">
          <div className="py-2" data-aos="fade-up">
            <p className="inline-flex items-center gap-2 rounded-full bg-accent/15 px-4 py-2 text-sm font-semibold text-primary">
              <Wrench className="size-4" aria-hidden="true" />
              Local skills. Everyday services.
            </p>
            <h1
              id="hero-heading"
              className="mt-6 max-w-2xl font-heading text-4xl font-bold leading-[1.05] tracking-tight text-foreground sm:text-6xl xl:text-7xl"
            >
              Need a skilled worker?{" "}
              <span className="text-secondary">
                Find the right help nearby.
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">
              NagarLink connects people who need a job done with service
              providers ready to put their skills to work. Request help, compare
              quotations, and choose who you want to work with.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <FindServiceCta className="w-full sm:w-auto" />
              <JoinProviderCta
                label="Become a Service Provider"
                className="w-full border-border bg-surface text-foreground hover:bg-muted sm:w-auto"
              />
            </div>
            <p className="mt-5 max-w-lg text-sm leading-6 text-muted-foreground">
              Service options depend on the departments and categories
              configured in NagarLink.
            </p>
          </div>

          <div
            className="relative min-h-[25rem] overflow-hidden rounded-[2rem] bg-muted sm:min-h-[34rem]"
            data-aos="fade-left"
          >
            <Image
              src="/marketplace/electrician.jpg"
              alt="Illustrative photograph of an electrician repairing an electrical panel."
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 46vw"
              className="object-cover object-[48%_center]"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 via-ink/35 to-transparent p-6 pt-24 text-white sm:p-8 sm:pt-28">
              <p className="text-sm font-semibold text-sand">
                A platform for both sides of the work
              </p>
              <p className="mt-2 max-w-md font-heading text-2xl font-semibold leading-snug sm:text-3xl">
                Find help for the job. Find opportunities for your skills.
              </p>
              <p className="mt-2 text-xs text-white/75">
                Illustrative stock photography; not a NagarLink worker.
              </p>
            </div>
          </div>
        </div>
      </section>

      <PublicStatsStrip />

      <section
        id="services"
        className="scroll-mt-20 border-y border-border bg-surface"
        aria-labelledby="services-heading"
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="grid gap-6 md:grid-cols-[.8fr_1.2fr] md:items-end">
            <div data-aos="fade-up">
              <p className="text-sm font-semibold uppercase tracking-[0.12em] text-secondary">
                Explore services
              </p>
              <h2
                id="services-heading"
                className="mt-3 max-w-xl font-heading text-3xl font-bold leading-tight sm:text-4xl"
              >
                Everyday jobs need the right skills.
              </h2>
            </div>
            <p className="max-w-2xl leading-7 text-muted-foreground md:justify-self-end">
              From a plumbing repair to electrical work, NagarLink is designed
              to help people describe the job and connect with a provider. The
              examples shown here are not a live service list; actual options
              depend on configured categories.
            </p>
          </div>

          <div className="mt-9 grid gap-4 md:grid-cols-[1.15fr_.85fr]">
            <figure
              className="group relative min-h-[20rem] overflow-hidden rounded-3xl bg-muted sm:min-h-[27rem]"
              data-aos="fade-up"
            >
              <Image
                src="/marketplace/plumber.jpg"
                alt="Illustrative photograph of a worker repairing plumbing beneath a sink."
                fill
                sizes="(max-width: 768px) 100vw, 55vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-ink/80 to-transparent p-5 pt-20 text-white sm:p-7 sm:pt-24">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-sand">
                    Example service need
                  </p>
                  <h3 className="mt-1 font-heading text-2xl font-semibold">
                    Plumbing
                  </h3>
                </div>
                <Wrench className="mb-1 size-5" aria-hidden="true" />
              </figcaption>
            </figure>

            <div className="flex flex-col gap-4">
              <figure
                className="group relative min-h-[16rem] flex-1 overflow-hidden rounded-3xl bg-muted"
                data-aos="fade-up"
              >
                <Image
                  src="/marketplace/electrician.jpg"
                  alt="Illustrative photograph of an electrician working on an electrical panel."
                  fill
                  sizes="(max-width: 768px) 100vw, 40vw"
                  className="object-cover object-[40%_center] transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent p-5 pt-16 text-white">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-sand">
                    Example service need
                  </p>
                  <h3 className="mt-1 font-heading text-xl font-semibold">
                    Electrical work
                  </h3>
                </figcaption>
              </figure>
              <div className="flex flex-col justify-between gap-5 rounded-3xl bg-secondary p-6 text-white sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-white/70">
                    Need help?
                  </p>
                  <p className="mt-2 max-w-sm font-heading text-xl font-semibold">
                    Start with the work you need done.
                  </p>
                </div>
                <FindServiceCta className="shrink-0 bg-white text-primary hover:bg-background" />
              </div>
            </div>
          </div>
          <p className="mt-4 text-xs leading-5 text-muted-foreground">
            Service examples and photography are illustrative. The available
            departments and categories are determined by platform configuration.
          </p>
        </div>
      </section>

      <section
        id="how-it-works"
        className="scroll-mt-20 bg-background"
        aria-labelledby="how-heading"
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div data-aos="fade-up">
              <p className="text-sm font-semibold uppercase tracking-[0.12em] text-secondary">
                How it works
              </p>
              <h2
                id="how-heading"
                className="mt-3 max-w-2xl font-heading text-3xl font-bold leading-tight sm:text-4xl"
              >
                Four simple steps from request to finished work.
              </h2>
            </div>
            <FindServiceCta className="w-fit" />
          </div>

          <ol className="mt-10 grid border-y border-border sm:grid-cols-2 lg:grid-cols-4">
            {customerSteps.map((step) => {
              const Icon = step.icon;
              return (
                <li
                  key={step.number}
                  className="border-b border-border py-6 sm:px-5 sm:py-7 lg:border-b-0 lg:border-r lg:first:pl-0 lg:last:border-r-0 lg:last:pr-0"
                  data-aos="fade-up"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-heading text-sm font-bold text-accent">
                      {step.number}
                    </span>
                    <Icon
                      className="size-5 text-secondary"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-7 font-heading text-xl font-semibold">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {step.text}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <ProviderApplicationSection />

      <section
        id="why-nagarlink"
        className="scroll-mt-20 border-y border-border bg-surface"
        aria-labelledby="why-heading"
      >
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[.75fr_1.25fr]">
          <div data-aos="fade-up">
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-secondary">
              Why NagarLink
            </p>
            <h2
              id="why-heading"
              className="mt-3 max-w-md font-heading text-3xl font-bold leading-tight sm:text-4xl"
            >
              Better connections make work easier to navigate.
            </h2>
            <p className="mt-5 max-w-md leading-7 text-muted-foreground">
              A shared place to request work, compare prices, coordinate
              assignments, and review what was done.
            </p>
          </div>
          <ol className="divide-y divide-border border-y border-border">
            {benefits.map((benefit, index) => (
              <li
                key={benefit.title}
                className="grid gap-2 py-5 sm:grid-cols-[2.5rem_9rem_1fr]"
                data-aos="fade-up"
              >
                <span className="font-heading text-sm font-bold text-accent">
                  0{index + 1}
                </span>
                <span className="text-xs font-semibold uppercase tracking-[0.08em] text-secondary">
                  {benefit.audience}
                </span>
                <div>
                  <h3 className="font-heading font-semibold">
                    {benefit.title}
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    {benefit.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        id="about"
        className="scroll-mt-20 bg-accent/15"
        aria-labelledby="about-heading"
      >
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 sm:py-16 md:grid-cols-[.75fr_1.25fr]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-secondary">
              About NagarLink
            </p>
            <h2
              id="about-heading"
              className="mt-3 max-w-md font-heading text-3xl font-bold leading-tight sm:text-4xl"
            >
              Built around people who need a hand and people ready to lend one.
            </h2>
          </div>
          <div className="max-w-2xl space-y-4 text-lg leading-8 text-foreground/80">
            <p>
              NagarLink brings customers and service providers together through
              a practical service marketplace. Customers can explain the work
              they need and compare quotations. Skilled people can apply to
              join, respond to invitations, and earn by completing assigned
              work.
            </p>
            <p>
              Our aim is to make finding help and offering a service clearer for
              everyone involved—without promising work or outcomes that no
              platform can guarantee.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-primary text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16">
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-sand">
            Start with NagarLink
          </p>
          <h2 className="mt-3 max-w-2xl font-heading text-3xl font-bold leading-tight sm:text-4xl">
            What brings you here today?
          </h2>
          <div className="mt-8 grid gap-px overflow-hidden rounded-3xl bg-white/15 md:grid-cols-2">
            <div className="bg-primary p-6 sm:p-8">
              <p className="text-sm text-white/70">Looking for a worker?</p>
              <h3 className="mt-2 font-heading text-2xl font-semibold">
                Find the right help for your job.
              </h3>
              <FindServiceCta className="mt-6 bg-white text-primary hover:bg-background" />
            </div>
            <div className="bg-primary p-6 sm:p-8">
              <p className="text-sm text-white/70">
                Want to earn by providing services?
              </p>
              <h3 className="mt-2 font-heading text-2xl font-semibold">
                Put your skills in front of people who need them.
              </h3>
              <JoinProviderCta
                label="Join as a Service Provider"
                className="mt-6 border-white/60 text-white hover:bg-white/10"
              />
            </div>
          </div>
          <Link
            className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-white/80 hover:text-white"
            href="/contact"
          >
            Questions? Visit Contact
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  );
}

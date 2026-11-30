import {
  Building2,
  CheckCircle2,
  ClipboardList,
  Droplets,
  ShieldCheck,
  Trash2,
  UserCheck,
  Wallet,
} from "lucide-react";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteNavbar } from "@/components/site/site-navbar";
import { PostRequestCta } from "@/features/auth/components/post-request-cta";

const SERVICE_CATEGORIES = [
  {
    icon: Building2,
    title: "Roads & infrastructure",
    description:
      "Potholes, broken pavements, streetlights, and other public works issues.",
  },
  {
    icon: Droplets,
    title: "Water & sanitation",
    description:
      "Water supply faults, drainage, and sanitation complaints handled by local teams.",
  },
  {
    icon: ShieldCheck,
    title: "Public safety",
    description:
      "Unsafe sites, hazards, and safety concerns routed to the right department.",
  },
  {
    icon: Trash2,
    title: "Waste management",
    description: "Missed collections, illegal dumping, and cleanup requests.",
  },
] as const;

const STEPS = [
  {
    icon: ClipboardList,
    title: "Submit your request",
    description:
      "Describe the issue, choose a department, and add your location — it takes a couple of minutes.",
  },
  {
    icon: UserCheck,
    title: "Get a quotation",
    description:
      "A manager invites qualified, verified staff who submit a fee quotation for the work.",
  },
  {
    icon: Wallet,
    title: "Pay the advance",
    description:
      "Choose a quotation and pay a 15% advance securely to confirm the job.",
  },
  {
    icon: CheckCircle2,
    title: "Track to completion",
    description:
      "Follow progress, review the finished work, and leave feedback once it's done.",
  },
] as const;

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteNavbar />

      <main id="main-content">
        <section className="page-shell flex flex-col justify-center py-16 sm:py-20 lg:py-24">
          <div className="max-w-5xl">
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary sm:text-sm">
              <span aria-hidden="true" className="h-px w-8 bg-clay" />A
              connected civic platform
            </p>
            <h1 className="mt-7 max-w-5xl font-display text-[clamp(2.75rem,8vw,6rem)] leading-[0.98] tracking-[-0.045em] text-foreground">
              Public services,
              <br />
              <span className="text-primary">within reach.</span>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-7 text-foreground-secondary sm:mt-9 sm:text-lg sm:leading-8">
              Report a civic issue, get a fair quotation from verified local
              staff, pay securely, and follow the work through to completion —
              all in one place.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <PostRequestCta />
              <a
                className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
                href="#how-it-works"
              >
                See how it works
              </a>
            </div>
          </div>
        </section>

        <section className="border-t border-border bg-surface py-10">
          <div className="page-shell grid gap-6 sm:grid-cols-3">
            <div>
              <p className="font-display text-3xl text-foreground">15%</p>
              <p className="mt-1 text-sm text-foreground-secondary">
                Advance payment protects both citizen and staff before work
                begins.
              </p>
            </div>
            <div>
              <p className="font-display text-3xl text-foreground">4 steps</p>
              <p className="mt-1 text-sm text-foreground-secondary">
                From submitting a request to a reviewed, completed job.
              </p>
            </div>
            <div>
              <p className="font-display text-3xl text-foreground">Verified</p>
              <p className="mt-1 text-sm text-foreground-secondary">
                Every staff account is reviewed and approved before taking
                requests.
              </p>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="services-heading"
          className="border-t border-border bg-surface py-16 sm:py-20"
          id="services"
        >
          <div className="page-shell">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              What you can report
            </p>
            <h2
              className="mt-3 font-display text-3xl tracking-tight text-foreground sm:text-4xl"
              id="services-heading"
            >
              Services across local departments
            </h2>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {SERVICE_CATEGORIES.map((category) => (
                <article
                  className="border border-border bg-canvas p-5"
                  key={category.title}
                >
                  <span className="inline-flex size-10 items-center justify-center rounded-sm border border-border bg-surface text-primary">
                    <category.icon
                      aria-hidden="true"
                      size={20}
                      strokeWidth={1.8}
                    />
                  </span>
                  <h3 className="mt-4 font-semibold text-foreground">
                    {category.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-foreground-secondary">
                    {category.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          aria-labelledby="how-it-works-heading"
          className="border-t border-border py-16 sm:py-20"
          id="how-it-works"
        >
          <div className="page-shell">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              The process
            </p>
            <h2
              className="mt-3 font-display text-3xl tracking-tight text-foreground sm:text-4xl"
              id="how-it-works-heading"
            >
              How NagarLink works
            </h2>
            <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((step, index) => (
                <li
                  className="border border-border bg-surface p-5"
                  key={step.title}
                >
                  <span className="text-xs font-semibold text-primary">
                    Step {index + 1}
                  </span>
                  <span className="mt-3 flex size-10 items-center justify-center rounded-sm bg-primary-soft text-primary">
                    <step.icon aria-hidden="true" size={20} strokeWidth={1.8} />
                  </span>
                  <h3 className="mt-4 font-semibold text-foreground">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-foreground-secondary">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="border-t border-border bg-primary-soft py-14 sm:py-16">
          <div className="page-shell flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-2xl tracking-tight text-foreground sm:text-3xl">
                Have an issue to report?
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-foreground-secondary">
                Create a free account and submit your first request in under two
                minutes.
              </p>
            </div>
            <PostRequestCta />
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

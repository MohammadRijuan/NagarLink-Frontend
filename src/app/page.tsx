import { Landmark } from "lucide-react";

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="page-shell flex items-center justify-between border-b border-border py-5 sm:py-6">
        <a
          aria-label="NagarLink home"
          className="inline-flex items-center gap-3 text-lg font-semibold tracking-tight text-foreground"
          href="/"
        >
          <span className="inline-flex size-10 items-center justify-center rounded-sm border border-border bg-surface text-primary">
            <Landmark aria-hidden="true" size={20} strokeWidth={1.8} />
          </span>
          NagarLink
        </a>
        <p className="hidden text-sm font-medium text-foreground-secondary sm:block">
          Civic services, connected
        </p>
      </header>

      <main
        className="page-shell flex flex-1 flex-col justify-center py-16 sm:py-20 lg:py-24"
        id="main-content"
      >
        <section aria-labelledby="intro-heading" className="max-w-5xl">
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary sm:text-sm">
            <span aria-hidden="true" className="h-px w-8 bg-clay" />A connected
            civic platform
          </p>
          <h1
            className="mt-7 max-w-5xl font-display text-[clamp(3.25rem,8vw,7.25rem)] leading-[0.98] tracking-[-0.055em] text-foreground"
            id="intro-heading"
          >
            Public services,
            <br />
            <span className="text-primary">within reach.</span>
          </h1>
          <p className="mt-7 max-w-xl text-base leading-7 text-foreground-secondary sm:mt-9 sm:text-lg sm:leading-8">
            NagarLink brings people and local service teams into one clear,
            reliable place.
          </p>
        </section>

        <div className="mt-16 flex flex-col gap-3 border-t border-border pt-5 text-xs font-medium uppercase tracking-[0.12em] text-foreground-secondary sm:mt-20 sm:flex-row sm:items-center sm:justify-between sm:pt-6">
          <p>Made for public service</p>
          <p>Clear information. Connected support.</p>
        </div>
      </main>
    </>
  );
}

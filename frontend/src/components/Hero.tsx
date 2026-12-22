import type { ReactNode } from "react";

interface HeroProps {
  children: ReactNode;
}

export function Hero({ children }: HeroProps) {
  return (
    <section className="hero-surface border-b border-slate-200/70 py-5 sm:py-7 dark:border-slate-800/80">
      {/* Subtle floating ambient gradient orbs */}
      <div
        aria-hidden="true"
        className="animate-float-slow pointer-events-none absolute -left-20 -top-24 h-64 w-64 rounded-full bg-teal-400/20 blur-3xl dark:bg-teal-500/22"
      />
      <div
        aria-hidden="true"
        className="animate-float-slower pointer-events-none absolute -bottom-24 right-0 h-64 w-64 rounded-full bg-sky-400/18 blur-3xl dark:bg-sky-500/20"
      />
      <div
        aria-hidden="true"
        className="animate-float-slow pointer-events-none absolute left-1/2 top-1/3 h-48 w-48 -translate-x-1/2 rounded-full bg-orange-400/12 blur-3xl dark:bg-orange-500/12"
      />

      <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-5 lg:grid-cols-12 lg:gap-8">
          <div className="text-center lg:col-span-5 lg:text-left">
            <h1 className="text-balance text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-[2.2rem] lg:leading-[1.15] dark:text-white">
              From unclear client requests to{" "}
              <span className="text-gradient-brand">verified project scope.</span>
            </h1>
            <p className="mx-auto mt-2.5 max-w-xl text-pretty text-sm leading-6 text-slate-600 lg:mx-0 dark:text-slate-300">
              Paste a client message. BriefReady separates what is confirmed from
              what is unclear or missing, quotes the client&apos;s own words, and
              drafts the questions to ask next.
            </p>
          </div>

          <div className="lg:col-span-7">{children}</div>
        </div>
      </div>
    </section>
  );
}

import type { ReactNode } from "react";

interface HeroProps {
  children: ReactNode;
}

export function Hero({ children }: HeroProps) {
  return (
    <section className="hero-surface border-b border-slate-200/70 pb-10 pt-8 sm:pb-12 sm:pt-12">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 text-center sm:mb-8">
          <h1 className="text-balance text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]">
            From unclear client requests to verified project scope.
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-pretty text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
            Paste a client message. BriefReady separates what is confirmed from
            what is unclear or missing, quotes the client&apos;s own words, and
            drafts the questions to ask next.
          </p>
        </div>

        {children}
      </div>
    </section>
  );
}

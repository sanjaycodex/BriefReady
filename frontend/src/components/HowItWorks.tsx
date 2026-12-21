import {
  ClipboardCheck,
  FileSearch,
  MessageSquareQuote,
  Quote,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";

const STEPS = [
  {
    step: "1",
    title: "Paste",
    description:
      "Drop in any informal client message from email, chat, or a brief doc.",
    icon: MessageSquareQuote,
  },
  {
    step: "2",
    title: "Review the evidence",
    description:
      "See every decision labelled Confirmed, Unclear, or Missing with exact quotes.",
    icon: FileSearch,
  },
  {
    step: "3",
    title: "Copy your brief and questions",
    description:
      "Edit, copy, export Markdown, or save a private link for your client.",
    icon: ClipboardCheck,
  },
];

const VALUE_POINTS = [
  {
    text: "Every point is quoted from the client's message",
    icon: Quote,
  },
  {
    text: "Unclear is the default when in doubt",
    icon: ShieldCheck,
  },
  {
    text: "You decide, the tool never guesses",
    icon: SlidersHorizontal,
  },
];

export function HowItWorks() {
  return (
    <section
      aria-label="How BriefReady works"
      className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8"
    >
      <div className="mb-6 text-center">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
          How it works
        </h2>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {STEPS.map(({ step, title, description, icon: Icon }) => (
          <div
            key={step}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[var(--shadow-card)]"
          >
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Icon className="h-4.5 w-4.5" aria-hidden="true" />
              </div>
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Step {step}
              </span>
            </div>
            <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
            <p className="mt-1.5 text-sm leading-6 text-slate-600">
              {description}
            </p>
          </div>
        ))}
      </div>

      <ul className="mt-6 grid gap-3 sm:grid-cols-3">
        {VALUE_POINTS.map(({ text, icon: Icon }) => (
          <li
            key={text}
            className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white/70 px-3.5 py-2.5 text-xs font-medium text-slate-700"
          >
            <Icon
              className="h-4 w-4 shrink-0 text-indigo-600"
              aria-hidden="true"
            />
            <span>{text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

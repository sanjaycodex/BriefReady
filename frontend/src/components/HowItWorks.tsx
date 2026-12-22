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
    iconBg: "bg-gradient-to-br from-teal-500 to-emerald-600 text-white",
    borderHover: "hover:border-teal-300 dark:hover:border-teal-500/60",
  },
  {
    step: "2",
    title: "Review the evidence",
    description:
      "See every decision labelled Confirmed, Unclear, or Missing with exact quotes.",
    icon: FileSearch,
    iconBg: "bg-gradient-to-br from-sky-500 to-blue-600 text-white",
    borderHover: "hover:border-sky-300 dark:hover:border-sky-500/60",
  },
  {
    step: "3",
    title: "Copy your brief and questions",
    description:
      "Edit, copy, export Markdown, or save a private link for your client.",
    icon: ClipboardCheck,
    iconBg: "bg-gradient-to-br from-orange-500 to-amber-500 text-white",
    borderHover: "hover:border-orange-300 dark:hover:border-orange-500/60",
  },
];

const VALUE_POINTS = [
  {
    text: "Every point is quoted from the client's message",
    icon: Quote,
    iconClass: "text-teal-600 dark:text-teal-400",
  },
  {
    text: "Unclear is the default when in doubt",
    icon: ShieldCheck,
    iconClass: "text-sky-600 dark:text-sky-400",
  },
  {
    text: "You decide, the tool never guesses",
    icon: SlidersHorizontal,
    iconClass: "text-orange-600 dark:text-orange-400",
  },
];

export function HowItWorks() {
  return (
    <section
      aria-label="How BriefReady works"
      className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8"
    >
      <div className="mb-3.5 flex items-center justify-between gap-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-gradient-brand">
          How it works
        </h2>
      </div>

      <div className="grid gap-3.5 md:grid-cols-3">
        {STEPS.map(({ step, title, description, icon: Icon, iconBg, borderHover }) => (
          <div
            key={step}
            className={`card-lift flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-[var(--shadow-card)] dark:border-slate-700/80 dark:bg-[#101924] ${borderHover}`}
          >
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-sm ${iconBg}`}
            >
              <Icon className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                Step {step}
              </p>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                {title}
              </h3>
              <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">
                {description}
              </p>
            </div>
          </div>
        ))}
      </div>

      <ul className="mt-4 grid gap-3 sm:grid-cols-3">
        {VALUE_POINTS.map(({ text, icon: Icon, iconClass }) => (
          <li
            key={text}
            className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white/80 px-3.5 py-2.5 text-xs font-medium text-slate-700 transition-colors dark:border-slate-700/70 dark:bg-[#101924]/75 dark:text-slate-200"
          >
            <Icon className={`h-4 w-4 shrink-0 ${iconClass}`} aria-hidden="true" />
            <span>{text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

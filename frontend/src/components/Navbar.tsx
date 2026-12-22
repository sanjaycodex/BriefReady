import Link from "next/link";
import { LogoMark } from "@/components/LogoMark";
import { ProjectSummaryButton } from "@/components/ProjectSummaryButton";
import { ThemeToggle } from "@/components/ThemeToggle";

// Replace with your published GitHub repository URL before submitting
const GITHUB_REPO_URL = "https://github.com/your-org/briefready";

function GitHubIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
      />
    </svg>
  );
}

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/80 backdrop-blur-lg transition-colors duration-300 dark:border-slate-800/80 dark:bg-[#090f16]/80">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-2.5 rounded-lg text-slate-900 transition-opacity hover:opacity-90 dark:text-white"
          >
            <span className="rounded-xl p-0.5 transition-transform duration-200 group-hover:scale-105">
              <LogoMark className="h-8 w-8 shrink-0" />
            </span>
            <span className="text-lg font-bold tracking-tight">
              Brief<span className="text-gradient-brand">Ready</span>
            </span>
          </Link>
          <span
            aria-hidden="true"
            className="hidden h-4 w-px bg-slate-200 dark:bg-slate-700 md:inline-block"
          />
          <p className="hidden truncate text-xs font-medium text-slate-500 dark:text-slate-400 md:block">
            Evidence-backed scope review
          </p>
        </div>

        <div className="flex items-center gap-2">
          <ProjectSummaryButton />
          <ThemeToggle />
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-300 hover:bg-teal-50/70 hover:text-teal-700 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200 dark:hover:border-teal-500/60 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <GitHubIcon className="h-4 w-4" />
            <span>GitHub</span>
          </a>
        </div>
      </div>
    </header>
  );
}

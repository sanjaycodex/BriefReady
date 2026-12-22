export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200/80 bg-white/85 backdrop-blur-sm transition-colors duration-300 dark:border-slate-800/80 dark:bg-[#090f16]/85">
      <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-2 px-4 py-4 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
        <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
          Built by{" "}
          <span className="font-semibold text-gradient-brand">Team SoloX</span>{" "}
          for CodeWarriors India 2026
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          BriefReady identifies gaps. It does not guess. You make every decision.
        </p>
      </div>
    </footer>
  );
}

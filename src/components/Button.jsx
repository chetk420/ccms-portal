import { cn } from "../utils/helpers";

const variants = {
  primary:
    "border border-sky-300/20 bg-gradient-to-r from-sky-500 via-cyan-400 to-emerald-400 text-slate-950 shadow-[0_14px_30px_rgba(34,211,238,0.26)] hover:brightness-105 dark:text-slate-950",
  secondary:
    "border border-slate-300/40 bg-slate-950 text-white shadow-[0_10px_22px_rgba(15,23,42,0.18)] hover:bg-slate-800 dark:border-white/10 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100",
  ghost:
    "border border-slate-200/60 bg-white/70 text-slate-700 hover:bg-white dark:border-white/10 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800",
  danger: "border border-rose-300/20 bg-rose-500 text-white shadow-[0_12px_24px_rgba(244,63,94,0.24)] hover:bg-rose-400",
};

export default function Button({ className, variant = "primary", children, ...props }) {
  return (
    <button
      className={cn(
        "interactive-surface inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold tracking-[0.01em] transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60",
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

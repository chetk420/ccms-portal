import { cn } from "../utils/helpers";

const statusStyles = {
  Pending: "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300",
  Assigned: "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300",
  "In Progress": "bg-sky-100 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300",
  Resolved: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300",
};

const priorityStyles = {
  Low: "bg-slate-100 text-slate-700 dark:bg-slate-500/10 dark:text-slate-300",
  Medium: "bg-orange-100 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300",
  High: "bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300",
};

const slaStyles = {
  Resolved: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300",
  "Due Today": "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300",
  Overdue: "bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300",
  "1 day left": "bg-sky-100 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300",
  "2 days left": "bg-sky-100 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300",
  "3 days left": "bg-sky-100 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300",
  "4 days left": "bg-sky-100 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300",
  "5 days left": "bg-sky-100 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300",
  "6 days left": "bg-sky-100 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300",
  "No SLA": "bg-slate-100 text-slate-700 dark:bg-slate-500/10 dark:text-slate-300",
};

export default function StatusBadge({ value, type = "status" }) {
  const palette = type === "priority" ? priorityStyles : type === "sla" ? slaStyles : statusStyles;
  return (
    <span className={cn("inline-flex rounded-full px-3 py-1 text-xs font-semibold", palette[value] ?? slaStyles["No SLA"])}>
      {value}
    </span>
  );
}

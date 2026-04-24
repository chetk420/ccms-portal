import { cn } from "../utils/helpers";

export function FormInput({ label, className, ...props }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-slate-600 dark:text-slate-300">{label}</span>
      <input
        className={cn(
          "w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-sky-400 dark:border-slate-700 dark:bg-slate-900",
          className,
        )}
        {...props}
      />
    </label>
  );
}

export function FormSelect({ label, options, className, ...props }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-slate-600 dark:text-slate-300">{label}</span>
      <select
        className={cn(
          "w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-sky-400 dark:border-slate-700 dark:bg-slate-900",
          className,
        )}
        {...props}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

export function FormTextarea({ label, className, ...props }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-slate-600 dark:text-slate-300">{label}</span>
      <textarea
        className={cn(
          "min-h-32 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-sky-400 dark:border-slate-700 dark:bg-slate-900",
          className,
        )}
        {...props}
      />
    </label>
  );
}

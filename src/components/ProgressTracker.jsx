import { getStatusStep } from "../utils/helpers";

const steps = ["Submitted", "Assigned", "In Progress", "Resolved"];

export default function ProgressTracker({ status }) {
  const currentStep = getStatusStep(status);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs font-medium uppercase tracking-[0.24em] text-slate-400">
        {steps.map((step, index) => (
          <span key={step}>{step}</span>
        ))}
      </div>
      <div className="relative h-3 rounded-full bg-slate-200 dark:bg-slate-800">
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-sky-500 to-emerald-400 transition-all"
          style={{ width: `${(currentStep / steps.length) * 100}%` }}
        />
      </div>
      <div className="grid grid-cols-4 gap-2">
        {steps.map((step, index) => (
          <div
            key={step}
            className={`rounded-2xl px-3 py-2 text-center text-xs font-semibold ${
              index + 1 <= currentStep
                ? "bg-sky-500/10 text-sky-600 dark:text-sky-300"
                : "bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500"
            }`}
          >
            {step}
          </div>
        ))}
      </div>
    </div>
  );
}

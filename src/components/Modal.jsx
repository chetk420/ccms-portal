import { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "../utils/helpers";

export default function Modal({ open, onClose, title, children, className }) {
  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex min-h-full items-start justify-center py-4 sm:items-center">
        <div className={cn("glass-panel max-h-[calc(100vh-2rem)] w-full max-w-2xl overflow-y-auto rounded-[2rem]", className)}>
          <div className="sticky top-0 z-10 mb-5 flex items-start justify-between gap-4 rounded-t-[2rem] bg-white/95 p-6 backdrop-blur dark:bg-slate-950/95">
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">{title}</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Manage complaint workflows with mock local state.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-slate-100 p-2 text-slate-500 transition hover:text-slate-900 dark:bg-slate-800 dark:text-slate-300"
          >
            <X size={18} />
          </button>
          </div>
          <div className="px-6 pb-6">{children}</div>
        </div>
      </div>
    </div>
  );
}

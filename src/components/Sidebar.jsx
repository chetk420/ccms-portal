import { BarChart3, FileText, LayoutDashboard, Settings, ShieldAlert, TimerReset } from "lucide-react";
import { NavLink } from "react-router-dom";
import { cn } from "../utils/helpers";
import { isComplaintOverdue } from "../utils/helpers";

const links = [
  { label: "Dashboard", icon: LayoutDashboard, to: "/" },
  { label: "Complaints", icon: FileText, to: "/complaints" },
  { label: "Reports", icon: BarChart3, to: "/reports" },
  { label: "Settings", icon: Settings, to: "/settings" },
];

export default function Sidebar({ mobileOpen, currentUser, complaints }) {
  const urgentCases = complaints.filter((item) => item.priority === "High" && item.status !== "Resolved").length;
  const overdueCases = complaints.filter((item) => isComplaintOverdue(item)).length;

  return (
    <aside
      className={cn(
        "glass-panel aurora-panel fixed inset-y-4 left-4 z-40 w-72 rounded-[2rem] p-5 transition-transform duration-300 lg:sticky lg:top-5 lg:inset-auto lg:block lg:max-h-[calc(100vh-2.5rem)] lg:w-full lg:translate-x-0",
        mobileOpen ? "translate-x-0" : "-translate-x-[120%]",
      )}
    >
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-emerald-400 text-white shadow-glow">
          <ShieldAlert size={22} />
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-slate-400">CCMS</p>
          <h1 className="text-lg font-extrabold text-slate-900 dark:text-white">Control Center</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{currentUser.role} workflow</p>
        </div>
      </div>

      <div className="mb-6 grid gap-3">
        <div className="interactive-surface rounded-[1.5rem] border border-slate-200/70 bg-slate-100/60 p-4 dark:border-white/10 dark:bg-slate-800/60">
          <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Urgent Queue</p>
          <div className="mt-2 flex items-center justify-between">
            <p className="text-3xl font-extrabold">{urgentCases}</p>
            <div className="rounded-2xl bg-rose-500/10 p-2 text-rose-500">
              <ShieldAlert size={18} />
            </div>
          </div>
        </div>
        <div className="interactive-surface rounded-[1.5rem] border border-slate-200/70 bg-slate-100/60 p-4 dark:border-white/10 dark:bg-slate-800/60">
          <p className="text-xs uppercase tracking-[0.24em] text-slate-400">SLA Breaches</p>
          <div className="mt-2 flex items-center justify-between">
            <p className="text-3xl font-extrabold">{overdueCases}</p>
            <div className="rounded-2xl bg-amber-500/10 p-2 text-amber-500">
              <TimerReset size={18} />
            </div>
          </div>
        </div>
      </div>

      <nav className="space-y-2">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.label}
              to={link.to}
              className={({ isActive }) =>
                cn(
                  "interactive-surface flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition duration-200",
                  isActive
                    ? "translate-x-1 border border-sky-300/20 bg-slate-950 text-white shadow-[0_16px_30px_rgba(8,15,35,0.3)] dark:bg-white dark:text-slate-900"
                    : "border border-transparent text-slate-600 hover:translate-x-1 hover:bg-slate-100/80 dark:text-slate-300 dark:hover:bg-slate-800/70",
                )
              }
            >
              <Icon size={18} />
              {link.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-8 rounded-[1.75rem] bg-gradient-to-br from-sky-500 via-cyan-400 to-emerald-400 p-5 text-slate-950 shadow-[0_18px_40px_rgba(34,211,238,0.25)]">
        <p className="text-xs uppercase tracking-[0.24em] text-white/80">Experience Layer</p>
        <h3 className="mt-2 text-2xl font-bold">Animated, role-aware workspace</h3>
        <p className="mt-2 text-sm text-slate-950/75">Timeline views, alerts, persistence, attachments, and aesthetic motion cues are now built in.</p>
      </div>
    </aside>
  );
}

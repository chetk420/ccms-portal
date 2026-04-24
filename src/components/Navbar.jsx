import { Bell, Menu, Moon, Search, Sparkles, Sun, TriangleAlert } from "lucide-react";
import { useMemo, useState } from "react";
import { formatDateTime, isComplaintOverdue, getSlaStatus } from "../utils/helpers";

export default function Navbar({ currentUser, complaints, darkMode, setDarkMode, setMobileOpen, search, setSearch }) {
  const [open, setOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const notifications = useMemo(() => {
    const activityItems = [];
    
    // Add urgent/overdue complaints as alerts
    const urgentComplaints = complaints.filter((complaint) => isComplaintOverdue(complaint) || complaint.escalated);
    urgentComplaints.forEach((complaint) => {
      activityItems.push({
        id: `alert-${complaint.id}`,
        title: complaint.title,
        message: getSlaStatus(complaint),
        actor: "SLA Alert",
        timestamp: complaint.dueDate || complaint.date,
        urgent: true,
        type: "sla",
      });
    });
    
    // Add complaint history entries
    complaints.forEach((complaint) => {
      (complaint.history ?? []).forEach((entry) => {
        activityItems.push({
          id: entry.id,
          title: complaint.title,
          message: entry.message,
          actor: entry.actor,
          timestamp: entry.timestamp,
          urgent: isComplaintOverdue(complaint) || complaint.escalated,
          type: "history",
        });
      });
    });

    return activityItems.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 8);
  }, [complaints]);
  const urgentCount = complaints.filter((complaint) => isComplaintOverdue(complaint) || complaint.escalated).length;

  return (
    <header className="glass-panel aurora-panel relative z-10 flex items-center justify-between gap-4 rounded-[2rem] px-4 py-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="interactive-surface rounded-2xl border border-slate-200/70 bg-slate-100/80 p-3 text-slate-600 dark:border-white/10 dark:bg-slate-800 dark:text-slate-200 lg:hidden"
        >
          <Menu size={18} />
        </button>
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Complaint Command</p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Welcome back, <span className="text-gradient">{currentUser.name.split(" ")[0]}</span>
          </h2>
          <p className="mt-1 hidden text-sm text-slate-500 dark:text-slate-400 md:block">
            Live workspace with SLA tracking, history, and operational alerts.
          </p>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-end gap-3">
        <div className="interactive-surface hidden min-w-[280px] items-center gap-3 rounded-2xl border border-slate-200/60 bg-slate-100/65 px-4 py-3 dark:border-white/10 dark:bg-slate-800/60 md:flex">
          <Search size={16} className="text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search complaints, IDs, category..."
            className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
          />
        </div>

        <div className="ui-chip hidden xl:flex">
          <Sparkles size={14} className="text-sky-500" />
          {urgentCount} priority signals
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setNotificationsOpen((prev) => !prev)}
            className="interactive-surface pulse-ring rounded-2xl border border-slate-200/70 bg-slate-100/80 p-3 text-slate-600 dark:border-white/10 dark:bg-slate-800 dark:text-slate-200"
          >
            <Bell size={18} />
            {urgentCount ? (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {urgentCount}
              </span>
            ) : null}
          </button>

          {notificationsOpen && (
            <>
              {/* Backdrop to close dropdown when clicking outside */}
              <div 
                className="fixed inset-0 z-40"
                onClick={() => setNotificationsOpen(false)}
              />
              
              {/* Alerts Dropdown */}
              <div className="glass-panel absolute right-0 top-14 z-50 w-96 max-h-[600px] overflow-y-auto rounded-[1.75rem] p-4 shadow-2xl dark:shadow-black/50">
                <div className="sticky top-0 z-10 mb-4 flex items-center justify-between bg-inherit pb-3 border-b border-slate-200/20 dark:border-slate-700/30">
                  <div>
                    <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Alerts Center</p>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">Recent signals</h3>
                  </div>
                  <span className="flex-shrink-0 rounded-full bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-600 dark:text-sky-300">
                    {notifications.length > 0 ? notifications.length : "0"}
                  </span>
                </div>
                
                <div className="space-y-3 pr-2">
                  {notifications.length > 0 ? (
                    notifications.map((item) => (
                      <div 
                        key={item.id} 
                        className={`rounded-[1.25rem] border p-3 transition-colors ${
                          item.urgent 
                            ? "border-rose-500/30 bg-rose-500/5 dark:border-rose-500/20 dark:bg-rose-950/10" 
                            : "border-slate-200/80 bg-white/40 dark:border-white/10 dark:bg-slate-950/20"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-slate-900 dark:text-white truncate">{item.title}</p>
                            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 break-words">
                              <span className={`font-medium ${item.urgent ? "text-rose-600 dark:text-rose-400" : "text-sky-600 dark:text-sky-400"}`}>
                                {item.actor}:
                              </span>
                              {" "}{item.message}
                            </p>
                          </div>
                          {item.urgent && (
                            <div className="flex-shrink-0 mt-1">
                              <TriangleAlert size={16} className="text-rose-500" />
                            </div>
                          )}
                        </div>
                        <p className="mt-2 text-xs uppercase tracking-[0.2em] text-slate-400">
                          {formatDateTime(item.timestamp)}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-[1.25rem] border border-slate-200/50 bg-slate-50 p-6 text-center dark:border-slate-800 dark:bg-slate-950/30">
                      <Bell size={24} className="mx-auto mb-3 text-slate-300 dark:text-slate-600" />
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        No alerts
                      </p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        All systems nominal
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setDarkMode((prev) => !prev)}
          className="interactive-surface rounded-2xl border border-slate-200/70 bg-slate-100/80 p-3 text-slate-600 dark:border-white/10 dark:bg-slate-800 dark:text-slate-200"
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="interactive-surface flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-slate-100/80 px-3 py-2 dark:border-white/10 dark:bg-slate-800/80"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-emerald-400 font-bold text-white">
              {currentUser.name.charAt(0)}
            </div>
            <div className="hidden text-left sm:block">
              <p className="text-sm font-semibold">{currentUser.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{currentUser.role}</p>
            </div>
          </button>

          {open ? (
            <div className="glass-panel absolute right-0 top-14 w-64 rounded-[1.75rem] p-3">
              <p className="px-3 py-2 text-sm font-semibold">{currentUser.email}</p>
              <div className="mt-2 rounded-2xl bg-slate-100/80 px-3 py-2 text-sm text-slate-500 dark:bg-slate-800/80 dark:text-slate-400">
                Role: {currentUser.role}
              </div>
              <div className="mt-3 rounded-2xl bg-gradient-to-r from-sky-500/10 to-emerald-500/10 px-3 py-3 text-sm text-slate-600 dark:text-slate-300">
                Workspace mode: persistent demo with activity intelligence and SLA cues.
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}

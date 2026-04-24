import Card from "../components/Card";
import { isComplaintOverdue } from "../utils/helpers";

export default function SettingsPage({ currentUser, darkMode, complaints }) {
  const analyzerUrl = import.meta.env.VITE_COMPLAINT_ANALYZER_URL;

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <Card className="rounded-[2rem]">
        <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Profile Settings</p>
        <h3 className="mt-2 text-lg font-bold">Account details</h3>
        <div className="mt-6 space-y-4 text-sm">
          <div className="rounded-[1.5rem] bg-slate-100 p-4 dark:bg-slate-800">
            <p className="text-slate-400">Name</p>
            <p className="mt-1 font-semibold">{currentUser.name}</p>
          </div>
          <div className="rounded-[1.5rem] bg-slate-100 p-4 dark:bg-slate-800">
            <p className="text-slate-400">Email</p>
            <p className="mt-1 font-semibold">{currentUser.email}</p>
          </div>
          <div className="rounded-[1.5rem] bg-slate-100 p-4 dark:bg-slate-800">
            <p className="text-slate-400">Role</p>
            <p className="mt-1 font-semibold">{currentUser.role}</p>
          </div>
        </div>
      </Card>

      <Card className="rounded-[2rem]">
        <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Workspace Preferences</p>
        <h3 className="mt-2 text-lg font-bold">UI configuration</h3>
        <div className="mt-6 space-y-4 text-sm">
          <div className="rounded-[1.5rem] bg-slate-100 p-4 dark:bg-slate-800">
            <p className="text-slate-400">Theme</p>
            <p className="mt-1 font-semibold">{darkMode ? "Dark Mode" : "Light Mode"}</p>
          </div>
          <div className="rounded-[1.5rem] bg-slate-100 p-4 dark:bg-slate-800">
            <p className="text-slate-400">Notifications</p>
            <p className="mt-1 font-semibold">In-app toast updates enabled</p>
          </div>
          <div className="rounded-[1.5rem] bg-slate-100 p-4 dark:bg-slate-800">
            <p className="text-slate-400">Data source</p>
            <p className="mt-1 font-semibold">Local persistent workspace with browser storage</p>
          </div>
          <div className="rounded-[1.5rem] bg-slate-100 p-4 dark:bg-slate-800">
            <p className="text-slate-400">Complaint analyzer</p>
            <p className="mt-1 font-semibold">{analyzerUrl ? "External API with local fallback" : "Local rule engine"}</p>
          </div>
          <div className="rounded-[1.5rem] bg-slate-100 p-4 dark:bg-slate-800">
            <p className="text-slate-400">Audit tracking</p>
            <p className="mt-1 font-semibold">History enabled for all complaint updates and comments</p>
          </div>
          <div className="rounded-[1.5rem] bg-slate-100 p-4 dark:bg-slate-800">
            <p className="text-slate-400">SLA health</p>
            <p className="mt-1 font-semibold">{complaints.filter((item) => isComplaintOverdue(item)).length} overdue complaints</p>
          </div>
        </div>
      </Card>
    </div>
  );
}

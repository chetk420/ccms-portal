import { useEffect, useMemo, useState } from "react";
import { Activity, AlertTriangle, CheckCircle2, Clock3, FilePlus2, Filter, Paperclip, ShieldAlert, Sparkles, TimerReset, UploadCloud } from "lucide-react";
import Button from "../components/Button";
import Card from "../components/Card";
import DataTable from "../components/DataTable";
import { FormInput, FormSelect, FormTextarea } from "../components/FormInput";
import Modal from "../components/Modal";
import ProgressTracker from "../components/ProgressTracker";
import { BarChartCard, PieChartCard } from "../components/ChartCard";
import LoadingSkeleton from "../components/LoadingSkeleton";
import KanbanBoard from "../components/KanbanBoard";
import StatusBadge from "../components/StatusBadge";
import { buildChartData, complaintSearch, formatDate, formatDateTime, getSlaStatus, isComplaintOverdue } from "../utils/helpers";
import { categories, priorities, statuses } from "../data/mockData";
import { getComplaintAnalysis } from "../services/complaintAnalysis";

const summaryIcons = {
  total: Activity,
  pending: Clock3,
  resolved: CheckCircle2,
  high: AlertTriangle,
  overdue: TimerReset,
};

function SummaryCard({ label, value, icon, accent }) {
  const Icon = summaryIcons[icon];
  return (
    <Card className="rounded-[2rem] p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
          <h3 className="mt-3 text-3xl font-extrabold">{value}</h3>
        </div>
        <div className={`rounded-2xl p-3 ${accent}`}>
          <Icon size={20} />
        </div>
      </div>
    </Card>
  );
}

function ComplaintForm({ form, setForm, onSubmit }) {
  const [analysis, setAnalysis] = useState(() => form.analysis ?? null);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const showGuidance = form.description.trim().length >= 20 || form.title.trim().length >= 8;
  const analysisInput = useMemo(
    () => ({
      title: form.title,
      description: form.description,
      category: form.category,
      priority: form.priority,
      costRange: form.costRange,
      attachments: form.attachments,
    }),
    [form.attachments, form.category, form.costRange, form.description, form.priority, form.title],
  );

  useEffect(() => {
    if (!showGuidance) {
      setAnalysis(null);
      setForm((prev) => (prev.analysis ? { ...prev, analysis: null } : prev));
      return;
    }

    const controller = new AbortController();
    let active = true;
    setAnalysisLoading(true);

    const timeoutId = window.setTimeout(async () => {
      try {
        const nextAnalysis = await getComplaintAnalysis(analysisInput, { signal: controller.signal });
        if (!active) return;

        setAnalysis(nextAnalysis);
        setForm((prev) => (prev.analysis === nextAnalysis ? prev : { ...prev, analysis: nextAnalysis }));
      } catch (error) {
        if (error?.name !== "AbortError" && active) {
          setAnalysis(null);
        }
      } finally {
        if (active) {
          setAnalysisLoading(false);
        }
      }
    }, 250);

    return () => {
      active = false;
      controller.abort();
      window.clearTimeout(timeoutId);
    };
  }, [analysisInput, setForm, showGuidance]);

  useEffect(() => {
    if (!analysis?.detectedCategory || form.categoryManuallyEdited) return;
    if (form.category === analysis.detectedCategory) return;

    setForm((prev) => ({ ...prev, category: analysis.detectedCategory }));
  }, [analysis?.detectedCategory, form.category, form.categoryManuallyEdited, setForm]);

  return (
    <form className="grid gap-4 md:grid-cols-2" onSubmit={onSubmit}>
      <div className="md:col-span-2">
        <FormInput
          label="Complaint Title"
          value={form.title}
          onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
          placeholder="Short title for the issue"
        />
      </div>
      <div className="md:col-span-2">
        <FormTextarea
          label="Description"
          value={form.description}
          onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
          placeholder="Explain what happened and expected resolution"
        />
      </div>
      {showGuidance ? (
        <div className="md:col-span-2 rounded-[1.75rem] border border-sky-200 bg-sky-50/80 p-5 dark:border-sky-500/20 dark:bg-sky-500/5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-sky-600 dark:text-sky-300">Complaint Guidance</p>
              <h4 className="mt-2 text-lg font-bold">Detected issue and likely consumer protections</h4>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-sky-700 shadow-sm dark:bg-slate-900 dark:text-sky-300">
              <ShieldAlert size={14} />
              {analysisLoading ? "Analyzing..." : analysis?.confidenceLabel ?? "Analyzing..."}
            </span>
          </div>

          <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
            {analysis?.summary ?? "Reviewing the complaint details to identify likely consumer rights and next steps."}
          </p>

          {analysis ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-[1.5rem] bg-white/80 p-4 dark:bg-slate-950/40">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Auto Category</p>
                <p className="mt-2 font-semibold">{analysis.detectedCategory}</p>
              </div>
              <div className="rounded-[1.5rem] bg-white/80 p-4 dark:bg-slate-950/40">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Severity</p>
                <p className="mt-2 font-semibold">
                  {analysis.severityLabel} ({analysis.severityScore}/100)
                </p>
              </div>
              <div className="rounded-[1.5rem] bg-white/80 p-4 dark:bg-slate-950/40">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Recommended Route</p>
                <p className="mt-2 font-semibold">{analysis.recommendedForum}</p>
              </div>
            </div>
          ) : null}

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div className="rounded-[1.5rem] bg-white/80 p-4 dark:bg-slate-950/40">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Likely Laws or Rights Involved</p>
              <div className="mt-3 space-y-2">
                {(analysis?.laws ?? []).map((item) => (
                  <p key={item} className="text-sm text-slate-700 dark:text-slate-200">
                    {item}
                  </p>
                ))}
              </div>
            </div>
            <div className="rounded-[1.5rem] bg-white/80 p-4 dark:bg-slate-950/40">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">What You Should Do</p>
              <div className="mt-3 space-y-2">
                {(analysis?.immediateActions ?? []).slice(0, 3).map((item) => (
                  <p key={item} className="text-sm text-slate-700 dark:text-slate-200">
                    {item}
                  </p>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-[1.5rem] bg-white/80 p-4 dark:bg-slate-950/40">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Evidence To Upload</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {(analysis?.evidence ?? []).slice(0, 4).map((item) => (
                <span
                  key={item}
                  className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                >
                  {item}
                </span>
              ))}
            </div>
            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">{analysis?.disclaimer}</p>
          </div>
        </div>
      ) : null}
      <FormSelect
        label="Category"
        options={categories}
        value={form.category}
        onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value, categoryManuallyEdited: true }))}
      />
      <FormSelect label="Priority" options={priorities} value={form.priority} onChange={(e) => setForm((prev) => ({ ...prev, priority: e.target.value }))} />
      <div className="md:col-span-2">
        <FormInput
          label="Product Cost Range"
          value={form.costRange}
          onChange={(e) => setForm((prev) => ({ ...prev, costRange: e.target.value }))}
          placeholder="₹5,000 - ₹10,000"
        />
      </div>
      <div className="md:col-span-2">
        <div className="block space-y-2">
          <span className="text-sm font-medium text-slate-600 dark:text-slate-300">Attachments</span>
          <label className="flex cursor-pointer items-center justify-between rounded-[1.5rem] border border-dashed border-sky-300 bg-sky-50/70 px-4 py-4 text-sm text-slate-600 transition hover:border-sky-400 hover:bg-sky-50 dark:border-sky-500/30 dark:bg-sky-500/5 dark:text-slate-300">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-white p-2 text-sky-500 dark:bg-slate-900">
                <UploadCloud size={18} />
              </div>
              <div>
                <p className="font-semibold">Add invoices, screenshots, warranty proofs</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Files are stored as metadata in this demo workspace.</p>
              </div>
            </div>
            <input
              type="file"
              multiple
              className="hidden"
              onChange={(event) => {
                const files = Array.from(event.target.files ?? []).map((file, index) => ({
                  id: `${file.name}-${file.size}-${index}`,
                  name: file.name,
                  sizeLabel: file.size > 1024 * 1024 ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(file.size / 1024))} KB`,
                  type: file.type?.split("/")[1]?.toUpperCase() || "FILE",
                }));
                setForm((prev) => ({ ...prev, attachments: files }));
              }}
            />
            <Paperclip size={16} className="text-slate-400" />
          </label>
        </div>
        {form.attachments?.length ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {form.attachments.map((attachment) => (
              <span
                key={attachment.id}
                className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              >
                <Paperclip size={12} />
                {attachment.name}
              </span>
            ))}
          </div>
        ) : null}
      </div>
      <div className="md:col-span-2 flex justify-end">
        <Button type="submit" disabled={analysisLoading}>
          {analysisLoading ? "Preparing Guidance..." : "Submit Complaint"}
        </Button>
      </div>
    </form>
  );
}

function ActivityFeed({ complaints, title = "Recent Activity", subtitle = "Latest complaint actions across the workspace" }) {
  const items = useMemo(
    () =>
      complaints
        .flatMap((complaint) =>
          (complaint.history ?? []).map((entry) => ({
            ...entry,
            complaintId: complaint.id,
            complaintTitle: complaint.title,
            status: complaint.status,
          })),
        )
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .slice(0, 6),
    [complaints],
  );

  return (
    <Card className="rounded-[2rem]">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{subtitle}</p>
          <h3 className="text-lg font-bold">{title}</h3>
        </div>
        <div className="rounded-2xl bg-sky-500/10 p-3 text-sky-500">
          <Sparkles size={18} />
        </div>
      </div>
      <div className="space-y-3">
        {items.length ? (
          items.map((item) => (
            <div key={item.id} className="rounded-[1.5rem] border border-slate-200/80 p-4 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{item.complaintId}</p>
                  <h4 className="mt-1 font-semibold">{item.complaintTitle}</h4>
                </div>
                <StatusBadge value={item.status} />
              </div>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{item.actor}: {item.message}</p>
              <p className="mt-2 text-xs uppercase tracking-[0.2em] text-slate-400">{formatDateTime(item.timestamp)}</p>
            </div>
          ))
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400">No activity recorded yet.</p>
        )}
      </div>
    </Card>
  );
}

function SlaSpotlight({ complaints }) {
  const overdue = complaints.filter((item) => isComplaintOverdue(item));
  const dueToday = complaints.filter((item) => getSlaStatus(item) === "Due Today");
  const highPriority = complaints.filter((item) => item.priority === "High" && item.status !== "Resolved");

  return (
    <Card className="rounded-[2rem] bg-gradient-to-br from-slate-950 via-slate-900 to-sky-900 p-6 text-white">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.3em] text-sky-200">SLA Command Panel</p>
          <h3 className="mt-3 text-3xl font-extrabold">Operational risk is now visible at a glance.</h3>
          <p className="mt-3 text-sm text-slate-300">
            Track overdue complaints, cases due today, and unresolved high-priority work from one place.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-[1.5rem] bg-white/10 p-4 backdrop-blur">
            <p className="text-xs uppercase tracking-[0.24em] text-white/70">Overdue</p>
            <p className="mt-2 text-3xl font-bold">{overdue.length}</p>
          </div>
          <div className="rounded-[1.5rem] bg-white/10 p-4 backdrop-blur">
            <p className="text-xs uppercase tracking-[0.24em] text-white/70">Due Today</p>
            <p className="mt-2 text-3xl font-bold">{dueToday.length}</p>
          </div>
          <div className="rounded-[1.5rem] bg-white/10 p-4 backdrop-blur">
            <p className="text-xs uppercase tracking-[0.24em] text-white/70">High Priority Open</p>
            <p className="mt-2 text-3xl font-bold">{highPriority.length}</p>
          </div>
        </div>
      </div>
    </Card>
  );
}

function ConsumerView({ complaints, currentUser, onAddComplaint, onViewComplaint }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Product",
    priority: "Medium",
    costRange: "",
    attachments: [],
    analysis: null,
    categoryManuallyEdited: false,
  });

  const myComplaints = complaints.filter((complaint) => complaint.consumer === currentUser.name);
  const latestComplaint = myComplaints[0];

  return (
    <div className="space-y-6">
      <Card className="aurora-panel rounded-[2rem] bg-gradient-to-br from-slate-900 to-slate-800 p-6 text-white dark:from-sky-500/20 dark:to-slate-900">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.3em] text-sky-200">Consumer Workspace</p>
            <h3 className="mt-3 text-3xl font-extrabold">Track submissions, monitor resolutions, and raise complaints fast.</h3>
          </div>
          <Button variant="primary" className="self-start" onClick={() => setOpen(true)}>
            <FilePlus2 size={18} />
            Submit Complaint
          </Button>
        </div>
      </Card>

      <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="rounded-[2rem]">
          <div className="mb-4">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Recent Cases</p>
            <h3 className="text-lg font-bold">Complaint List</h3>
          </div>
          <DataTable
            columns={[
              { key: "id", label: "Complaint ID" },
              { key: "title", label: "Title" },
              { key: "status", label: "Status" },
              { key: "date", label: "Date" },
            ]}
            data={myComplaints}
            onView={onViewComplaint}
          />
        </Card>

        <Card className="rounded-[2rem]">
          <div className="mb-4">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Live Tracking</p>
            <h3 className="text-lg font-bold">Status Progress</h3>
          </div>
          {latestComplaint ? (
            <div className="space-y-5">
              <div className="rounded-[1.75rem] bg-slate-100 p-5 dark:bg-slate-800">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{latestComplaint.id}</p>
                    <h4 className="mt-2 text-lg font-bold">{latestComplaint.title}</h4>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <StatusBadge value={latestComplaint.status} />
                    <StatusBadge value={getSlaStatus(latestComplaint)} type="sla" />
                  </div>
                </div>
                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/60 dark:bg-slate-700">
                  <div className="shimmer-line h-full w-full rounded-full bg-gradient-to-r from-sky-500 via-cyan-400 to-emerald-400" />
                </div>
              </div>
              <ProgressTracker status={latestComplaint.status} />
            </div>
          ) : (
            <p className="text-sm text-slate-500">No complaints submitted yet.</p>
          )}
        </Card>
      </div>

      <ActivityFeed complaints={myComplaints} title="Your Latest Updates" subtitle="Recent changes on your complaint history" />

      <Modal open={open} onClose={() => setOpen(false)} title="Submit a New Complaint">
        <ComplaintForm
          form={form}
          setForm={setForm}
          onSubmit={async (event) => {
            event.preventDefault();
            const created = await onAddComplaint(form);
            if (!created) return;
            setOpen(false);
            setForm({
              title: "",
              description: "",
              category: "Product",
              priority: "Medium",
              costRange: "",
              attachments: [],
              analysis: null,
              categoryManuallyEdited: false,
            });
          }}
        />
      </Modal>
    </div>
  );
}

function AdminView({ complaints, filteredComplaints, filters, setFilters, onUpdateComplaint, onViewComplaint, onDropComplaint }) {
  const stats = useMemo(
    () => ({
      total: complaints.length,
      pending: complaints.filter((item) => item.status === "Pending").length,
      resolved: complaints.filter((item) => item.status === "Resolved").length,
      overdue: complaints.filter((item) => isComplaintOverdue(item)).length,
    }),
    [complaints],
  );

  return (
    <div className="space-y-6">
      <SlaSpotlight complaints={complaints} />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <SummaryCard label="Total Complaints" value={stats.total} icon="total" accent="bg-sky-500/10 text-sky-500" />
        <SummaryCard label="Pending Complaints" value={stats.pending} icon="pending" accent="bg-amber-500/10 text-amber-500" />
        <SummaryCard label="Resolved Complaints" value={stats.resolved} icon="resolved" accent="bg-emerald-500/10 text-emerald-500" />
        <SummaryCard label="SLA Breaches" value={stats.overdue} icon="overdue" accent="bg-rose-500/10 text-rose-500" />
      </div>

      <Card className="rounded-[2rem]">
        <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Admin Controls</p>
            <h3 className="text-lg font-bold">Complaint management</h3>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <FormSelect label="Category Filter" options={["All", ...categories]} value={filters.category} onChange={(e) => setFilters((prev) => ({ ...prev, category: e.target.value }))} />
            <FormSelect label="Priority Filter" options={["All", ...priorities]} value={filters.priority} onChange={(e) => setFilters((prev) => ({ ...prev, priority: e.target.value }))} />
          </div>
        </div>

        <div className="mb-5 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
          <Filter size={16} />
          Drag complaint cards between lanes or update assignment and status from the table below. SLA status updates automatically from due dates.
        </div>

        <KanbanBoard complaints={filteredComplaints} onDropComplaint={onDropComplaint} />

        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800">
                <th className="pb-3 pr-4">ID</th>
                <th className="pb-3 pr-4">Title</th>
                <th className="pb-3 pr-4">Assign</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 pr-4">SLA</th>
                <th className="pb-3 pr-4">Priority</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredComplaints.map((complaint) => (
                <tr key={complaint.id} className="border-b border-slate-200/60 dark:border-slate-800/70">
                  <td className="py-4 pr-4 font-medium">{complaint.id}</td>
                  <td className="py-4 pr-4">{complaint.title}</td>
                  <td className="py-4 pr-4">
                    <input
                      value={complaint.assignedTo}
                      onChange={(e) => onUpdateComplaint(complaint.id, { assignedTo: e.target.value })}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 outline-none dark:border-slate-700 dark:bg-slate-900"
                    />
                  </td>
                  <td className="py-4 pr-4">
                    <select
                      value={complaint.status}
                      onChange={(e) => onUpdateComplaint(complaint.id, { status: e.target.value })}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 outline-none dark:border-slate-700 dark:bg-slate-900"
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-4 pr-4">
                    <StatusBadge value={getSlaStatus(complaint)} type="sla" />
                  </td>
                  <td className="py-4 pr-4">
                    <StatusBadge value={complaint.priority} type="priority" />
                  </td>
                  <td className="py-4 text-right">
                    <Button variant="ghost" onClick={() => onViewComplaint(complaint)}>
                      Open
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid gap-4 xl:grid-cols-2">
        <PieChartCard title="Complaints by category" data={buildChartData(complaints, "category")} />
        <BarChartCard title="Complaints by priority" data={buildChartData(complaints, "priority")} />
      </div>

      <ActivityFeed complaints={complaints} />
    </div>
  );
}

function AuthorityView({ complaints, onViewComplaint, onUpdateComplaint }) {
  const trendData = [
    { name: "Jan", value: 14 },
    { name: "Feb", value: 19 },
    { name: "Mar", value: 23 },
    { name: "Apr", value: 17 },
    { name: "May", value: 26 },
  ];

  return (
    <div className="space-y-6">
      <SlaSpotlight complaints={complaints} />

      <div className="grid gap-4 xl:grid-cols-[1fr_0.9fr]">
        <Card className="rounded-[2rem] bg-gradient-to-br from-emerald-500 to-sky-500 p-6 text-white">
          <p className="text-xs uppercase tracking-[0.28em] text-white/80">Authority Overview</p>
          <h3 className="mt-3 text-3xl font-extrabold">Audit trends, approve escalations, and monitor monthly complaint reports.</h3>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-[1.5rem] bg-white/10 p-4">
              <p className="text-2xl font-bold">{complaints.filter((item) => item.escalated).length}</p>
              <p className="text-sm text-white/80">Escalated Cases</p>
            </div>
            <div className="rounded-[1.5rem] bg-white/10 p-4">
              <p className="text-2xl font-bold">{complaints.filter((item) => item.status === "Resolved").length}</p>
              <p className="text-sm text-white/80">Monthly Resolutions</p>
            </div>
            <div className="rounded-[1.5rem] bg-white/10 p-4">
              <p className="text-2xl font-bold">{complaints.filter((item) => !isComplaintOverdue(item)).length}</p>
              <p className="text-sm text-white/80">Within SLA</p>
            </div>
          </div>
        </Card>

        <Card className="rounded-[2rem]">
          <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Approval Queue</p>
          <h3 className="mt-2 text-lg font-bold">Escalation system</h3>
          <div className="mt-4 space-y-3">
            {complaints
              .filter((item) => item.escalated)
              .map((complaint) => (
                <div key={complaint.id} className="rounded-[1.5rem] bg-slate-100 p-4 dark:bg-slate-800">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{complaint.id}</p>
                      <h4 className="mt-1 font-semibold">{complaint.title}</h4>
                      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                        {complaint.category} • {formatDate(complaint.date)}
                      </p>
                    </div>
                    <ShieldAlert className="text-rose-500" size={20} />
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Button variant="secondary" onClick={() => onUpdateComplaint(complaint.id, { escalated: false, status: "In Progress" })}>
                      Approve
                    </Button>
                    <Button variant="ghost" onClick={() => onViewComplaint(complaint)}>
                      Review
                    </Button>
                  </div>
                </div>
              ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <BarChartCard title="Complaint trends" data={trendData} />
        <PieChartCard title="Monthly reports by category" data={buildChartData(complaints, "category")} />
      </div>

      <ActivityFeed complaints={complaints} title="Authority Activity Feed" subtitle="Latest escalations, comments, and workflow changes" />

      <Card className="rounded-[2rem]">
        <div className="mb-4">
          <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Authority Review</p>
          <h3 className="text-lg font-bold">All complaints</h3>
        </div>
        <DataTable
          columns={[
            { key: "id", label: "Complaint ID" },
            { key: "title", label: "Title" },
            { key: "status", label: "Status" },
            { key: "sla", label: "SLA", render: (row) => <StatusBadge value={getSlaStatus(row)} type="sla" /> },
            { key: "priority", label: "Priority" },
            { key: "date", label: "Date" },
          ]}
          data={complaints}
          onView={onViewComplaint}
        />
      </Card>
    </div>
  );
}

export default function DashboardPage({
  currentUser,
  complaints,
  search,
  onAddComplaint,
  onViewComplaint,
  onUpdateComplaint,
}) {
  const [filters, setFilters] = useState({ category: "All", priority: "All" });
  const [loading] = useState(false);

  const visibleComplaints = useMemo(() => {
    const searched = complaints.filter((item) => complaintSearch(item, search));
    return searched.filter((item) => {
      const categoryMatch = filters.category === "All" || item.category === filters.category;
      const priorityMatch = filters.priority === "All" || item.priority === filters.priority;
      return categoryMatch && priorityMatch;
    });
  }, [complaints, filters, search]);

  if (loading) return <LoadingSkeleton />;

  if (currentUser.role === "Consumer") {
    return (
      <ConsumerView
        complaints={visibleComplaints}
        currentUser={currentUser}
        onAddComplaint={onAddComplaint}
        onViewComplaint={onViewComplaint}
      />
    );
  }

  if (currentUser.role === "Admin") {
    return (
      <AdminView
        complaints={complaints}
        filteredComplaints={visibleComplaints}
        filters={filters}
        setFilters={setFilters}
        onUpdateComplaint={onUpdateComplaint}
        onViewComplaint={onViewComplaint}
        onDropComplaint={(complaintId, status) => onUpdateComplaint(complaintId, { status })}
      />
    );
  }

  return <AuthorityView complaints={visibleComplaints} onViewComplaint={onViewComplaint} onUpdateComplaint={onUpdateComplaint} />;
}

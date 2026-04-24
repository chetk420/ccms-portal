import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import Card from "../components/Card";
import DataTable from "../components/DataTable";
import StatusBadge from "../components/StatusBadge";
import { categories, priorities, statuses } from "../data/mockData";
import { complaintSearch, formatDate, getSlaStatus, isComplaintOverdue } from "../utils/helpers";

export default function ComplaintsPage({ complaints, onViewComplaint }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const visibleComplaints = useMemo(
    () =>
      complaints.filter((complaint) => {
        const matchesQuery = complaintSearch(complaint, query);
        const matchesStatus = statusFilter === "All" || complaint.status === statusFilter;
        const matchesPriority = priorityFilter === "All" || complaint.priority === priorityFilter;
        const matchesCategory = categoryFilter === "All" || complaint.category === categoryFilter;
        return matchesQuery && matchesStatus && matchesPriority && matchesCategory;
      }),
    [categoryFilter, complaints, priorityFilter, query, statusFilter],
  );

  return (
    <div className="space-y-6">
      <Card className="aurora-panel rounded-[2rem] bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-sky-200">Complaint Directory</p>
            <h3 className="mt-2 text-3xl font-bold">Search, filter, and review the entire complaint operation.</h3>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-[1.5rem] bg-white/10 p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-white/70">Total</p>
              <p className="mt-2 text-3xl font-bold">{complaints.length}</p>
            </div>
            <div className="rounded-[1.5rem] bg-white/10 p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-white/70">Overdue</p>
              <p className="mt-2 text-3xl font-bold">{complaints.filter((item) => isComplaintOverdue(item)).length}</p>
            </div>
            <div className="rounded-[1.5rem] bg-white/10 p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-white/70">Resolved</p>
              <p className="mt-2 text-3xl font-bold">{complaints.filter((item) => item.status === "Resolved").length}</p>
            </div>
          </div>
        </div>
      </Card>

      <Card className="rounded-[2rem]">
        <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Explore</p>
            <h3 className="text-lg font-bold">Filter and inspect complaint records</h3>
          </div>
          <div className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-300">
            <SlidersHorizontal size={14} />
            {visibleComplaints.length} visible cases
          </div>
        </div>

        <div className="grid gap-3 xl:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <label className="flex items-center gap-3 rounded-[1.5rem] bg-slate-100/80 px-4 py-3 dark:bg-slate-800/80">
            <Search size={16} className="text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search title, ID, assignee, consumer..."
              className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
            />
          </label>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="rounded-[1.5rem] border border-slate-200 bg-white px-4 py-3 text-sm outline-none dark:border-slate-700 dark:bg-slate-900">
            {["All", ...statuses].map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <select value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)} className="rounded-[1.5rem] border border-slate-200 bg-white px-4 py-3 text-sm outline-none dark:border-slate-700 dark:bg-slate-900">
            {["All", ...priorities].map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} className="rounded-[1.5rem] border border-slate-200 bg-white px-4 py-3 text-sm outline-none dark:border-slate-700 dark:bg-slate-900">
            {["All", ...categories].map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {[statusFilter, priorityFilter, categoryFilter].filter((item) => item !== "All").map((item) => (
            <span key={item} className="rounded-full bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-600 dark:text-sky-300">
              {item}
            </span>
          ))}
        </div>

        <div className="mt-6">
          <DataTable
            columns={[
              { key: "id", label: "Complaint ID" },
              { key: "title", label: "Title" },
              { key: "category", label: "Category" },
              { key: "status", label: "Status" },
              { key: "sla", label: "SLA", render: (row) => <StatusBadge value={getSlaStatus(row)} type="sla" /> },
              { key: "priority", label: "Priority" },
              { key: "dueDate", label: "Due By", render: (row) => formatDate(row.dueDate) },
            ]}
            data={visibleComplaints}
            onView={onViewComplaint}
          />
        </div>
      </Card>
    </div>
  );
}

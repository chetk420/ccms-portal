import Card from "../components/Card";
import { BarChartCard, PieChartCard } from "../components/ChartCard";
import { buildChartData, isComplaintOverdue } from "../utils/helpers";

export default function ReportsPage({ complaints }) {
  const slaBreakdown = [
    { name: "Within SLA", value: complaints.filter((item) => !isComplaintOverdue(item)).length },
    { name: "Overdue", value: complaints.filter((item) => isComplaintOverdue(item)).length },
  ];

  return (
    <div className="space-y-6">
      <Card className="rounded-[2rem] bg-gradient-to-r from-slate-900 to-slate-800 text-white">
        <p className="text-xs uppercase tracking-[0.24em] text-sky-200">Reports Center</p>
        <h2 className="mt-2 text-3xl font-extrabold">Monthly reporting, category breakdowns, and priority insights.</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-[1.5rem] bg-white/10 p-4">
            <p className="text-xs uppercase tracking-[0.24em] text-white/70">Total</p>
            <p className="mt-2 text-3xl font-bold">{complaints.length}</p>
          </div>
          <div className="rounded-[1.5rem] bg-white/10 p-4">
            <p className="text-xs uppercase tracking-[0.24em] text-white/70">Overdue</p>
            <p className="mt-2 text-3xl font-bold">{slaBreakdown[1].value}</p>
          </div>
          <div className="rounded-[1.5rem] bg-white/10 p-4">
            <p className="text-xs uppercase tracking-[0.24em] text-white/70">Resolved</p>
            <p className="mt-2 text-3xl font-bold">{complaints.filter((item) => item.status === "Resolved").length}</p>
          </div>
        </div>
      </Card>
      <div className="grid gap-4 xl:grid-cols-2">
        <PieChartCard title="Complaints by category" data={buildChartData(complaints, "category")} />
        <BarChartCard title="Complaints by priority" data={buildChartData(complaints, "priority")} />
        <PieChartCard title="SLA compliance" data={slaBreakdown} />
        <BarChartCard title="Complaints by status" data={buildChartData(complaints, "status")} />
      </div>
    </div>
  );
}

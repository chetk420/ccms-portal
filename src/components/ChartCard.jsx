import Card from "./Card";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, BarChart, Bar, CartesianGrid, XAxis, YAxis } from "recharts";

const palette = ["#0ea5e9", "#10b981", "#f59e0b", "#f43f5e", "#6366f1"];

export function PieChartCard({ title, data }) {
  return (
    <Card className="h-[320px]">
      <div className="mb-4">
        <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Distribution</p>
        <h3 className="text-lg font-bold">{title}</h3>
      </div>
      {data.length ? (
        <ResponsiveContainer width="100%" height="85%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={56} outerRadius={90} paddingAngle={5}>
              {data.map((entry, index) => (
                <Cell key={entry.name} fill={palette[index % palette.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      ) : (
        <div className="flex h-[85%] items-center justify-center text-sm text-slate-500 dark:text-slate-400">
          No chart data available.
        </div>
      )}
    </Card>
  );
}

export function BarChartCard({ title, data }) {
  return (
    <Card className="h-[320px]">
      <div className="mb-4">
        <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Analytics</p>
        <h3 className="text-lg font-bold">{title}</h3>
      </div>
      {data.length ? (
        <ResponsiveContainer width="100%" height="85%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.15} />
            <XAxis dataKey="name" stroke="#94a3b8" />
            <YAxis stroke="#94a3b8" />
            <Tooltip />
            <Bar dataKey="value" radius={[12, 12, 0, 0]} fill="#0ea5e9" />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <div className="flex h-[85%] items-center justify-center text-sm text-slate-500 dark:text-slate-400">
          No chart data available.
        </div>
      )}
    </Card>
  );
}

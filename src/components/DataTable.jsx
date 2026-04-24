import { Eye } from "lucide-react";
import Button from "./Button";
import StatusBadge from "./StatusBadge";
import { formatDate } from "../utils/helpers";

export default function DataTable({ columns, data, onView }) {
  return (
    <div className="overflow-x-auto rounded-[1.75rem] border border-slate-200/60 bg-white/35 p-2 dark:border-white/10 dark:bg-slate-950/20">
      <table className="min-w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200/70 text-slate-500 dark:border-slate-800 dark:text-slate-400">
            {columns.map((column) => (
              <th key={column.key} className="px-3 pb-3 pt-1 font-medium">
                {column.label}
              </th>
            ))}
            {onView ? <th className="px-3 pb-3 pt-1 text-right font-medium">Action</th> : null}
          </tr>
        </thead>
        <tbody>
          {data.length ? (
            data.map((row) => (
              <tr key={row.id} className="interactive-surface border-b border-slate-200/50 last:border-b-0 dark:border-slate-800/70">
                {columns.map((column) => (
                  <td key={column.key} className="px-3 py-4 align-middle">
                    {column.render ? (
                      column.render(row)
                    ) : column.key === "status" ? (
                      <StatusBadge value={row[column.key]} />
                    ) : column.key === "priority" ? (
                      <StatusBadge value={row[column.key]} type="priority" />
                    ) : column.key === "date" ? (
                      formatDate(row[column.key])
                    ) : (
                      row[column.key]
                    )}
                  </td>
                ))}
                {onView ? (
                  <td className="px-3 py-4 text-right">
                    <Button variant="ghost" className="px-3 py-2" onClick={() => onView(row)}>
                      <Eye size={16} />
                      View
                    </Button>
                  </td>
                ) : null}
              </tr>
            ))
          ) : (
            <tr>
              <td
                colSpan={columns.length + (onView ? 1 : 0)}
                className="py-8 text-center text-sm text-slate-500 dark:text-slate-400"
              >
                No complaints match the current view.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

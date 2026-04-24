import Card from "./Card";
import StatusBadge from "./StatusBadge";

const lanes = ["Pending", "Assigned", "In Progress", "Resolved"];

export default function KanbanBoard({ complaints, onDropComplaint }) {
  const handleDragStart = (event, complaintId) => {
    event.dataTransfer.setData("complaintId", complaintId);
  };

  return (
    <div className="grid gap-4 xl:grid-cols-4">
      {lanes.map((lane) => (
        <div
          key={lane}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            const complaintId = event.dataTransfer.getData("complaintId");
            onDropComplaint(complaintId, lane);
          }}
          className="rounded-[1.75rem] border border-dashed border-slate-300/80 bg-white/40 p-3 dark:border-slate-700 dark:bg-slate-900/40"
        >
          <div className="mb-3 flex items-center justify-between px-2">
            <h4 className="font-semibold">{lane}</h4>
            <span className="text-xs text-slate-400">{complaints.filter((item) => item.status === lane).length}</span>
          </div>
          <div className="space-y-3">
            {complaints
              .filter((item) => item.status === lane)
              .map((complaint) => (
                <Card
                  key={complaint.id}
                  className="cursor-grab rounded-[1.5rem] p-4 active:cursor-grabbing"
                  draggable
                  onDragStart={(event) => handleDragStart(event, complaint.id)}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{complaint.id}</p>
                      <h5 className="mt-1 font-semibold">{complaint.title}</h5>
                    </div>
                    <StatusBadge value={complaint.priority} type="priority" />
                  </div>
                  <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">{complaint.category}</p>
                </Card>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}

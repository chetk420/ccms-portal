import { useState } from "react";
import { Paperclip } from "lucide-react";
import Button from "../components/Button";
import Card from "../components/Card";
import { FormInput } from "../components/FormInput";
import ProgressTracker from "../components/ProgressTracker";
import StatusBadge from "../components/StatusBadge";
import { formatDate, formatDateTime, getSlaStatus } from "../utils/helpers";

export default function ComplaintDetailsPage({ complaint, onBack, onAddComment }) {
  const [comment, setComment] = useState("");

  if (!complaint) {
    return (
      <Card className="rounded-[2rem]">
        <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Complaint Details</p>
        <h2 className="mt-2 text-2xl font-extrabold">No complaint selected</h2>
        <p className="mt-3 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
          Open a complaint from the dashboard or complaint directory to view its status, timeline, and discussion history.
        </p>
        <div className="mt-6">
          <Button variant="ghost" onClick={onBack}>
            Back to dashboard
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={onBack}>
        Back to dashboard
      </Button>

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <Card className="rounded-[2rem]">
          <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-slate-400">{complaint.id}</p>
                <h2 className="mt-2 text-3xl font-extrabold">{complaint.title}</h2>
              </div>
              <div className="flex gap-2">
                <StatusBadge value={complaint.status} />
                <StatusBadge value={complaint.priority} type="priority" />
                <StatusBadge value={getSlaStatus(complaint)} type="sla" />
              </div>
            </div>
            <p className="max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">{complaint.description}</p>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-[1.5rem] bg-slate-100 p-4 dark:bg-slate-800">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Category</p>
              <h3 className="mt-2 font-semibold">{complaint.category}</h3>
            </div>
            <div className="rounded-[1.5rem] bg-slate-100 p-4 dark:bg-slate-800">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Consumer</p>
              <h3 className="mt-2 font-semibold">{complaint.consumer}</h3>
            </div>
            <div className="rounded-[1.5rem] bg-slate-100 p-4 dark:bg-slate-800">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Assigned To</p>
              <h3 className="mt-2 font-semibold">{complaint.assignedTo}</h3>
            </div>
            <div className="rounded-[1.5rem] bg-slate-100 p-4 dark:bg-slate-800">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Created</p>
              <h3 className="mt-2 font-semibold">{formatDate(complaint.date)}</h3>
            </div>
            <div className="rounded-[1.5rem] bg-slate-100 p-4 dark:bg-slate-800">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Due By</p>
              <h3 className="mt-2 font-semibold">{formatDate(complaint.dueDate)}</h3>
            </div>
          </div>
        </Card>

        <Card className="rounded-[2rem]">
          <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Status Timeline</p>
          <h3 className="mt-2 text-lg font-bold">Submitted → Assigned → In Progress → Resolved</h3>
          <div className="mt-6">
            <ProgressTracker status={complaint.status} />
          </div>
        </Card>
      </div>

      {complaint.analysis ? (
        <Card className="rounded-[2rem]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Consumer Guidance</p>
              <h3 className="mt-2 text-lg font-bold">Likely rights involved and how to proceed</h3>
            </div>
            <span className="rounded-full bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-600 dark:text-sky-300">
              {complaint.analysis.confidenceLabel}
            </span>
          </div>

          <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-300">{complaint.analysis.summary}</p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-[1.5rem] bg-slate-100 p-4 dark:bg-slate-800">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Detected Category</p>
              <h3 className="mt-2 font-semibold">{complaint.analysis.detectedCategory ?? complaint.category}</h3>
            </div>
            <div className="rounded-[1.5rem] bg-slate-100 p-4 dark:bg-slate-800">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Severity</p>
              <h3 className="mt-2 font-semibold">
                {complaint.analysis.severityLabel} {complaint.analysis.severityScore ? `(${complaint.analysis.severityScore}/100)` : ""}
              </h3>
            </div>
            <div className="rounded-[1.5rem] bg-slate-100 p-4 dark:bg-slate-800">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Suggested Priority</p>
              <h3 className="mt-2 font-semibold">{complaint.analysis.suggestedPriority ?? complaint.priority}</h3>
            </div>
            <div className="rounded-[1.5rem] bg-slate-100 p-4 dark:bg-slate-800">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Analysis Source</p>
              <h3 className="mt-2 font-semibold">{complaint.analysis.source === "api" ? "External API" : "Local Rules"}</h3>
            </div>
          </div>

          <div className="mt-6 grid gap-4 xl:grid-cols-2">
            <div className="rounded-[1.5rem] bg-slate-100 p-4 dark:bg-slate-800">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Likely Law or Rights Violations</p>
              <div className="mt-3 space-y-3">
                {complaint.analysis.laws?.map((item) => (
                  <p key={item} className="text-sm text-slate-600 dark:text-slate-300">
                    {item}
                  </p>
                ))}
              </div>
            </div>

            <div className="rounded-[1.5rem] bg-slate-100 p-4 dark:bg-slate-800">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">What The Consumer Should Do Now</p>
              <div className="mt-3 space-y-3">
                {complaint.analysis.immediateActions?.map((item) => (
                  <p key={item} className="text-sm text-slate-600 dark:text-slate-300">
                    {item}
                  </p>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 grid gap-4 xl:grid-cols-2">
            <div className="rounded-[1.5rem] border border-slate-200/80 p-4 dark:border-slate-800">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Evidence Checklist</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {complaint.analysis.evidence?.map((item) => (
                  <span
                    key={item}
                    className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-[1.5rem] border border-slate-200/80 p-4 dark:border-slate-800">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Escalation Path</p>
              <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-200">{complaint.analysis.recommendedForum}</p>
              <div className="mt-3 space-y-3">
                {complaint.analysis.escalationSteps?.map((item) => (
                  <p key={item} className="text-sm text-slate-600 dark:text-slate-300">
                    {item}
                  </p>
                ))}
              </div>
            </div>
          </div>

          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">{complaint.analysis.disclaimer}</p>
        </Card>
      ) : null}

      <Card className="rounded-[2rem]">
        <div className="mb-4">
          <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Audit Trail</p>
          <h3 className="text-lg font-bold">Complaint activity history</h3>
        </div>
        <div className="space-y-4">
          {(complaint.history ?? []).slice().reverse().map((item, index) => (
            <div key={item.id} className="flex gap-4">
              <div className="flex w-8 flex-col items-center">
                <div className="mt-1 h-3 w-3 rounded-full bg-sky-500" />
                {index !== (complaint.history ?? []).length - 1 ? <div className="mt-2 h-full w-px bg-slate-200 dark:bg-slate-800" /> : null}
              </div>
              <div className="flex-1 rounded-[1.5rem] border border-slate-200/80 p-4 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-semibold">{item.actor}</p>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{formatDateTime(item.timestamp)}</p>
                </div>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{item.message}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="rounded-[2rem]">
        <div className="mb-4">
          <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Attachments</p>
          <h3 className="text-lg font-bold">Supporting files</h3>
        </div>
        {complaint.attachments?.length ? (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {complaint.attachments.map((attachment) => (
              <div key={attachment.id} className="rounded-[1.5rem] border border-slate-200/80 p-4 dark:border-slate-800">
                <div className="flex items-start justify-between gap-3">
                  <div className="rounded-2xl bg-sky-500/10 p-3 text-sky-500">
                    <Paperclip size={18} />
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {attachment.type}
                  </span>
                </div>
                <p className="mt-4 font-semibold">{attachment.name}</p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{attachment.sizeLabel}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-[1.5rem] bg-slate-100 p-4 text-sm text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            No attachments uploaded for this complaint yet.
          </p>
        )}
      </Card>

      <Card className="rounded-[2rem]">
        <div className="mb-4">
          <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Comments</p>
          <h3 className="text-lg font-bold">Discussion and updates</h3>
        </div>
        <div className="space-y-4">
          {complaint.comments?.length ? (
            complaint.comments.map((item) => (
              <div key={item.id} className="rounded-[1.5rem] bg-slate-100 p-4 dark:bg-slate-800">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold">{item.author}</p>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{formatDate(item.date)}</p>
                </div>
                <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{item.text}</p>
              </div>
            ))
          ) : (
            <p className="rounded-[1.5rem] bg-slate-100 p-4 text-sm text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              No comments yet. Add the first update for this complaint.
            </p>
          )}
        </div>

        <form
          className="mt-6 flex flex-col gap-3 sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault();
            if (!comment.trim()) return;
            onAddComment(comment);
            setComment("");
          }}
        >
          <FormInput
            label="Add Comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share an update or resolution note"
            className="py-3"
          />
          <div className="self-end">
            <Button type="submit">Post Comment</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

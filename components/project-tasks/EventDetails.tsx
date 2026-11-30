import Link from "next/link";
import { fullName, statusLabels, taskUrl } from "@/lib/project-tasks";
import type { Person, TaskEvent, TaskStatus } from "@/types/project-task.types";

const text = (v: unknown) => (typeof v === "string" ? v : "");
const record = (v: unknown): Record<string, unknown> =>
  typeof v === "object" && v !== null ? (v as Record<string, unknown>) : {};
export function EventDetails({
  event,
  names,
}: {
  event: TaskEvent;
  names: Map<string, Person>;
}) {
  const d = event.details;
  const name = (v: unknown) => {
    const id = text(v),
      person = names.get(id);
    return person ? fullName(person) : id || "Unassigned";
  };
  function content() {
    switch (event.eventType) {
      case "TASK_CREATED":
        return (
          <>
            <p className="font-medium">{text(d.title)}</p>
            <p className="whitespace-pre-wrap">{text(d.description)}</p>
            {Array.isArray(d.checklist) && (
              <ol className="list-decimal pl-4">
                {d.checklist.map((item) => (
                  <li key={text(record(item).id)}>
                    {text(record(item).title)}
                  </li>
                ))}
              </ol>
            )}
          </>
        );
      case "TASK_EDITED":
        return Object.entries(record(d.after)).map(([field, after]) => (
          <div key={field}>
            <strong className="capitalize">{field}</strong>
            <p className="whitespace-pre-wrap">
              <del>{text(record(d.before)[field])}</del>
            </p>
            <p className="whitespace-pre-wrap">{text(after)}</p>
          </div>
        ));
      case "ASSIGNEE_CHANGED":
        return (
          <p>
            {name(d.from)} → {name(d.to)}
          </p>
        );
      case "BLOCKER_ADDED":
      case "BLOCKER_REMOVED":
        return (
          <Link className="underline" href={taskUrl(text(d.blockedByTaskId))}>
            {text(d.title)}
          </Link>
        );
      case "CHECKLIST_ITEM_CHECKED":
      case "CHECKLIST_ITEM_UNCHECKED":
        return (
          <p>
            {text(d.title)} · {d.checked ? "Checked" : "Unchecked"}
          </p>
        );
      default:
        return (
          <>
            <p>
              {statusLabels[text(d.from) as TaskStatus]} →{" "}
              {statusLabels[text(d.to) as TaskStatus]} · {name(d.assigneeId)}
            </p>
            {typeof d.intervalStart === "string" && (
              <p>
                Interval began{" "}
                <time dateTime={d.intervalStart}>
                  {new Date(d.intervalStart).toLocaleString()}
                </time>
              </p>
            )}
          </>
        );
    }
  }
  return (
    <details className="mt-1 text-xs text-muted-foreground">
      <summary className="w-fit cursor-pointer">Event details</summary>
      <div className="mt-1 space-y-1 rounded-lg bg-white p-2 [overflow-wrap:anywhere]">
        {content()}
      </div>
    </details>
  );
}

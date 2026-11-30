"use client";

import { GripVertical } from "lucide-react";
import Link from "next/link";
import { boardUrl, taskUrl } from "@/lib/project-tasks";
import { TaskTimer } from "@/components/tasks/TaskTimer";
import { AvatarName, Status, TaskButton } from "./TaskUI";
import type {
  DailyBoardTask,
  Sampled,
  TaskCard,
  TaskProject,
} from "@/types/project-task.types";

export type Card = Sampled<TaskCard> & { project?: TaskProject };
type DailyCard = Sampled<DailyBoardTask> & { project?: TaskProject };
function isDaily(task: Card | DailyCard): task is DailyCard {
  return "source" in task && task.source === "daily";
}
const dailyStatusLabels = {
  TODO: "To do",
  IN_PROGRESS: "In progress",
  DONE: "Done",
  SUSPENDED: "Suspended",
  STOPPED: "Stopped",
};

function ProjectLink({ project }: { project: TaskProject }) {
  return <Link href={boardUrl(project.id)} className="block truncate text-xs text-muted-foreground hover:underline">{project.name}</Link>;
}

function DailyTaskTile({
  task,
  list = false,
}: {
  task: DailyCard;
  list?: boolean;
}) {
  return (
    <article
      className={
        list
          ? "grid grid-cols-2 items-center gap-3 rounded-xl border border-border bg-white p-3 lg:grid-cols-[minmax(0,2fr)_1fr_1fr_1fr_5rem]"
          : "space-y-2 rounded-[var(--radius)] border border-border bg-card p-3.5 shadow-sm"
      }
    >
      <div className="col-span-2 min-w-0 lg:col-span-1">
        <Link
          href={"/dashboard/daily-tasks/" + encodeURIComponent(task.id)}
          className="break-words font-[520] hover:underline"
        >
          {task.title}
        </Link>
        <p className="text-xs text-muted-foreground">Daily task</p>
        {task.project && <ProjectLink project={task.project} />}
      </div>
      <Status
        status={
          task.status === "STOPPED" || task.status === "SUSPENDED"
            ? "PAUSED"
            : task.status
        }
        label={dailyStatusLabels[task.status]}
      />
      <div>
        <AvatarName person={task.user} />
      </div>
      {list && <small><TaskTimer task={task} /></small>}
    </article>
  );
}

export function TaskList({
  rows,
  canAssign = false,
  onPick,
  onDrag,
  selected,
  action,
}: {
  rows: (Card | DailyCard)[];
  canAssign?: boolean;
  onPick?: (t: Card) => void;
  onDrag?: (t: Card | null) => void;
  selected?: string;
  action?: (t: Card) => React.ReactNode;
}) {
  return (
    <div className="min-w-0 space-y-2">
      <div
        aria-hidden
        className="hidden grid-cols-[minmax(0,2fr)_1fr_1fr_1fr_5rem] gap-3 px-3 text-xs font-medium text-muted-foreground lg:grid"
      >
        <span>Task</span>
        <span>Status</span>
        <span>{rows.some(isDaily) ? "Assignee / author" : "Assignee"}</span>
        <span>Active time</span>
        <span />
      </div>
      {rows.map((t) => {
        if (isDaily(t))
          return <DailyTaskTile key={"daily/" + t.id} task={t} list />;
        const assignable =
          canAssign && t.status !== "DONE" && t.status !== "IN_PROGRESS";
        return (
          <article
            key={t.id}
            draggable={assignable}
            onDragStart={(e) => {
              e.dataTransfer.setData("text/plain", t.id);
              e.dataTransfer.effectAllowed = "move";
              onDrag?.(t);
            }}
            onDragEnd={() => onDrag?.(null)}
            className={
              "grid grid-cols-2 items-center gap-3 rounded-xl border p-3 lg:grid-cols-[minmax(0,2fr)_1fr_1fr_1fr_5rem] " +
              (selected === t.id
                ? "border-primary-foreground/50 bg-primary/40"
                : "border-border bg-white")
            }
          >
            <div className="col-span-2 flex min-w-0 items-center gap-1 lg:col-span-1">
              {assignable && (
                <GripVertical size={16} className="shrink-0 cursor-grab" />
              )}
              <div className="min-w-0">
                <Link
                  draggable={false}
                  className="min-w-0 [overflow-wrap:anywhere] font-[520] hover:underline"
                  href={taskUrl(t.id)}
                >
                  {t.title}
                </Link>
                {t.project && <ProjectLink project={t.project} />}
              </div>
            </div>
            <Status status={t.status} />
            <AvatarName person={t.assignee} />
            <small>
              <TaskTimer task={t} />
            </small>
            <div>
              {assignable ? (
                <TaskButton size="sm" onClick={() => onPick?.(t)}>
                  Assign…
                </TaskButton>
              ) : (
                action?.(t)
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}

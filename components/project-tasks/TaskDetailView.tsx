"use client";
import { useState } from "react";
import { TaskTimer } from "@/components/tasks/TaskTimer";
import { Pencil } from "lucide-react";
import { useUserStore } from "@/stores/useUserStore";
import {
  useDetail,
  useInactiveAssignees,
  useProjectContext,
} from "@/hooks/useProjectTasks";
import {
  actionLabels,
  canOperate,
  fullName,
  transitions,
} from "@/lib/project-tasks";
import { commands } from "@/services/project-task.service";
import { TaskActivity } from "./TaskActivity";
import { TaskDependencies } from "./TaskDependencies";
import { useTaskCommand } from "./TaskSession";
import { AssigneePicker } from "./AssigneePicker";
import { TaskEditor } from "./TaskEditor";
import {
  AvatarName,
  heading,
  Notice,
  panel,
  ProjectCrumb,
  ReadState,
  sectionHeading,
  Status,
  TaskButton,
  TaskDialog,
} from "./TaskUI";
import type { TaskDetail, Sampled } from "@/types/project-task.types";

function LoadedTask({ task }: { task: Sampled<TaskDetail> }) {
  const context = useProjectContext(task.projectId);
  const user = useUserStore((s) => s.user);
  const [editing, setEditing] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const { run, busy, error } = useTaskCommand(task.id);
  const project = context.data;
  const owner = !!user && user.id === project?.ownerId;
  const inactive = useInactiveAssignees(
    owner && task.status === "IN_PROGRESS" && project?.status === "ACTIVE",
  );
  if (!project || context.error || !user)
    return (
      <ReadState
        error={context.error}
        pending={context.isPending}
        retry={context.refetch}
      />
    );
  if (!owner && !project.members.some((m) => m.userId === user.id))
    return <Notice>This task is unavailable.</Notice>;
  const writable =
    project.status === "ACTIVE" &&
    task.status !== "DONE" &&
    user.status === "ACTIVE";
  const canEdit = writable && (owner || user.id === task.createdById);
  const canAssign = writable && owner && task.status !== "IN_PROGRESS";
  const unfinished = task.blockers.filter((b) => b.status !== "DONE");
  const mayPause = writable && canOperate(task, "PAUSE", user.id, owner && !!task.assigneeId && !!inactive?.has(task.assigneeId));
  const ownsTimer = writable && task.assigneeId === user.id;
  return (
    <div className="space-y-5">
      <ProjectCrumb id={project.id} name={project.name} />
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className={heading + " break-words"}>{task.title}</h1>
            <Status status={task.status} />
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Created by {fullName(task.creator)} · Updated by{" "}
            {fullName(task.updater)}
          </p>
        </div>
        {canEdit && (
          <TaskButton onClick={() => setEditing(true)}>
            <Pencil />
            Edit task
          </TaskButton>
        )}
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div
          className={
            panel +
            " space-y-5 divide-y divide-border [&>section]:pb-5 [&>section:last-child]:pb-0"
          }
        >
          <section className="space-y-3">
            <div className={task.status === "TODO" ? "flex flex-wrap gap-3" : "flex flex-wrap items-center gap-3 rounded-xl bg-secondary/45 p-3"}>
              <TaskTimer task={task} disabled={busy}
                onPause={mayPause ? () => run(commands.transition(task, "PAUSE")) : undefined}
                onStop={ownsTimer ? () => run(commands.transition(task, "STOP")) : undefined}
                onResume={ownsTimer && !unfinished.length ? () => run(commands.transition(task, "RESUME")) : undefined}
              />
              {writable &&
                Object.values(transitions[task.status])
                  .filter((a) => a === "START" || a === "FINISH")
                  .filter((a) =>
                    canOperate(
                      task,
                      a,
                      user.id,
                      owner &&
                        !!task.assigneeId &&
                        !!inactive?.has(task.assigneeId),
                    ),
                  )
                  .map((a) => (
                    <TaskButton
                      key={a}
                      primary={a !== "FINISH"}
                      disabled={
                        busy ||
                        (["START", "RESUME"].includes(a) &&
                          unfinished.length > 0)
                      }
                      onClick={() => run(commands.transition(task, a))}
                    >
                      {actionLabels[a]}
                    </TaskButton>
                  ))}
            </div>
            {error && (
              <Notice>
                {error}
                {task.status === "IN_PROGRESS" &&
                  " The timer is still running."}
              </Notice>
            )}
            {writable && unfinished.length > 0 && (
              <Notice>
                Waiting for {unfinished.length} unfinished prerequisite
                {unfinished.length === 1 ? "" : "s"}. Review the linked tasks
                below.
              </Notice>
            )}
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted-foreground">Assignee</span>
              <AvatarName person={task.assignee} />
              {canAssign && (
                <TaskButton size="sm" onClick={() => setAssigning(true)}>
                  Change assignee
                </TaskButton>
              )}
            </div>
          </section>
          <section>
            <h2 className={sectionHeading}>Description</h2>
            <p className="mt-2 whitespace-pre-wrap break-words">
              {task.description}
            </p>
          </section>
          <section>
            <h2 className={sectionHeading}>Checklist</h2>
            {task.checklist.map((item) => (
              <label
                key={item.id}
                className="mt-3 flex items-start gap-3 rounded-xl border border-border bg-white p-3"
              >
                <input
                  type="checkbox"
                  className="mt-1 size-4 accent-primary-foreground"
                  checked={item.completedAt !== null}
                  disabled={!writable || busy || task.assigneeId !== user.id}
                  onChange={(e) =>
                    run(commands.check(task, item.id, e.target.checked))
                  }
                />
                <span
                  className={
                    item.completedAt ? "text-muted-foreground line-through" : ""
                  }
                >
                  {item.title}
                </span>
              </label>
            ))}
            {!task.checklist.length && (
              <p className="mt-2 text-sm text-muted-foreground">
                No checklist items.
              </p>
            )}
          </section>
          <TaskDependencies task={task} writable={writable} />
        </div>
        <TaskActivity task={task} project={project} />
      </div>
      {editing && canEdit && (
        <TaskEditor
          projectId={project.id}
          projectName={project.name}
          task={task}
          onClose={() => setEditing(false)}
          onSaved={() => setEditing(false)}
        />
      )}
      {assigning && canAssign && (
        <TaskDialog
          title="Change assignee"
          description={project.name}
          onClose={() => setAssigning(false)}
        >
          <AssigneePicker task={task} onAssigned={() => setAssigning(false)} />
        </TaskDialog>
      )}
    </div>
  );
}
export function TaskDetailView({ id }: { id: string }) {
  const detail = useDetail(id);
  if (!detail.data || detail.error)
    return (
      <ReadState
        error={detail.error}
        pending={detail.isPending}
        retry={detail.refetch}
      />
    );
  return <LoadedTask key={id} task={detail.data} />;
}

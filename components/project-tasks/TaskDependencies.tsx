"use client";
import { useState } from "react";
import Link from "next/link";
import { GitBranch, Plus, X } from "lucide-react";
import { useBoard, useSearchText } from "@/hooks/useProjectTasks";
import { commands } from "@/services/project-task.service";
import { taskUrl } from "@/lib/project-tasks";
import {
  More,
  Notice,
  ReadState,
  SearchBox,
  sectionHeading,
  Status,
  TaskButton,
  TaskDialog,
} from "./TaskUI";
import { useTaskCommand } from "./TaskSession";
import type { TaskDetail } from "@/types/project-task.types";

function PrerequisitePicker({
  task,
  close,
}: {
  task: TaskDetail;
  close: () => void;
}) {
  const [search, setSearch] = useState("");
  const results = useBoard(task.projectId, {
    q: useSearchText(search),
    sortBy: "updatedAt",
    direction: "desc",
  });
  const { run, busy, error } = useTaskCommand(task.id);
  const excluded = new Set([task.id, ...task.blockers.map((b) => b.id)]);
  const candidates = results.rows.filter(
    (r) =>
      !excluded.has(r.id) &&
      (task.status !== "IN_PROGRESS" || r.status === "DONE"),
  );
  return (
    <TaskDialog
      title="Add prerequisite"
      description={
        task.status === "IN_PROGRESS"
          ? "Pause this task to link unfinished work."
          : "Choose a task that must finish before this one can start or resume."
      }
      onClose={close}
    >
      <SearchBox
        label="Search this project"
        value={search}
        onChange={setSearch}
      />
      <ReadState
        error={results.error}
        pending={results.isPending}
        retry={results.refetch}
      />
      {!results.isError && (
        <div>
          {candidates.map((t) => (
            <button
              key={t.id}
              className="flex w-full items-center justify-between gap-3 rounded-xl p-3 text-left hover:bg-muted"
              disabled={busy}
              onClick={async () => {
                if (await run(commands.dependency(task, t.id, true))) close();
              }}
            >
              {t.title}
              <Status status={t.status} />
            </button>
          ))}
          {!results.isPending && !candidates.length && (
            <p className="text-sm text-muted-foreground">
              No eligible prerequisites on this page.
            </p>
          )}
        </div>
      )}
      {error && <Notice>{error}</Notice>}
      <More
        available={results.hasNextPage}
        loading={results.isFetching}
        onClick={results.more}
      />
    </TaskDialog>
  );
}
export function TaskDependencies({
  task,
  writable,
}: {
  task: TaskDetail;
  writable: boolean;
}) {
  const [picking, setPicking] = useState(false);
  const { run, busy, error } = useTaskCommand(task.id);
  return (
    <section className="space-y-3">
      <h2 className={sectionHeading + " flex items-center gap-2"}>
        <GitBranch size={20} />
        Prerequisites
      </h2>
      {task.blockers.map((b) => (
        <div
          key={b.id}
          className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-white p-3"
        >
          <Link
            href={taskUrl(b.id)}
            className="mr-auto break-words font-medium underline"
          >
            {b.title}
          </Link>
          <Status status={b.status} />
          {writable && (
            <TaskButton
              aria-label={"Remove prerequisite " + b.title}
              size="icon"
              disabled={busy}
              onClick={() => run(commands.dependency(task, b.id, false))}
            >
              <X />
            </TaskButton>
          )}
        </div>
      ))}
      {!task.blockers.length && (
        <p className="text-sm text-muted-foreground">
          No linked prerequisites.
        </p>
      )}
      {error && <Notice>{error}</Notice>}
      {writable && (
        <TaskButton
          disabled={busy || task.blockers.length >= 100}
          onClick={() => setPicking(true)}
        >
          <Plus />
          Add prerequisite
        </TaskButton>
      )}
      {picking && writable && (
        <PrerequisitePicker task={task} close={() => setPicking(false)} />
      )}
    </section>
  );
}

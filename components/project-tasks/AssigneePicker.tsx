"use client";
import { useState, type DragEvent } from "react";
import { UserRoundPlus } from "lucide-react";
import Link from "next/link";
import { usePicker } from "@/hooks/useProjectTasks";
import { commands } from "@/services/project-task.service";
import { boardUrl, fullName } from "@/lib/project-tasks";
import {
  AvatarName,
  More,
  Notice,
  panel,
  ReadState,
  SearchBox,
  sectionHeading,
  TaskButton,
} from "./TaskUI";
import { useTaskCommand } from "./TaskSession";
import type { TaskCard } from "@/types/project-task.types";

export function AssigneePicker({
  task,
  dragged,
  onAssigned,
}: {
  task: TaskCard;
  dragged?: TaskCard | null;
  onAssigned?: () => void;
}) {
  const [search, setSearch] = useState("");
  const [choice, setChoice] = useState<string | null>(null);
  const [over, setOver] = useState("");
  const members = usePicker(task.projectId, search);
  const { run, busy, error } = useTaskCommand(task.id);
  const matches = members.ready && !members.isError ? members.rows : [];
  const selected = matches.find((p) => p.id === choice);
  const source = dragged ?? task;
  async function assign(t: TaskCard, id: string | null) {
    if (
      t.status === "IN_PROGRESS" ||
      t.status === "DONE" ||
      t.assigneeId === id
    )
      return;
    if (await run(commands.assign(t, id))) {
      setChoice(null);
      onAssigned?.();
    }
  }
  function hover(e: DragEvent, id: string) {
    if (!dragged || source.assigneeId === id || busy) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (over !== id) setOver(id);
  }
  return (
    <section
      className={panel + " space-y-4 self-start"}
      aria-label="Assignment picker"
    >
      <h2 className={sectionHeading + " flex items-center gap-2"}>
        <UserRoundPlus size={20} />
        Assign task
      </h2>
      <div>
        <p className="break-words font-medium">{source.title}</p>
        <p className="text-sm text-muted-foreground">
          Current assignee · {fullName(source.assignee)}
        </p>
      </div>
      <SearchBox
        label="Search members"
        value={search}
        onChange={(value) => {
          setSearch(value);
          setChoice(null);
        }}
      />
      <ReadState
        pending={!members.ready || members.isPending}
        error={members.error}
        retry={members.refetch}
      />
      {members.ready && !members.isError && (
        <div
          className="grid max-h-64 gap-2 overflow-y-auto p-1"
          aria-label="Matching project users"
        >
          {matches.map((p) => (
            <button
              key={p.id}
              disabled={busy || p.id === source.assigneeId}
              aria-pressed={choice === p.id}
              className={
                "flex min-h-11 items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left disabled:opacity-50 " +
                (dragged && over === p.id
                  ? "border-dashed border-primary-foreground bg-primary"
                  : choice === p.id
                    ? "border-primary-foreground bg-primary/50"
                    : "border-border bg-white")
              }
              onClick={() => setChoice(p.id)}
              onDragOver={(e) => hover(e, p.id)}
              onDragLeave={() => setOver("")}
              onDrop={(e) => {
                if (!dragged) return;
                e.preventDefault();
                setOver("");
                void assign(dragged, p.id);
              }}
            >
              <AvatarName person={p} />
              {dragged && over === p.id && <small>Drop to assign</small>}
            </button>
          ))}
          {!members.isPending && !matches.length && (
            <p className="text-sm text-muted-foreground">
              No matching project users.{" "}
              <Link
                className="underline"
                href={boardUrl(task.projectId) + "/settings"}
              >
                Manage project members
              </Link>
            </p>
          )}
          <More
            available={members.hasNextPage}
            loading={members.isFetching}
            onClick={members.more}
          />
        </div>
      )}
      {error && <Notice>{error}</Notice>}
      <div className="grid gap-2">
        <TaskButton
          primary
          disabled={busy || !selected || selected.id === task.assigneeId}
          onClick={() => selected && assign(task, selected.id)}
        >
          {selected ? "Assign to " + selected.firstName : "Assign"}
        </TaskButton>
        {task.assigneeId && (
          <TaskButton disabled={busy} onClick={() => assign(task, null)}>
            Clear assignment
          </TaskButton>
        )}
      </div>
    </section>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchText, useWorkspaceTasks } from "@/hooks/useProjectTasks";
import { useUserStore } from "@/stores/useUserStore";
import {
  actionLabels,
  fullName,
  taskUrl,
  transitions,
} from "@/lib/project-tasks";
import { commands } from "@/services/project-task.service";
import { heading, Notice, panel, ReadState, TaskButton } from "./TaskUI";
import { TaskFilters } from "./TaskFilters";
import { TaskList } from "./TaskList";
import { useTaskCommand } from "./TaskSession";
import type { TaskQuery, TaskStatus } from "@/types/project-task.types";

function TaskResults({
  query,
  ready,
  userId,
}: {
  query: TaskQuery;
  ready: boolean;
  userId?: string;
}) {
  const [cursors, setCursors] = useState<(string | undefined)[]>([undefined]);
  const pageNumber = cursors.length;
  const tasks = useWorkspaceTasks(
    { ...query, cursor: cursors[pageNumber - 1], limit: 25 },
    ready && !!userId,
  );
  const { run, pending, error } = useTaskCommand();
  const [failed, setFailed] = useState("");
  const page = ready ? tasks.data : undefined;

  return (
    <>
      <ReadState
        error={tasks.error}
        pending={!ready || tasks.isPending}
        retry={tasks.refetch}
      />
      {error && (
        <Notice>
          {error}{" "}
          <Link className="underline" href={taskUrl(failed)}>
            Review task
          </Link>
        </Notice>
      )}
      {page && !tasks.isError && (
        <section aria-label="Project task results" className={panel}>
          {page.data.length ? (
            <TaskList
              rows={page.data}
              action={(task) => {
                const action = Object.values(transitions[task.status])[0];
                if (
                  !action ||
                  task.assigneeId !== userId ||
                  task.project?.status !== "ACTIVE"
                )
                  return null;
                return (
                  <TaskButton
                    size="sm"
                    primary
                    disabled={pending.has(task.id)}
                    onClick={() => {
                      setFailed(task.id);
                      void run(commands.transition(task, action));
                    }}
                  >
                    {action === "RESUME" && task.timerStopped
                      ? "Start timer"
                      : actionLabels[action]}
                  </TaskButton>
                );
              }}
            />
          ) : (
            <p>
              {query.q || query.status
                ? "No tasks match these filters."
                : pageNumber === 1
                  ? "No tasks in your projects yet."
                  : "No tasks left on this page."}
            </p>
          )}
        </section>
      )}
      {(pageNumber > 1 || !!page?.data.length) && (
        <nav
          aria-label="Task pagination"
          className="flex flex-wrap items-center justify-end gap-3"
        >
          <TaskButton
            disabled={pageNumber === 1}
            onClick={() => setCursors((previous) => previous.slice(0, -1))}
          >
            Previous
          </TaskButton>
          <span aria-live="polite" className="text-sm tabular-nums">
            Page {pageNumber}
          </span>
          <TaskButton
            disabled={!page?.nextCursor || tasks.isFetching || tasks.isError}
            onClick={() => {
              if (page?.nextCursor) setCursors([...cursors, page.nextCursor]);
            }}
          >
            Next
          </TaskButton>
        </nav>
      )}
    </>
  );
}

export function WorkspaceTaskList({
  view,
  initialQuery = "",
}: {
  view: "search" | "inbox";
  initialQuery?: string;
}) {
  const isSearchPage = view === "search";
  const [search, setSearch] = useState(initialQuery);
  const [status, setStatus] = useState<TaskStatus | "">("");
  const [sort, setSort] = useState<"updatedAt" | "createdAt">("updatedAt");
  const [direction, setDirection] = useState<"desc" | "asc">("desc");
  const user = useUserStore((s) => s.user);
  const term = search.trim();
  const debounced = useSearchText(term);
  const query: TaskQuery = {
    q: term || undefined,
    status: status || undefined,
    sortBy: sort,
    direction,
  };
  return (
    <div className="space-y-5">
      <div>
        <h1 className={heading}>
          {isSearchPage ? "Task search" : "My project tasks"}
        </h1>
        {!isSearchPage && (
          <p className="mt-1 text-muted-foreground">{fullName(user)}</p>
        )}
      </div>
      <div
        className={
          isSearchPage
            ? "flex flex-wrap items-center gap-2 [&>label]:w-full sm:[&>label]:max-w-xl"
            : "flex flex-wrap gap-2"
        }
      >
        <TaskFilters
          searchLabel={isSearchPage ? "Search project tasks" : "Search tasks"}
          search={search}
          onSearch={setSearch}
          status={status}
          onStatus={setStatus}
          sort={sort}
          direction={direction}
          onSort={(field, order = "desc") => {
            setSort(field);
            setDirection(order);
          }}
        />
      </div>
      <TaskResults
        key={JSON.stringify(query)}
        query={query}
        ready={query.q === debounced}
        userId={user?.id}
      />
    </div>
  );
}

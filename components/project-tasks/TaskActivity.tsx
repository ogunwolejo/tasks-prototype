"use client";
import { useMemo, useState } from "react";
import { EventDetails } from "./EventDetails";
import { History } from "lucide-react";
import { useHistory, useSearchText } from "@/hooks/useProjectTasks";
import { formatDuration, fullName } from "@/lib/project-tasks";
import {
  More,
  panel,
  ReadState,
  SearchBox,
  sectionHeading,
  selectStyle,
} from "./TaskUI";
import type { ProjectDetail } from "@/types/project.types";
import type { TaskDetail, TaskEvent, Person } from "@/types/project-task.types";

function eventText(e: TaskEvent, names: Map<string, Person>) {
  const d = e.details;
  if (e.eventType === "ASSIGNEE_CHANGED") {
    const target = typeof d.to === "string" ? d.to : null;
    return target
      ? "assigned the task to " +
          (names.has(target) ? fullName(names.get(target)!) : target)
      : "cleared the assignment";
  }
  const actions: Partial<Record<TaskEvent["eventType"], string>> = {
    TASK_CREATED: "created the task",
    TASK_STARTED: "started the task",
    TASK_TIMER_STOPPED: "stopped the timer",
    TASK_PAUSED: "paused the task",
    TASK_RESUMED: "resumed the task",
    TASK_FINISHED: "finished the task",
  };
  return actions[e.eventType] ?? e.summary;
}
export function TaskActivity({
  task,
  project,
}: {
  task: TaskDetail;
  project: ProjectDetail;
}) {
  const [search, setSearch] = useState("");
  const [actorId, setActorId] = useState("");
  const [sortBy, setSort] = useState<"version" | "occurredAt">("version");
  const history = useHistory(task.id, {
    q: useSearchText(search),
    actorId: actorId || undefined,
    sortBy,
    direction: "desc",
  });
  const names = useMemo(() => {
    const people = [
      task.creator,
      task.updater,
      ...project.members.map((m) => m.user),
      ...history.rows.map((e) => e.actor),
    ];
    return new Map(people.map((p) => [p.id, p]));
  }, [task.creator, task.updater, project.members, history.rows]);
  return (
    <section className={panel + " self-start space-y-4"}>
      <h2 className={sectionHeading + " flex items-center gap-2"}>
        <History size={20} />
        Activity
      </h2>
      <SearchBox label="Search activity" value={search} onChange={setSearch} />
      <div className="flex flex-wrap gap-2">
        <select
          className={selectStyle}
          aria-label="Filter by actor"
          value={actorId}
          onChange={(e) => setActorId(e.target.value)}
        >
          <option value="">All actors</option>
          {actorId && !names.has(actorId) && (
            <option value={actorId}>{actorId}</option>
          )}
          {Array.from(names.values(), (p) => (
            <option key={p.id} value={p.id}>
              {fullName(p)}
            </option>
          ))}
        </select>
        <select
          className={selectStyle}
          aria-label="Sort activity"
          value={sortBy}
          onChange={(e) => setSort(e.target.value as typeof sortBy)}
        >
          <option value="version">Version order</option>
          <option value="occurredAt">Event time</option>
        </select>
      </div>
      <ReadState
        error={history.error}
        pending={history.isPending}
        retry={history.refetch}
      />
      {!history.isError && (
        <ol className="space-y-3 border-l border-border pl-4">
          {history.rows.map((e) => (
            <li key={e.id} className="relative text-sm">
              <span
                aria-hidden
                className="absolute top-1.5 -left-[21px] size-2 rounded-full bg-primary-foreground"
              />
              <p>
                <strong className="font-semibold">{fullName(e.actor)}</strong>{" "}
                {eventText(e, names)}
              </p>
              <p className="text-xs text-muted-foreground">
                <time dateTime={e.occurredAt}>
                  {new Date(e.occurredAt).toLocaleString()}
                </time>{" "}
                · v{e.version}
                {typeof e.details.accumulatedActiveMs === "number" &&
                  " · " +
                    formatDuration(e.details.accumulatedActiveMs) +
                    " active"}
              </p>
              <EventDetails event={e} names={names} />
            </li>
          ))}
        </ol>
      )}
      {!history.isPending && !history.isError && !history.rows.length && (
        <p className="text-sm text-muted-foreground">No matching activity.</p>
      )}
      <More
        available={history.hasNextPage}
        loading={history.isFetching}
        onClick={history.more}
      />
    </section>
  );
}

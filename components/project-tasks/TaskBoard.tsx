"use client";

import { useState } from "react";
import { Columns3, List, Plus } from "lucide-react";
import { BoardLanes } from "./BoardLanes";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/stores/useUserStore";
import {
  useBoardEntries,
  useProjectContext,
  useSearchText,
} from "@/hooks/useProjectTasks";

import { taskUrl, fullName } from "@/lib/project-tasks";
import { type TaskQuery, type TaskStatus } from "@/types/project-task.types";
import type { ProjectDetail } from "@/types/project.types";
import type { User } from "@/types/auth.types";
import {
  More,
  Notice,
  panel,
  ProjectCrumb,
  ProjectNav,
  ReadState,
  heading,
  TaskButton,
} from "./TaskUI";

import { TaskEditor } from "./TaskEditor";
import { TaskList, type Card } from "./TaskList";
import { AssigneePicker } from "./AssigneePicker";

import { TaskFilters } from "./TaskFilters";
type BoardProps = { project: ProjectDetail; user: User };
function AssignmentList({
  project,
  user,
  query,
  member,
}: BoardProps & { query: TaskQuery; member?: string }) {
  const tasks = useBoardEntries(project.id, query);
  const [picked, setPicked] = useState("");
  const [dragged, setDragged] = useState<Card | null>(null);
  const rows = member
    ? tasks.rows.filter(
        (t) =>
          t.source === "project" &&
          t.assigneeId === member &&
          t.status !== "DONE",
      )
    : tasks.rows;
  const assign = project.ownerId === user.id && project.status === "ACTIVE";
  const eligible = rows
    .filter((t) => t.source === "project")
    .filter((t) => t.status !== "IN_PROGRESS" && t.status !== "DONE");
  const current =
    dragged ?? eligible.find((t) => t.id === picked) ?? eligible[0];
  return (
    <div
      className={
        assign
          ? "grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(240px,28%)]"
          : ""
      }
    >
      <section className={panel}>
        <ReadState
          error={tasks.error}
          pending={tasks.isPending}
          retry={tasks.refetch}
        />
        {!tasks.isError && (
          <TaskList
            rows={rows}
            canAssign={assign}
            selected={current?.id}
            onPick={(t) => setPicked(t.id)}
            onDrag={(t) => {
              setDragged(t);
              if (t) setPicked(t.id);
            }}
          />
        )}
        {!tasks.isPending && !tasks.isError && !rows.length && (
          <p className="py-4 text-sm text-muted-foreground">
            {tasks.hasNextPage
              ? "No matches on the loaded pages."
              : "No matching tasks."}
          </p>
        )}
        <More
          available={tasks.hasNextPage}
          loading={tasks.isFetching}
          onClick={tasks.more}
        />
      </section>
      {assign && current && !tasks.isError && (
        <AssigneePicker
          key={current.id}
          task={current}
          dragged={dragged}
          onAssigned={() => setDragged(null)}
        />
      )}
    </div>
  );
}
function BoardWorkspace({
  project,
  user,
  initialStatus,
  initialMember,
}: BoardProps & { initialStatus?: TaskStatus; initialMember?: string }) {
  const router = useRouter();
  const [list, setList] = useState(!!initialMember);
  const [member, setMember] = useState(initialMember);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<TaskStatus | "">(initialStatus ?? "");
  const [sort, setSort] = useState<"updatedAt" | "createdAt">("updatedAt");
  const [creating, setCreating] = useState(false);
  const [manual, setManual] = useState(true);
  const q = useSearchText(search);
  const owner = project.ownerId === user.id;
  const memberOf = project.members.some((m) => m.userId === user.id);

  if (!owner && !memberOf)
    return <Notice>This project board is unavailable.</Notice>;
  const canCreate =
    project.status === "ACTIVE" &&
    user.status === "ACTIVE" &&
    (owner || user.role === "EMPLOYEE");
  const query: TaskQuery = {
    q,
    sortBy: sort,
    direction: "desc",
    limit: 25,
    ...(status && { status }),
  };
  const recoveryMember = project.members.find((m) => m.userId === member);
  return (
    <div className="flex min-h-full flex-col gap-5 text-foreground">
      <ProjectCrumb name={project.name} id={project.id} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className={heading}>{project.name}</h1>
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${project.status === "ACTIVE" ? "bg-emerald-100 text-emerald-900" : "bg-secondary text-secondary-foreground"}`}
          >
            {project.status === "ACTIVE" ? "Active" : project.status}
          </span>
        </div>
        {canCreate && (
          <TaskButton primary onClick={() => setCreating(true)}>
            <Plus />
            New task
          </TaskButton>
        )}
      </div>
      <ProjectNav id={project.id} active="board" />
      <div className="flex flex-wrap items-center gap-2">
        <TaskFilters
          search={search}
          onSearch={setSearch}
          status={status}
          onStatus={setStatus}
          sort={sort}
          manual={!list && manual}
          onManual={list ? undefined : () => setManual(true)}
          onSort={(value) => {
            setSort(value);
            if (!list) setManual(false);
          }}
        />
        <div className="ml-auto flex rounded-xl border border-white bg-white/50 p-0.5">
          <TaskButton
            aria-pressed={!list}
            className={list ? "border-transparent bg-transparent" : ""}
            onClick={() => {
              setList(false);
              setMember(undefined);
            }}
          >
            <Columns3 />
            Board
          </TaskButton>
          <TaskButton
            aria-pressed={list}
            className={!list ? "border-transparent bg-transparent" : ""}
            onClick={() => {
              setList(true);
            }}
          >
            <List />
            List
          </TaskButton>
        </div>
      </div>
      {member && (
        <Notice>
          Unfinished assignments ·{" "}
          {recoveryMember ? fullName(recoveryMember.user) : member}{" "}
          <button className="underline" onClick={() => setMember(undefined)}>
            Clear filter
          </button>
        </Notice>
      )}
      {list ? (
        <AssignmentList
          project={project}
          user={user}
          query={query}
          member={member}
        />
      ) : (
        <BoardLanes
          project={project}
          user={user}
          query={query}
          manual={manual}
          onArrange={() => setManual(true)}
        />
      )}
      {creating && canCreate && (
        <TaskEditor
          projectId={project.id}
          projectName={project.name}
          onClose={() => setCreating(false)}
          onSaved={(id) => {
            setCreating(false);
            router.push(taskUrl(id));
          }}
        />
      )}
    </div>
  );
}
export function TaskBoard({
  id,
  status,
  member,
}: {
  id: string;
  status?: TaskStatus;
  member?: string;
}) {
  const context = useProjectContext(id);
  const user = useUserStore((s) => s.user);
  if (!context.data || context.error || !user)
    return (
      <ReadState
        pending={context.isPending}
        error={context.error}
        retry={context.refetch}
      />
    );
  return (
    <BoardWorkspace
      key={id + "/" + (member ?? "") + "/" + (status ?? "")}
      project={context.data}
      user={user}
      initialStatus={status}
      initialMember={member}
    />
  );
}

"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { TaskTimer } from "@/components/tasks/TaskTimer";
import { useQueryClient } from "@tanstack/react-query";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragMoveEvent,
} from "@dnd-kit/core";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  GripVertical,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useBoardEntries, useInactiveAssignees } from "@/hooks/useProjectTasks";
import {
  canOperate,
  statusLabels,
  taskUrl,
  transitions,
} from "@/lib/project-tasks";
import { projectTasks, taskProblem } from "@/services/project-task.service";
import type { User } from "@/types/auth.types";
import type { ProjectDetail } from "@/types/project.types";
import {
  taskStatuses,
  type BoardCard,
  type BoardDrop,
  type TaskQuery,
  type TaskStatus,
} from "@/types/project-task.types";
import {
  AvatarName,
  More,
  Notice,
  ReadState,
  Status,
} from "./TaskUI";

import { useTaskCommand } from "./TaskSession";

type Moving = { task: BoardCard; from: TaskStatus; allowed: TaskStatus[]; canStop: boolean };
type Move = (item: Moving, drop: BoardDrop) => void;
const cardKey = (card: BoardCard) => card.source + "/" + card.id;
const accents = {
  TODO: "border-t-slate-400",
  IN_PROGRESS: "border-t-indigo-500",
  PAUSED: "border-t-amber-500",
  DONE: "border-t-emerald-500",
};

const locateDrop: CollisionDetection = ({
  active,
  pointerCoordinates: point,
  droppableRects,
  droppableContainers,
}) => {
  if (!point) return [];
  const item = active.data.current as Moving;
  for (const lane of item.allowed) {
    const area = droppableRects.get(lane);
    if (
      !area ||
      point.x < area.left ||
      point.x > area.right ||
      point.y < area.top ||
      point.y > area.bottom
    )
      continue;
    for (const container of droppableContainers) {
      if (container.data.current?.lane !== lane) continue;
      const rect = droppableRects.get(container.id);
      if (!rect || point.y < rect.top - 5 || point.y > rect.bottom + 5)
        continue;
      if (active.id === container.id) return [];
      const drop: BoardDrop = {
        to: lane,
        anchor: String(container.id),
        side: point.y < rect.top + rect.height / 2 ? "before" : "after",
      };
      return [{ id: container.id, data: { drop } }];
    }
    const drop: BoardDrop = {
      to: lane,
      side: point.y < area.top + 52 ? "before" : "after",
    };
    return [{ id: lane, data: { drop } }];
  }
  return [];
};

function BoardTile({
  item,
  previous,
  next,
  hint,
  disabled,
  move,
}: {
  item: Moving;
  previous?: string;
  next?: string;
  hint: BoardDrop | null;
  disabled: boolean;
  move: Move;
}) {
  const { task, from } = item;
  const key = cardKey(task);
  const {
    setNodeRef: setDragRef,
    listeners,
    isDragging,
  } = useDraggable({ id: key, data: item, disabled });
  const { setNodeRef: setDropRef } = useDroppable({
    id: key,
    data: { lane: from },
  });
  const label =
    task.status === "STOPPED"
      ? "Stopped"
      : task.status === "SUSPENDED"
        ? "Suspended"
        : statusLabels[from];
  const daily = task.source === "daily";
  return (
    <article ref={setDropRef} className="relative">
      {hint?.anchor === key && (
        <div
          aria-hidden
          className={
            "pointer-events-none absolute inset-x-0 z-10 h-1 rounded bg-indigo-600 " +
            (hint.side === "before" ? "-top-2" : "-bottom-2")
          }
        />
      )}
      <div
        ref={setDragRef}
        {...listeners}
        className={
          "rounded-xl border border-border bg-card px-3.5 py-3 text-card-foreground shadow-md " +
          (isDragging
            ? "border-dashed outline-1 outline-ring"
            : disabled
              ? ""
              : "cursor-grab active:cursor-grabbing")
        }
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500">
            {daily ? "Daily task" : "Project task"}
          </span>
          {!disabled && (
            <span
              title="Drag task"
              className="touch-none rounded p-1 text-slate-500"
            >
              <GripVertical size={17} />
            </span>
          )}
        </div>
        <Link
          draggable={false}
          href={daily ? "/dashboard/daily-tasks/" + task.id : taskUrl(task.id)}
          className="my-2 block break-words font-semibold leading-snug hover:underline"
        >
          {task.title}
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                disabled={disabled}
                aria-label={"Move " + task.title}
                onPointerDown={(e) => e.stopPropagation()}
                className="flex items-center gap-0.5 rounded-full focus-visible:outline-indigo-600"
              >
                <Status status={from} label={label} />
                {!disabled && <ChevronDown size={12} />}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="border border-border bg-card text-card-foreground">
              {item.allowed
                .filter((lane) => lane !== from)
                .map((to) => (
                  <DropdownMenuItem
                    key={to}
                    onSelect={() => move(item, { to, side: "after" })}
                  >
                    Move to {statusLabels[to]}
                  </DropdownMenuItem>
                ))}
              <DropdownMenuItem
                disabled={!previous}
                onSelect={() =>
                  move(item, { to: from, anchor: previous, side: "before" })
                }
              >
                <ArrowUp />
                Move up
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={!next}
                onSelect={() =>
                  move(item, { to: from, anchor: next, side: "after" })
                }
              >
                <ArrowDown />
                Move down
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <TaskTimer
            task={task}
            disabled={disabled}
            onPause={item.allowed.includes("PAUSED") ? () => move(item, { to: "PAUSED", side: "after" }) : undefined}
            onResume={item.allowed.includes("IN_PROGRESS") ? () => move(item, { to: "IN_PROGRESS", side: "after" }) : undefined}
            onStop={item.canStop ? () => move(item, { to: "PAUSED", side: "after", stopTimer: true }) : undefined}
          />
        </div>
        <div className="mt-3 border-t border-slate-100 pt-2">
          <AvatarName person={daily ? task.user : task.assignee} />
        </div>
      </div>
    </article>
  );
}
type Props = {
  project: ProjectDetail;
  user: User;
  query: TaskQuery;
  manual: boolean;
};
function Lane({
  project,
  user,
  query,
  manual,
  lane,
  hint,
  moving,
  busy,
  move,
}: Props & {
  lane: TaskStatus;
  hint: BoardDrop | null;
  moving: Moving | null;
  busy: boolean;
  move: Move;
}) {
  const tasks = useBoardEntries(project.id, { ...query, status: lane }, manual);
  const { setNodeRef: setDropRef } = useDroppable({ id: lane });
  const { pending } = useTaskCommand();
  const owner = project.ownerId === user.id;
  const inactive = useInactiveAssignees(
    owner &&
      lane === "IN_PROGRESS" &&
      tasks.rows.some(
        (t) =>
          t.source === "project" && t.assigneeId && t.assigneeId !== user.id,
      ),
  );
  const target = hint?.to === lane;
  return (
    <section
      ref={setDropRef}
      aria-label={statusLabels[lane]}
      className={
        "min-h-40 min-w-0 rounded-2xl border border-t-[3px] p-3 transition-colors xl:min-h-[315px] " +
        accents[lane] +
        (target
          ? " border-indigo-300 bg-indigo-50 ring-2 ring-indigo-300"
          : " border-white/80 bg-white/45")
      }
    >
      <h2 className="mb-4 flex items-center justify-between border-b border-slate-200/70 pb-3">
        <Status status={lane} />
        {!tasks.isPending && !tasks.isError && (
          <span
            aria-label={tasks.rows.length + " tasks loaded"}
            className="text-xs tabular-nums text-slate-600"
          >
            {tasks.rows.length}
            {tasks.hasNextPage ? "+" : ""}
          </span>
        )}
      </h2>
      <ReadState
        pending={tasks.isPending}
        error={tasks.error}
        retry={tasks.refetch}
      />
      <div className="space-y-3">
        {target && !hint.anchor && hint.side === "before" && (
          <div className="h-1 rounded bg-indigo-600" />
        )}
        {tasks.rows.map((task, i) => {
          const allowed =
            task.source === "daily"
              ? [...taskStatuses]
              : taskStatuses.filter((to) => {
                  if (to === lane) return true;
                  const action = transitions[lane][to];
                  return (
                    action &&
                    canOperate(
                      task,
                      action,
                      user.id,
                      owner &&
                        !!task.assigneeId &&
                        !!inactive?.has(task.assigneeId),
                    )
                  );
                });
          return (
            <BoardTile
              key={cardKey(task)}
              item={{ task, from: lane, allowed, canStop: task.source === "daily" || canOperate(task, "STOP", user.id, false) }}
              disabled={
                busy ||
                project.status !== "ACTIVE" ||
                (task.source === "project" && pending.has(task.id))
              }
              hint={hint}
              move={move}
              previous={i ? cardKey(tasks.rows[i - 1]) : undefined}
              next={
                i + 1 < tasks.rows.length
                  ? cardKey(tasks.rows[i + 1])
                  : undefined
              }
            />
          );
        })}
        {target && !hint.anchor && hint.side === "after" && (
          <div className="h-1 rounded bg-indigo-600" />
        )}
      </div>
      {!tasks.isPending && !tasks.isError && !tasks.rows.length && (
        <p className="rounded-xl border border-dashed border-slate-300 px-3 py-5 text-center text-sm text-slate-500">
          {moving?.allowed.includes(lane)
            ? "Drop here"
            : query.q
              ? "No matching tasks"
              : "No tasks"}
        </p>
      )}
      <More
        available={tasks.hasNextPage}
        loading={tasks.isFetching}
        onClick={tasks.more}
      />
    </section>
  );
}
export function BoardLanes({
  onArrange,
  ...props
}: Props & { onArrange: () => void }) {
  const client = useQueryClient();
  const [moving, setMoving] = useState<Moving | null>(null);
  const [hint, setHint] = useState<BoardDrop | null>(null);
  const [busy, setBusy] = useState(false);
  const saving = useRef(false);
  const [error, setError] = useState("");
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );
  const updateHint = (event: DragMoveEvent) =>
    setHint(event.collisions?.[0]?.data?.drop ?? null);
  const clear = () => {
    setMoving(null);
    setHint(null);
  };
  const move: Move = async (item, drop) => {
    if (saving.current || !item.allowed.includes(drop.to)) return;
    saving.current = true;
    setBusy(true);
    setError("");
    try {
      await projectTasks.move(props.project.id, item.task, item.from, drop);
      if (!drop.stopTimer && (drop.anchor || drop.to === item.from)) onArrange();
    } catch (err) {
      setError(taskProblem(err));
    } finally {
      await client.invalidateQueries({
        predicate: (q) => {
          const [type, id] = q.queryKey;
          if (type === "task-board" || type === "project-context")
            return id === props.project.id;
          return [
            "task-detail",
            "task-history",
            "task-inbox",
            "project-summary",
            "latest-full-report",
          ].includes(String(type));
        },
      });
      saving.current = false;
      setBusy(false);
    }
  };
  return (
    <>
      {error && <Notice>{error}</Notice>}
      <DndContext
        sensors={sensors}
        collisionDetection={locateDrop}
        onDragStart={(e) => {
          setError("");
          setMoving(e.active.data.current as Moving);
        }}
        onDragMove={updateHint}
        onDragOver={updateHint}
        onDragCancel={clear}
        onDragEnd={(event) => {
          const drop = event.collisions?.[0]?.data?.drop;
          clear();
          if (drop) void move(event.active.data.current as Moving, drop);
        }}
      >
        <div
          aria-busy={busy}
          className="grid grow items-stretch gap-3 sm:grid-cols-2 xl:grid-cols-4"
        >
          {taskStatuses
            .filter((s) => !props.query.status || s === props.query.status)
            .map((lane) => (
              <Lane
                key={lane}
                {...props}
                lane={lane}
                hint={hint}
                moving={moving}
                busy={busy}
                move={move}
              />
            ))}
        </div>
        <DragOverlay dropAnimation={null}>
          {moving && (
            <div className="rounded-xl border border-indigo-300 bg-white px-4 py-3 shadow-xl">
              <Status status={moving.from} />
              <p className="mt-2 break-words font-semibold">
                {moving.task.title}
              </p>
            </div>
          )}
        </DragOverlay>
      </DndContext>
    </>
  );
}

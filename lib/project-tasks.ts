import type {
  ProjectTaskStats,
  Person,
  TaskAction,
  TaskCard,
  TaskStatus,
} from "@/types/project-task.types";

export const statusLabels: Record<TaskStatus, string> = {
  TODO: "To do",
  IN_PROGRESS: "In progress",
  PAUSED: "Paused",
  DONE: "Done",
};
export const actionLabels: Record<TaskAction, string> = {
  START: "Start",
  PAUSE: "Pause",
  STOP: "Stop timer",
  RESUME: "Resume",
  FINISH: "Finish",
};
export const transitions: Record<
  TaskStatus,
  Partial<Record<TaskStatus, TaskAction>>
> = {
  TODO: { IN_PROGRESS: "START" },
  IN_PROGRESS: { PAUSED: "PAUSE", DONE: "FINISH" },
  PAUSED: { IN_PROGRESS: "RESUME", DONE: "FINISH" },
  DONE: {},
};
export function canOperate(
  task: TaskCard,
  action: TaskAction,
  userId: string,
  ownerRecovery: boolean,
) {
  return task.assigneeId === userId || (ownerRecovery && action === "PAUSE");
}
export const fullName = (p: Person | null) =>
  p ? [p.firstName, p.lastName].join(" ") : "Unassigned";
export const boardUrl = (id: string) =>
  "/dashboard/project-tasks/boards/" + encodeURIComponent(id);
export const taskUrl = (id: string) =>
  "/dashboard/project-tasks/" + encodeURIComponent(id);
export function formatDuration(ms: number) {
  const seconds = Math.floor(Math.max(ms, 0) / 1000);
  return [
    Math.floor(seconds / 3600),
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}

export function reportTaskSummary(stats?: ProjectTaskStats) {
  return stats
    ? `${stats.assigned} assigned  |  ${stats.finished} finished  |  ${formatDuration(stats.activeMs)} active`
    : "Unavailable for this snapshot";
}

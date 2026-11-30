import type { Project } from "./project.types";
import type { DailyTask, TaskStatus as DailyStatus } from "./daily-task.types";

export const taskStatuses = ["TODO", "IN_PROGRESS", "PAUSED", "DONE"] as const;
export type TaskStatus = (typeof taskStatuses)[number];
export type TaskAction = "START" | "PAUSE" | "STOP" | "RESUME" | "FINISH";
export interface Person {
  id: string;
  firstName: string;
  lastName: string;
}
export interface CursorPage<T> {
  data: T[];
  nextCursor: string | null;
}
export interface CursorQuery {
  cursor?: string;
  q?: string;
  limit?: number;
  direction?: "asc" | "desc";
}
export interface TaskQuery extends CursorQuery {
  status?: TaskStatus;
  sortBy?: "createdAt" | "updatedAt";
}
export interface HistoryQuery extends CursorQuery {
  actorId?: string;
  sortBy?: "version" | "occurredAt";
}
export interface PickerQuery extends CursorQuery {
  sortBy?: "firstName" | "lastName";
}

export interface TaskCard {
  id: string;
  projectId: string;
  title: string;
  status: TaskStatus;
  assigneeId: string | null;
  assignee: Person | null;
  createdById: string;
  updatedById: string;
  createdAt: string;
  updatedAt: string;
  version: number;
  timerStopped: boolean;
  activeSince: string | null;
  completedAt: string | null;
  accumulatedActiveMs: number;
  activeMs: number;
  asOf: string;
}
export interface DailyBoardTask extends Pick<DailyTask, "activeSince" | "accumulatedActiveMs" | "activeMs" | "asOf"> {
  source: "daily";
  id: string;
  title: string;
  status: DailyStatus;
  user: Person;
  createdAt: string;
  updatedAt: string;
}
export type TaskProject = Pick<Project, "id" | "name" | "status">;
export type WorkspaceTask = BoardTask & { project: TaskProject };
export type BoardTask = DailyBoardTask | (TaskCard & { source: "project" });

export interface TaskDetail extends TaskCard {
  description: string;
  creator: Person;
  updater: Person;
  checklist: {
    id: string;
    title: string;
    position: number;
    completedAt: string | null;
    completedById: string | null;
  }[];
  blockers: Pick<TaskCard, "id" | "status" | "title">[];
}
export type Sampled<T> = T & { sampledAt: number };
export type EventType =
  | "TASK_CREATED"
  | "TASK_EDITED"
  | "ASSIGNEE_CHANGED"
  | "CHECKLIST_ITEM_CHECKED"
  | "CHECKLIST_ITEM_UNCHECKED"
  | "TASK_STARTED"
  | "TASK_PAUSED"
  | "TASK_TIMER_STOPPED"
  | "TASK_RESUMED"
  | "TASK_FINISHED"
  | "BLOCKER_ADDED"
  | "BLOCKER_REMOVED";
export interface Receipt {
  taskId: string;
  version: number;
  actorId: string;
  occurredAt: string;
  eventType: EventType;
}
export interface TaskEvent extends Omit<Receipt, "taskId"> {
  id: string;
  actor: Person;
  summary: string;
  details: Record<string, unknown>;
}
export interface ProjectTaskStats {
  assigned: number;
  finished: number;
  activeMs: number;
}
export type TaskReference = Pick<TaskCard, "id" | "version" | "projectId">;
export interface NewTask {
  title: string;
  description: string;
  checklist: string[];
}

export type BoardCard =
  Sampled<BoardTask>;
export type BoardDrop = {
  to: TaskStatus;
  anchor?: string;
  stopTimer?: boolean;
  side: "before" | "after";
};

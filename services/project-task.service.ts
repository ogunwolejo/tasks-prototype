import axios from "axios";
import { api } from "@/lib/axios";
import type {
  BoardTask,
  WorkspaceTask,
  BoardCard,
  BoardDrop,
  TaskStatus,
  CursorPage,
  CursorQuery,
  HistoryQuery,
  NewTask,
  Person,
  PickerQuery,
  Receipt,
  TaskAction,
  TaskCard,
  TaskDetail,
  TaskEvent,
  TaskQuery,
  TaskReference,
} from "@/types/project-task.types";

const projectPath = (id: string) => "/projects/" + encodeURIComponent(id);
const taskPath = (id: string) => "/project-tasks/" + encodeURIComponent(id);
async function collection<T>(
  url: string,
  query: CursorQuery,
  signal: AbortSignal,
) {
  const params = {
    ...query,
    q: query.q?.trim() || undefined,
    cursor: query.cursor || undefined,
  };
  return (await api.get<CursorPage<T>>(url, { params, signal })).data;
}
async function cards(url: string, query: TaskQuery, signal: AbortSignal) {
  const page = await collection<TaskCard>(url, query, signal);
  const sampledAt = performance.now();
  return { ...page, data: page.data.map((card) => ({ ...card, sampledAt })) };
}
export const projectTasks = {
  async boardEntries(
    id: string,
    query: TaskQuery,
    signal: AbortSignal,
    manual = false,
  ) {
    const page = await collection<BoardTask>(
      projectPath(id) + (manual ? "/board-order" : "/board-tasks"),
      manual
        ? ({ ...query, sortBy: undefined, direction: undefined } as TaskQuery)
        : query,
      signal,
    );
    const sampledAt = performance.now();
    return {
      ...page,
      data: page.data.map(task => ({ ...task, sampledAt })),
    };
  },
  async move(id: string, task: BoardCard, from: TaskStatus, drop: BoardDrop) {
    await api.put(
      projectPath(id) + "/board-order",
      {
        card: task.source + "/" + task.id,
        from,
        ...drop,
        commandId: crypto.randomUUID(),
        ...(task.source === "project"
          ? { expectedVersion: task.version }
          : { expectedUpdatedAt: task.updatedAt }),
      },
      { timeout: 5000 },
    );
  },
  board: (id: string, q: TaskQuery, s: AbortSignal) =>
    cards(projectPath(id) + "/tasks", q, s),
  async workspace(q: TaskQuery, signal: AbortSignal) {
    const page = await collection<WorkspaceTask>("/project-tasks", q, signal);
    const sampledAt = performance.now();
    return { ...page, data: page.data.map(task => ({ ...task, sampledAt })) };
  },
  picker: (id: string, q: PickerQuery, s: AbortSignal) =>
    collection<Person>(projectPath(id) + "/task-assignees", q, s),
  history: (id: string, q: HistoryQuery, s: AbortSignal) =>
    collection<TaskEvent>(taskPath(id) + "/history", q, s),
  async detail(id: string, signal: AbortSignal) {
    const { data } = await api.get<TaskDetail>(taskPath(id), { signal });
    return { ...data, sampledAt: performance.now() };
  },
};

export interface TaskCommand {
  key: string;
  projectId: string;
  taskId: string;
  method: "post" | "patch" | "put" | "delete";
  url: string;
  body: Readonly<Record<string, unknown>>;
}
function versioned(
  task: TaskReference,
  method: TaskCommand["method"],
  suffix: string,
  fields = {},
): TaskCommand {
  return {
    key: task.id,
    taskId: task.id,
    projectId: task.projectId,
    method,
    url: taskPath(task.id) + suffix,
    body: {
      ...fields,
      expectedVersion: task.version,
      commandId: crypto.randomUUID(),
    },
  };
}
export const commands = {
  create(projectId: string, fields: NewTask): TaskCommand {
    const commandId = crypto.randomUUID();
    return {
      key: "create/" + projectId,
      projectId,
      taskId: commandId,
      method: "post",
      url: projectPath(projectId) + "/tasks",
      body: { ...fields, commandId },
    };
  },
  edit: (
    t: TaskReference,
    fields: Partial<Pick<NewTask, "title" | "description">>,
  ) => versioned(t, "patch", "", fields),
  assign: (t: TaskReference, assigneeId: string | null) =>
    versioned(t, "put", "/assignee", { assigneeId }),
  check: (t: TaskReference, id: string, checked: boolean) =>
    versioned(t, "patch", "/checklist/" + encodeURIComponent(id), { checked }),
  transition: (t: TaskReference, action: TaskAction) =>
    versioned(t, "post", "/transitions", { action }),
  dependency: (t: TaskReference, id: string, add: boolean) =>
    versioned(t, add ? "put" : "delete", "/blockers/" + encodeURIComponent(id)),
};
export async function sendCommand(command: TaskCommand, signal: AbortSignal) {
  return (
    await api.request<Receipt>({
      method: command.method,
      url: command.url,
      data: command.body,
      signal,
      timeout: 15000,
    })
  ).data;
}
export const httpStatus = (error: unknown) =>
  axios.isAxiosError(error) ? error.response?.status : undefined;
export function taskProblem(error: unknown) {
  const body = axios.isAxiosError(error) ? error.response?.data : undefined;
  const message = Array.isArray(body?.message)
    ? body.message.join(" ")
    : body?.message;
  if (body?.code === "TASK_BLOCKED")
    return "Complete or remove the unfinished prerequisites before starting or resuming.";
  if (message === "STALE_TASK_VERSION")
    return "A teammate updated this task. Review the latest version before applying your change again.";
  if (message === "CHECKLIST_INCOMPLETE")
    return "Complete every checklist item to finish this task.";
  if (httpStatus(error) === 404)
    return "This resource is unavailable or you no longer have access.";
  return typeof message === "string"
    ? message
    : error instanceof Error
      ? error.message
      : "The request could not be completed.";
}

import { QueryClient, type InfiniteData } from "@tanstack/react-query";
import axios from "axios";
import type { EventType, TaskDetail } from "@/types/project-task.types";
import { useUserStore } from "@/stores/useUserStore";
import { authApi } from "./auth.service";
import {
  httpStatus,
  projectTasks,
  sendCommand,
  type TaskCommand,
} from "./project-task.service";

interface Entry {
  command: TaskCommand;
  uncertain: boolean;
}
export class SessionCommands {
  readonly queries = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5000,
        gcTime: 120000,
        refetchOnReconnect: "always",
        refetchOnWindowFocus: "always",
        retry: (count, error) =>
          count < 1 &&
          !axios.isCancel(error) &&
          (httpStatus(error) ?? 500) >= 500,
      },
    },
  });
  private pending = new Map<string, Entry>();
  private listeners = new Set<() => void>();
  private controller = new AbortController();
  constructor(readonly actor: string) {}
  subscribe = (cb: () => void) => {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  };
  snapshot = () => this.pending;
  private update(key: string, entry?: Entry) {
    this.pending = new Map(this.pending);
    if (entry) this.pending.set(key, entry);
    else this.pending.delete(key);
    this.listeners.forEach((cb) => cb());
  }
  reset() {
    this.controller.abort();
    this.controller = new AbortController();
    this.pending = new Map();
    this.queries.clear();
    this.listeners.forEach((cb) => cb());
  }
  async reconcile(
    c: TaskCommand,
    sessionSignal: AbortSignal,
    eventType?: EventType,
  ) {
    const key = ["task-detail", c.taskId];
    await this.queries.cancelQueries({ queryKey: key });
    await this.queries.invalidateQueries({
      queryKey: key,
      refetchType: "none",
    });
    sessionSignal.throwIfAborted();
    const recheckAccess = !eventType;
    const metricsChanged =
      eventType &&
      [
        "ASSIGNEE_CHANGED",
        "TASK_STARTED",
        "TASK_PAUSED",
        "TASK_TIMER_STOPPED",
        "TASK_RESUMED",
        "TASK_FINISHED",
      ].includes(eventType);
    const relevant = (q: { queryKey: readonly unknown[] }) => {
      const [type, id] = q.queryKey;
      return (
        (metricsChanged &&
          (type === "project-summary" || type === "latest-full-report")) ||
        type === "task-inbox" ||
        (eventType === "TASK_FINISHED" &&
          type === "task-detail" &&
          !!this.queries
            .getQueryData<TaskDetail>(q.queryKey)
            ?.blockers.some((b) => b.id === c.taskId)) ||
        (recheckAccess && type === "project-context" && id === c.projectId) ||
        (recheckAccess && type === "inactive-users") ||
        (type === "task-board" && id === c.projectId) ||
        (recheckAccess && type === "task-picker" && id === c.projectId) ||
        (type === "task-history" && id === c.taskId)
      );
    };
    await this.queries.cancelQueries({ predicate: relevant });
    sessionSignal.throwIfAborted();
    this.queries.setQueriesData<InfiniteData<unknown>>(
      {
        predicate: (q) =>
          relevant(q) &&
          ["task-board", "task-picker", "task-history"].includes(
            String(q.queryKey[0]),
          ),
      },
      (data) =>
        data && data.pages.length > 1
          ? {
              pages: data.pages.slice(0, 1),
              pageParams: data.pageParams.slice(0, 1),
            }
          : data,
    );
    await Promise.allSettled([
      this.queries.fetchQuery({
        queryKey: key,
        queryFn: ({ signal }) => projectTasks.detail(c.taskId, signal),
      }),
      this.queries.invalidateQueries({ predicate: relevant }),
    ]);
  }
  async execute(command: TaskCommand, retry = false) {
    const previous = this.pending.get(command.key);
    if (
      previous &&
      !(retry && previous.command === command && previous.uncertain)
    )
      throw Error("Resolve the pending change first.");
    const signal = this.controller.signal;
    const ensureIdentity = () => {
      if (signal.aborted || useUserStore.getState().user?.id !== this.actor)
        throw new DOMException("Session changed", "AbortError");
    };
    ensureIdentity();
    this.update(command.key, { command, uncertain: false });
    for (let attempt = 0; ; attempt++) {
      try {
        ensureIdentity();
        const receipt = await sendCommand(command, signal);
        ensureIdentity();
        await this.reconcile(command, signal, receipt.eventType);
        ensureIdentity();
        this.update(command.key);
        return receipt;
      } catch (err) {
        ensureIdentity();
        const status = httpStatus(err);
        if (axios.isAxiosError(err) && (!status || status === 503)) {
          if (attempt < 2) {
            await new Promise((resolve) =>
              setTimeout(resolve, 300 * 2 ** attempt),
            );
            continue;
          }
          this.update(command.key, { command, uncertain: true });
          throw Error(
            "Delivery is unconfirmed. Retry the pending change to verify the outcome.",
          );
        }
        try {
          if (status === 403) {
            const profile = await authApi.getProfile(signal).catch(() => null);
            ensureIdentity();
            if (profile) useUserStore.getState().setUser(profile);
            ensureIdentity();
          }
          if (
            [400, 403, 404, 409].includes(status ?? 0) &&
            (command.key === command.taskId || status !== 400)
          )
            await this.reconcile(command, signal);
        } finally {
          if (!signal.aborted) this.update(command.key);
        }
        throw err;
      }
    }
  }
}

"use client";

import { useEffect, useMemo, useState } from "react";
import {
  useInfiniteQuery,
  useQuery,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";
import { projectApi } from "@/services/project.service";
import { authApi } from "@/services/auth.service";
import { projectTasks, httpStatus } from "@/services/project-task.service";
import type {
  CursorPage,
  HistoryQuery,
  TaskQuery,
} from "@/types/project-task.types";

export function useSearchText(value: string) {
  const [term, setTerm] = useState(value.trim());
  useEffect(() => {
    const timer = window.setTimeout(() => setTerm(value.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [value]);
  return term || undefined;
}
function usePages<T extends { id: string; source?: string }>(
  key: readonly unknown[],
  load: (
    cursor: string | undefined,
    signal: AbortSignal,
  ) => Promise<CursorPage<T>>,
  enabled = true,
) {
  const client = useQueryClient();
  const result = useInfiniteQuery({
    queryKey: key,
    enabled,
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam, signal }) => load(pageParam, signal),
    getNextPageParam: (page) => page.nextCursor ?? undefined,
  });
  const rows = useMemo(() => {
    const byId = new Map<string, T>();
    for (const page of result.data?.pages ?? [])
      for (const row of page.data)
        byId.set(row.source ? row.source + "/" + row.id : row.id, row);
    return Array.from(byId.values());
  }, [result.data]);
  async function more() {
    if (!result.hasNextPage || result.isFetching) return;
    const next = await result.fetchNextPage({ cancelRefetch: false });
    if (httpStatus(next.error) === 400) {
      client.setQueryData<InfiniteData<CursorPage<T>>>(
        key,
        (data) =>
          data && { pages: data.pages.slice(0, 1), pageParams: [undefined] },
      );
      await result.refetch();
    }
  }
  return { ...result, rows, more };
}
export const useBoard = (id: string, q: TaskQuery) =>
  usePages(["task-board", id, q], (cursor, signal) =>
    projectTasks.board(id, { ...q, cursor }, signal),
  );
export const useBoardEntries = (id: string, q: TaskQuery, manual = false) =>
  usePages(["task-board", id, "entries", manual, q], (cursor, signal) =>
    projectTasks.boardEntries(id, { ...q, cursor }, signal, manual),
  );
export const useWorkspaceTasks = (query: TaskQuery, enabled: boolean) =>
  useQuery({
    queryKey: ["task-inbox", query],
    enabled,
    queryFn: ({ signal }) => projectTasks.workspace(query, signal),
  });
export const useHistory = (id: string, q: HistoryQuery) =>
  usePages(["task-history", id, q], (cursor, s) =>
    projectTasks.history(id, { ...q, cursor }, s),
  );
export function usePicker(id: string, input: string) {
  const q = input.trim() || undefined;
  const debounced = useSearchText(input);
  const ready = q === debounced;
  const page = usePages(
    ["task-picker", id, q],
    (cursor, signal) =>
      projectTasks.picker(
        id,
        { q, cursor, direction: "asc", sortBy: "lastName" },
        signal,
      ),
    ready,
  );
  return { ...page, ready };
}
export const useDetail = (id: string) =>
  useQuery({
    queryKey: ["task-detail", id],
    queryFn: ({ signal }) => projectTasks.detail(id, signal),
  });
export const useProjectContext = (id: string) =>
  useQuery({
    queryKey: ["project-context", id],
    queryFn: ({ signal }) => projectApi.getById(id, signal),
  });

export function useInactiveAssignees(enabled: boolean) {
  const query = useQuery({
    queryKey: ["inactive-users"],
    enabled,
    queryFn: async ({ signal }) => {
      const users = await authApi.getAllUsers(signal);
      return new Set<string>(
        users.filter((u) => u.status === "INACTIVE").map((u) => u.id),
      );
    },
  });
  return query.isError ? undefined : query.data;
}

export function useInvalidateProjectAccess(id: string) {
  const client = useQueryClient();
  return () =>
    Promise.all([
      client.invalidateQueries({ queryKey: ["project-context", id] }),
      client.invalidateQueries({ queryKey: ["task-picker", id] }),
      client.invalidateQueries({ queryKey: ["available-project-members", id] }),
      client.invalidateQueries({ queryKey: ["workspace-projects"] }),
      client.invalidateQueries({ queryKey: ["task-inbox"] }),
    ]);
}

export function useWorkspaceProjects() {
  return useInfiniteQuery({
    queryKey: ["workspace-projects"],
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) =>
      projectApi.getAll(pageParam, 30, signal),
    getNextPageParam: ({ meta }) =>
      meta.page < meta.totalPages ? meta.page + 1 : undefined,
  });
}

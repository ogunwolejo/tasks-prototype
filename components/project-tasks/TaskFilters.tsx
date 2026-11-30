"use client";
import {
  taskStatuses,
  type TaskStatus,
  type TaskQuery,
} from "@/types/project-task.types";
import { statusLabels } from "@/lib/project-tasks";
import { SearchBox, selectStyle } from "./TaskUI";
export function TaskFilters({
  search,
  searchLabel = "Search tasks",
  onSearch,
  status,
  onStatus,
  sort,
  onSort,
  direction,
  manual,
  onManual,
}: {
  search: string;
  searchLabel?: string;
  onSearch: (v: string) => void;
  status: TaskStatus | "";
  onStatus: (v: TaskStatus | "") => void;
  sort: TaskQuery["sortBy"];
  manual?: boolean;
  onManual?: () => void;
  direction?: "asc" | "desc";
  onSort: (v: "createdAt" | "updatedAt", direction?: "asc" | "desc") => void;
}) {
  return (
    <>
      <SearchBox label={searchLabel} value={search} onChange={onSearch} />
      <select
        className={selectStyle}
        aria-label="Filter by status"
        value={status}
        onChange={(e) => onStatus(e.target.value as TaskStatus | "")}
      >
        <option value="">All statuses</option>
        {taskStatuses.map((s) => (
          <option key={s} value={s}>
            {statusLabels[s]}
          </option>
        ))}
      </select>
      <select
        className={selectStyle}
        aria-label="Sort tasks"
        value={manual ? "manual" : direction === "asc" ? sort + "-asc" : sort}
        onChange={(e) =>
          e.target.value === "manual"
            ? onManual?.()
            : onSort(
                e.target.value.startsWith("createdAt")
                  ? "createdAt"
                  : "updatedAt",
                e.target.value.endsWith("-asc") ? "asc" : "desc",
              )
        }
      >
        {onManual && <option value="manual">Board order</option>}
        <option value="updatedAt">Recently updated</option>
        <option value="createdAt">Newest created</option>
        {direction && (
          <option value="updatedAt-asc">Least recently updated</option>
        )}
        {direction && <option value="createdAt-asc">Oldest created</option>}
      </select>
    </>
  );
}

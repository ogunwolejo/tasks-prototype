"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useWorkspaceProjects } from "@/hooks/useProjectTasks";
import { authApi } from "@/services/auth.service";
import { summaryApi } from "@/services/summary.service";
import { useUserStore } from "@/stores/useUserStore";
import { ProjectTaskMetrics } from "@/components/project-tasks/ProjectTaskMetrics";
import {
  heading,
  panel,
  ReadState,
  selectStyle,
  TaskButton,
} from "@/components/project-tasks/TaskUI";
import type { SummaryParams } from "@/types/summary.types";

export default function TaskSummaryPage() {
  const actor = useUserStore((s) => s.user?.id);
  const [filters, setFilters] = useState<SummaryParams>({});
  const projects = useWorkspaceProjects();
  const users = useQuery({
    queryKey: ["summary-users"],
    queryFn: ({ signal }) => authApi.getAllUsers(signal),
  });
  const summary = useQuery({
    queryKey: ["project-summary", filters],
    queryFn: ({ signal }) =>
      summaryApi.getSummary({ ...filters, limit: 1 }, signal),
  });
  return (
    <div className="space-y-5">
      <h1 className={heading}>Task summary</h1>
      <form
        className={panel}
        onSubmit={(e) => {
          e.preventDefault();
          const values = new FormData(e.currentTarget);
          const startDate = String(values.get("start") || "");
          const endDate = String(values.get("end") || "");
          if (startDate && endDate && startDate > endDate) {
            const end = e.currentTarget.elements.namedItem(
              "end",
            ) as HTMLInputElement;
            end.setCustomValidity(
              "Choose an end date on or after the start date.",
            );
            end.reportValidity();
            return;
          }
          setFilters({
            userIds: values.getAll("users").map(String),
            projectIds: values.getAll("projects").map(String),
            startDate: startDate || undefined,
            endDate: endDate || undefined,
          });
        }}
        onChange={(e) => {
          const end = e.currentTarget.elements.namedItem(
            "end",
          ) as HTMLInputElement;
          end.setCustomValidity("");
        }}
        onReset={(e) => {
          const end = e.currentTarget.elements.namedItem(
            "end",
          ) as HTMLInputElement;
          end.setCustomValidity("");
          setFilters({});
        }}
      >
        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-3 text-lg font-medium">
            Filter project activity
          </legend>
          <label className="grid gap-1 text-sm">
            People
            <select
              multiple
              name="users"
              className={selectStyle + " h-24 py-2"}
            >
              {users.data?.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.firstName} {user.lastName}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm">
            Projects
            <select
              multiple
              name="projects"
              className={selectStyle + " h-24 py-2"}
            >
              {projects.data?.pages
                .flatMap((page) => page.data)
                .filter((p) => p.ownerId === actor)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm">
            Start date
            <input className={selectStyle} type="date" name="start" />
          </label>
          <label className="grid gap-1 text-sm">
            End date
            <input className={selectStyle} type="date" name="end" />
          </label>
        </fieldset>
        <ReadState
          pending={users.isPending}
          error={users.error}
          retry={users.refetch}
        />
        <ReadState
          pending={projects.isPending}
          error={projects.error}
          retry={projects.refetch}
        />
        {projects.hasNextPage && (
          <TaskButton
            type="button"
            disabled={projects.isFetching}
            onClick={() =>
              void projects.fetchNextPage({ cancelRefetch: false })
            }
          >
            Load more projects
          </TaskButton>
        )}
        <p className="mt-3 text-sm text-muted-foreground">
          Leave filters empty to include all activity in the projects you own.
        </p>
        <div className="mt-4 flex gap-2">
          <TaskButton primary type="submit">
            Apply filters
          </TaskButton>
          <TaskButton type="reset">Reset</TaskButton>
        </div>
      </form>
      <ReadState
        pending={summary.isPending}
        error={summary.error}
        retry={summary.refetch}
      />
      {summary.data && (
        <ProjectTaskMetrics stats={summary.data.projectTaskStats} />
      )}
    </div>
  );
}

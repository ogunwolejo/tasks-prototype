"use client";

import Link from "next/link";
import { ArrowUpRight, Columns3 } from "lucide-react";
import { useWorkspaceProjects } from "@/hooks/useProjectTasks";
import { boardUrl } from "@/lib/project-tasks";
import { useUserStore } from "@/stores/useUserStore";
import { ProjectArchive } from "@/components/project-tasks/ProjectArchive";
import {
  More,
  ReadState,
  heading,
  panel,
  sectionHeading,
} from "@/components/project-tasks/TaskUI";

export default function ProjectBoardsPage() {
  const actor = useUserStore((s) => s.user?.id);
  const query = useWorkspaceProjects();
  const projects =
    query.data?.pages
      .flatMap((page) => page.data)
      .filter(
        (project) =>
          project.ownerId === actor ||
          project.members?.some((member) => member.userId === actor),
      ) ?? [];

  return (
    <div className="space-y-5">
      <h1 className={heading}>Project boards</h1>
      <ReadState
        pending={query.isPending}
        error={query.error}
        retry={query.refetch}
      />
      {query.isSuccess && !projects.length && (
        <p className={panel}>
          {query.hasNextPage
            ? "No boards in these results. Load more projects to continue."
            : "You have no active project boards."}
        </p>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {projects.map((project) => (
          <article key={project.id} className={panel}>
            <Link
              href={boardUrl(project.id)}
              className="group flex items-center gap-3 rounded-xl focus-visible:outline-primary-foreground"
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
                <Columns3 size={20} />
              </span>
              <h2 className={sectionHeading}>{project.name}</h2>
              <ArrowUpRight
                aria-hidden
                size={18}
                className="ml-auto shrink-0 text-muted-foreground group-hover:text-foreground"
              />
            </Link>
            {project.description && (
              <p className="mt-3 line-clamp-3 text-sm text-muted-foreground">
                {project.description}
              </p>
            )}
            {project.ownerId === actor && (
              <div className="mt-4">
                <ProjectArchive
                  id={project.id}
                  name={project.name}
                />
              </div>
            )}
          </article>
        ))}
      </div>
      <More
        available={query.hasNextPage}
        loading={query.isFetching}
        onClick={() => void query.fetchNextPage({ cancelRefetch: false })}
      />
    </div>
  );
}

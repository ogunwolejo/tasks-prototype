"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useUserStore } from "@/stores/useUserStore";
import {
  useInvalidateProjectAccess,
  useProjectContext,
  useSearchText,
} from "@/hooks/useProjectTasks";
import { projectApi } from "@/services/project.service";
import { httpStatus, taskProblem } from "@/services/project-task.service";
import { boardUrl } from "@/lib/project-tasks";
import { ProjectArchive } from "./ProjectArchive";
import {
  heading,
  Notice,
  panel,
  ProjectCrumb,
  ProjectNav,
  ReadState,
  SearchBox,
  sectionHeading,
  selectStyle,
  TaskButton,
  TaskDialog,
} from "./TaskUI";

function AddMember({ id, onClose }: { id: string; onClose: () => void }) {
  const [input, setInput] = useState("");
  const term = useSearchText(input) ?? "";
  const [userId, setUserId] = useState("");
  const [role, setRole] = useState("");
  const invalidate = useInvalidateProjectAccess(id);
  const candidates = useQuery({
    queryKey: ["available-project-members", id, term],
    queryFn: ({ signal }) => projectApi.searchUsers(term, id, signal),
  });
  const roles = useQuery({
    queryKey: ["project-technical-roles"],
    queryFn: ({ signal }) => projectApi.getTechnicalRoles(signal),
  });
  const add = useMutation({
    mutationFn: () =>
      projectApi.addMember(id, { userId, technicalRoleId: role || undefined }),
    onSuccess: async () => {
      await invalidate();
      toast.success("Member added");
      onClose();
    },
  });
  return (
    <TaskDialog
      title="Add member"
      description="Choose a person to give access to this project."
      onClose={() => {
        if (!add.isPending) onClose();
      }}
    >
      <SearchBox
        label="Search people"
        value={input}
        onChange={(value) => {
          setInput(value);
          setUserId("");
        }}
      />
      <ReadState
        pending={candidates.isPending}
        error={candidates.error}
        retry={candidates.refetch}
      />
      <label className="grid gap-1 text-sm">
        Member
        <select
          className={selectStyle}
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
        >
          <option value="">Choose a person</option>
          {candidates.data?.map((u) => (
            <option value={u.id} key={u.id}>
              {u.firstName} {u.lastName} · {u.email}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 text-sm">
        Technical role
        <select
          className={selectStyle}
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="">No technical role</option>
          {roles.data?.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </label>
      <ReadState pending={false} error={roles.error} retry={roles.refetch} />
      {add.error && <Notice>{taskProblem(add.error)}</Notice>}
      <TaskButton
        primary
        disabled={!userId || add.isPending}
        onClick={() => add.mutate()}
      >
        Add member
      </TaskButton>
    </TaskDialog>
  );
}

export function ProjectBoardSettings({ id }: { id: string }) {
  const router = useRouter();
  const actor = useUserStore((s) => s.user?.id);
  const context = useProjectContext(id);
  const invalidate = useInvalidateProjectAccess(id);
  const [adding, setAdding] = useState(false);
  const [blocked, setBlocked] = useState("");
  const remove = useMutation({
    mutationFn: (userId: string) => projectApi.removeMember(id, userId),
    onSuccess: async () => {
      await invalidate();
      toast.success("Member removed");
    },
    onError: (e, userId) => {
      if (httpStatus(e) === 409) setBlocked(userId);
      else toast.error(taskProblem(e));
    },
  });
  const project = context.data;
  if (context.error || !project)
    return (
      <ReadState
        pending={context.isPending}
        error={context.error}
        retry={context.refetch}
      />
    );
  const owner = actor === project.ownerId;
  if (!owner && !project.members.some((m) => m.userId === actor))
    return (
      <Notice>Project membership is required to view these settings.</Notice>
    );
  return (
    <div className="space-y-5">
      <ProjectCrumb name={project.name} id={id} />
      <h1 className={heading}>{project.name}</h1>
      <ProjectNav id={id} active="settings" />
      <section id="members" className={panel}>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className={sectionHeading}>Members</h2>
          {owner && project.status === "ACTIVE" && (
            <TaskButton onClick={() => setAdding(true)}>Add member</TaskButton>
          )}
        </div>
        <ul className="divide-y divide-border">
          {project.members.map(({ userId, user }) => (
            <li
              key={userId}
              className="flex flex-wrap items-center justify-between gap-3 py-3"
            >
              <div>
                <p className="font-medium">
                  {user.firstName} {user.lastName}
                </p>
                <p className="break-all text-sm text-muted-foreground">
                  {user.email}
                </p>
              </div>
              {owner &&
                project.status === "ACTIVE" &&
                userId !== project.ownerId && (
                  <TaskButton
                    aria-label={`Remove ${user.firstName} ${user.lastName} from project`}
                    disabled={remove.isPending}
                    onClick={() => remove.mutate(userId)}
                  >
                    Remove
                  </TaskButton>
                )}
            </li>
          ))}
        </ul>
        {!project.members.length && (
          <p className="text-sm text-muted-foreground">
            No project members yet.
          </p>
        )}
      </section>
      {owner && project.status === "ACTIVE" && (
        <section className={panel}>
          <h2 className={sectionHeading}>Project settings</h2>
          <div className="mt-3">
            <ProjectArchive
              id={id}
              name={project.name}
              fromSettings
              onArchived={() => router.push(boardUrl(id))}
            />
          </div>
        </section>
      )}
      {adding && <AddMember id={id} onClose={() => setAdding(false)} />}
      {blocked && (
        <TaskDialog
          title="Member has unfinished assignments"
          description="Transfer or clear this member’s unfinished tasks before removal. Pause any running work first."
          onClose={() => setBlocked("")}
        >
          <TaskButton primary asChild>
            <Link
              href={boardUrl(id) + "?member=" + encodeURIComponent(blocked)}
            >
              Review assignments
            </Link>
          </TaskButton>
        </TaskDialog>
      )}
    </div>
  );
}

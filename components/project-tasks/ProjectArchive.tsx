"use client";
import { useState } from "react";
import Link from "next/link";
import { useInvalidateProjectAccess } from "@/hooks/useProjectTasks";
import { Archive } from "lucide-react";
import { toast } from "sonner";
import { projectApi } from "@/services/project.service";
import { httpStatus, taskProblem } from "@/services/project-task.service";
import { boardUrl } from "@/lib/project-tasks";
import { Notice, TaskButton, TaskDialog } from "./TaskUI";

export function ProjectArchive({
  id,
  name,
  fromSettings = false,
  onArchived,
}: {
  id: string;
  name: string;
  fromSettings?: boolean;
  onArchived?: () => void;
}) {
  const invalidate = useInvalidateProjectAccess(id);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [running, setRunning] = useState(false);
  async function archive() {
    if (busy) return;
    setBusy(true);
    setError("");
    setRunning(false);
    try {
      if (fromSettings) await projectApi.update(id, { status: "ARCHIVED" });
      else await projectApi.remove(id);
      await invalidate();
      setOpen(false);
      toast.success("Project archived");
      onArchived?.();
    } catch (e) {
      setError(taskProblem(e));
      setRunning(httpStatus(e) === 409);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <TaskButton
        type="button"
        size="sm"
        onClick={() => {
          setError("");
          setRunning(false);
          setOpen(true);
        }}
      >
        <Archive />
        Archive project
      </TaskButton>
      {open && (
        <TaskDialog
          title={"Archive " + name + "?"}
          description="Members can still read archived project tasks. New changes require an active project."
          onClose={() => {
            if (!busy) setOpen(false);
          }}
        >
          {error && (
            <Notice>
              {error}{" "}
              {running && (
                <Link
                  className="underline"
                  href={boardUrl(id) + "?status=IN_PROGRESS"}
                >
                  Review running tasks
                </Link>
              )}
            </Notice>
          )}
          <div className="flex justify-end gap-2">
            <TaskButton disabled={busy} onClick={() => setOpen(false)}>
              Cancel
            </TaskButton>
            <TaskButton primary disabled={busy} onClick={archive}>
              Archive project
            </TaskButton>
          </div>
        </TaskDialog>
      )}
    </>
  );
}

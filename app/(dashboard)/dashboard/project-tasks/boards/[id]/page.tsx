import { TaskBoard } from "@/components/project-tasks/TaskBoard";
import { taskStatuses } from "@/types/project-task.types";

export default async function ProjectTasksPage({
  params,
  searchParams,
}: PageProps<"/dashboard/project-tasks/boards/[id]">) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  return (
    <TaskBoard
      id={id}
      status={taskStatuses.find((s) => s === query.status)}
      member={typeof query.member === "string" ? query.member : undefined}
    />
  );
}

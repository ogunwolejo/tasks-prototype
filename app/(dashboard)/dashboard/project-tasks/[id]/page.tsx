import { TaskDetailView } from "@/components/project-tasks/TaskDetailView";
export default async function ProjectTaskPage({
  params,
}: PageProps<"/dashboard/project-tasks/[id]">) {
  const { id } = await params;
  return <TaskDetailView id={id} />;
}

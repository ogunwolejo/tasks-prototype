import { WorkspaceTaskList } from "@/components/project-tasks/WorkspaceTaskList";

export default async function TaskSearchPage({
  searchParams,
}: PageProps<"/dashboard/project-tasks/search">) {
  const { q } = await searchParams;
  const initial = typeof q === "string" ? q : "";
  return (
    <WorkspaceTaskList view="search" key={initial} initialQuery={initial} />
  );
}

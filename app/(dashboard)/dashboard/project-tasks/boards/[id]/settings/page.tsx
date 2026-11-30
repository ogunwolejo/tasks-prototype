import { ProjectBoardSettings } from "@/components/project-tasks/ProjectBoardSettings";

export default async function SettingsPage({
  params,
}: PageProps<"/dashboard/project-tasks/boards/[id]/settings">) {
  const { id } = await params;
  return <ProjectBoardSettings key={id} id={id} />;
}

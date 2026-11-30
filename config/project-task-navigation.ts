export const taskWorkspace = "/dashboard/project-tasks";

export const taskPages = [
  {
    path: taskWorkspace + "/boards",
    label: "Project boards",
    ownerOnly: false,
  },
  { path: taskWorkspace, label: "My project tasks", ownerOnly: false },
  { path: taskWorkspace + "/search", label: "Task search", ownerOnly: false },
  {
    path: taskWorkspace + "/reports",
    label: "Weekly reports",
    ownerOnly: false,
  },
  { path: taskWorkspace + "/summary", label: "Task summary", ownerOnly: true },
] as const;

export function activeTaskPage(path: string) {
  if (path !== taskWorkspace && !path.startsWith(taskWorkspace + "/")) return;
  return (
    taskPages.find((page) => page.path === path) ??
    (path.startsWith(taskWorkspace + "/boards/") ? taskPages[0] : undefined)
  );
}

export function taskPageTitle(path: string) {
  if (path === taskWorkspace || path.startsWith(taskWorkspace + "/"))
    return activeTaskPage(path)?.label ?? "Task details";
}

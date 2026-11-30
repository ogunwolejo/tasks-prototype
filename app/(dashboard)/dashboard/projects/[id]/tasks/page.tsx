import { redirect } from "next/navigation";
import { boardUrl } from "@/lib/project-tasks";

export default async function PreviousBoardPage({
  params,
  searchParams,
}: PageProps<"/dashboard/projects/[id]/tasks">) {
  const [{ id }, filters] = await Promise.all([params, searchParams]);
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (typeof value === "string") query.set(key, value);
    else value?.forEach((item) => query.append(key, item));
  }
  redirect(boardUrl(id) + (query.size ? "?" + query.toString() : ""));
}

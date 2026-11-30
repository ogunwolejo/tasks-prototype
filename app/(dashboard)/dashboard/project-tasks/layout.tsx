"use client";

import type { ReactNode } from "react";
import { useUserStore } from "@/stores/useUserStore";
import { TaskSession } from "@/components/project-tasks/TaskSession";

export default function ProjectTaskLayout({
  children,
}: {
  children: ReactNode;
}) {
  const actor = useUserStore((state) => state.user?.id);
  return actor ? (
    <TaskSession key={actor} actor={actor}>
      {children}
    </TaskSession>
  ) : null;
}

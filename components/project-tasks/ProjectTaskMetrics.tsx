import { formatDuration } from "@/lib/project-tasks";
import type { ProjectTaskStats } from "@/types/project-task.types";

export function ProjectTaskMetrics({ stats }: { stats?: ProjectTaskStats }) {
  return (
    <section
      aria-label="Project task metrics"
      className="mb-5 rounded-[var(--radius)] border border-white/80 bg-white/65 p-4 text-foreground"
    >
      <h3 className="mb-3 text-xl font-[530]">Project tasks</h3>
      {stats ? (
        <dl className="grid gap-2 sm:grid-cols-3">
          {(
            [
              ["Assigned", stats.assigned],
              ["Finished", stats.finished],
              ["Active time", formatDuration(stats.activeMs)],
            ] as const
          ).map(([label, value]) => (
            <div
              key={label}
              className="rounded-xl border border-border bg-white px-4 py-3"
            >
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="text-2xl font-[550] tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="text-sm text-muted-foreground">
          Project task metrics are unavailable for this snapshot.
        </p>
      )}
    </section>
  );
}

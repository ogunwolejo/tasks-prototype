"use client";

import {
  type ComponentProps,
  type ReactNode,
} from "react";
import Link from "next/link";
import {
  AlertCircle,
  Circle,
  CircleDot,
  CirclePause,
  CircleCheck,
  ChevronRight,
  Loader2,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  boardUrl,
  fullName,
  statusLabels,
} from "@/lib/project-tasks";
import { taskProblem } from "@/services/project-task.service";
import { cn } from "@/lib/utils";
import type {
  Person,
  TaskStatus,
} from "@/types/project-task.types";

export const panel =
  "min-w-0 rounded-[var(--radius)] border border-white/80 bg-white/70 p-4 shadow-sm sm:p-5";
export const heading =
  "text-[clamp(1.8rem,3.3vw,3rem)] leading-[1.1] font-[550] tracking-[-.04em] text-foreground";
export const sectionHeading =
  "text-[1.3rem] leading-tight font-[530] text-foreground";
export const selectStyle =
  "h-10 max-w-full rounded-xl border border-input bg-white px-3 text-sm focus-visible:outline-2 focus-visible:outline-primary-foreground";
export function TaskButton({
  className,
  primary,
  ...props
}: ComponentProps<typeof Button> & { primary?: boolean }) {
  return (
    <Button
      variant="outline"
      className={cn(
        "h-10 bg-white text-foreground focus-visible:ring-primary-foreground/70",
        primary && "gradient-button border-primary-foreground/20 font-[550]",
        className,
      )}
      {...props}
    />
  );
}
export function ProjectNav({
  id,
  active,
}: {
  id: string;
  active: "settings" | "board";
}) {
  return (
    <nav
      aria-label="Project views"
      className="flex flex-wrap gap-1 border-b border-border pb-2 text-sm font-medium"
    >
      {(
        [
          ["Task board", boardUrl(id), "board"],
          ["Members & settings", boardUrl(id) + "/settings", "settings"],
        ] as const
      ).map(([label, url, key]) => (
        <Link
          key={key}
          href={url}
          aria-current={active === key ? "page" : undefined}
          className={cn(
            "rounded-xl px-4 py-2 hover:bg-white",
            active === key && "bg-primary text-primary-foreground",
          )}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
export function ProjectCrumb({ name, id }: { name: string; id: string }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex items-center gap-2 text-sm text-muted-foreground"
    >
      <Link href="/dashboard/project-tasks/boards">Project boards</Link>
      <ChevronRight size={14} />
      <Link href={boardUrl(id)}>{name}</Link>
    </nav>
  );
}
const shades: Record<TaskStatus, string> = {
  TODO: "bg-slate-100 text-slate-700",
  IN_PROGRESS: "bg-indigo-100 text-indigo-800",
  PAUSED: "bg-amber-100 text-amber-900",
  DONE: "bg-emerald-100 text-emerald-900",
};
export function Status({
  status,
  label,
}: {
  status: TaskStatus;
  label?: string;
}) {
  const Icon = {
    TODO: Circle,
    IN_PROGRESS: CircleDot,
    PAUSED: CirclePause,
    DONE: CircleCheck,
  }[status];
  return (
    <span
      className={cn(
        "inline-flex w-fit shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
        shades[status],
      )}
    >
      <Icon aria-hidden size={14} strokeWidth={2.3} />{" "}
      {label ?? statusLabels[status]}
    </span>
  );
}
export function AvatarName({ person }: { person: Person | null }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-2 text-sm">
      <span
        aria-hidden
        className="grid size-7 shrink-0 place-items-center rounded-full bg-secondary text-xs font-medium text-secondary-foreground"
      >
        {person ? person.firstName[0] + person.lastName[0] : "–"}
      </span>
      <span className="truncate">{fullName(person)}</span>
    </span>
  );
}
export function SearchBox({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (s: string) => void;
}) {
  return (
    <label className="relative block min-w-0">
      <Search
        aria-hidden
        size={16}
        className="absolute top-3 left-3 text-muted-foreground"
      />
      <Input
        aria-label={label}
        placeholder={label}
        maxLength={120}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 rounded-xl bg-white pl-9"
      />
    </label>
  );
}
export function Notice({ children }: { children: ReactNode }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950"
    >
      <AlertCircle size={16} className="mt-0.5 shrink-0" />
      <div>{children}</div>
    </div>
  );
}
export function ReadState({
  error,
  pending,
  retry,
}: {
  error: unknown;
  pending: boolean;
  retry: () => void;
}) {
  if (error)
    return (
      <Notice>
        {taskProblem(error)}{" "}
        <button className="underline" onClick={retry}>
          Retry
        </button>
      </Notice>
    );
  if (pending)
    return (
      <p
        role="status"
        className="flex items-center gap-2 py-4 text-sm text-muted-foreground"
      >
        <Loader2 size={16} className="animate-spin" />
        Loading…
      </p>
    );
  return null;
}
export function More({
  available,
  loading,
  onClick,
}: {
  available: boolean;
  loading: boolean;
  onClick: () => void;
}) {
  return available ? (
    <TaskButton className="mt-3 w-full" disabled={loading} onClick={onClick}>
      {loading ? "Loading…" : "Load more"}
    </TaskButton>
  ) : null;
}
export function TaskDialog({
  title,
  description,
  onClose,
  children,
}: {
  title: string;
  description: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[88dvh] overflow-y-auto rounded-2xl bg-white text-foreground sm:max-w-lg">
        <div className="pr-7">
          <DialogTitle className={sectionHeading}>{title}</DialogTitle>
          <DialogDescription className="mt-1">{description}</DialogDescription>
        </div>
        {children}
      </DialogContent>
    </Dialog>
  );
}

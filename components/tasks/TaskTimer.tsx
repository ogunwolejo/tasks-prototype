"use client";

import { useSyncExternalStore } from "react";
import { Clock3, Pause, Play, Square, Timer } from "lucide-react";
import { formatDuration } from "@/lib/project-tasks";

type TaskTime = { status: string; timerStopped?: boolean; activeMs: number | null; sampledAt: number };
const listeners = new Set<() => void>();
let clock = 0;
let interval: ReturnType<typeof setInterval> | undefined;
function subscribeClock(cb: () => void) {
  listeners.add(cb);
  if (!interval) {
    clock = performance.now();
    interval = setInterval(() => {
      if (!document.hidden) {
        clock = performance.now();
        listeners.forEach((f) => f());
      }
    }, 1000);
  }
  return () => {
    listeners.delete(cb);
    if (!listeners.size) {
      clearInterval(interval);
      interval = undefined;
    }
  };
}
const now = () => clock;
const zero = () => 0;
function RunningTime({ activeMs, sampledAt }: { activeMs: number; sampledAt: number }) {
  const stamp = useSyncExternalStore(subscribeClock, now, zero);
  return <>{formatDuration(activeMs + Math.max(0, stamp - sampledAt))}</>;
}

type TimerProps = {
  task: TaskTime;
  disabled?: boolean;
  onPause?: () => void;
  onResume?: () => void;
  onStop?: () => void;
};

export function TaskTimer({ task, disabled, onPause, onResume, onStop }: TimerProps) {
  if (task.status === "TODO") return null;
  const running = task.status === "IN_PROGRESS";
  const done = task.status === "DONE";
  const stopped = task.status === "STOPPED" || task.timerStopped;
  const label = running ? "Elapsed time" : done ? "Total time" : stopped ? "Timer stopped" : "Time recorded";
  const Icon = running ? Timer : Clock3;
  const controls = [
    { label: "Pause timer", icon: Pause, run: running && onPause },
    { label: stopped ? "Start timer" : "Resume timer", icon: Play, run: !running && !done && onResume },
    { label: "Stop timer", icon: Square, run: !done && !stopped && onStop },
  ];
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5 text-xs">
      {task.activeMs == null ? <span className="text-muted-foreground">No time recorded</span> : (
        <span className={"inline-flex items-center gap-1.5 " + (running ? "text-indigo-800" : "text-slate-600")}>
          <Icon size={14} aria-hidden />
          {!running && <span>{label}</span>}
          <span role="timer" aria-label={label} className="font-semibold tabular-nums">
            {running ? <RunningTime activeMs={task.activeMs} sampledAt={task.sampledAt} /> : formatDuration(task.activeMs)}
          </span>
        </span>
      )}
      {controls.map(({ label, icon: Control, run }) => run && (
        <button key={label} type="button" title={label} aria-label={label} disabled={disabled}
          onPointerDown={(event) => event.stopPropagation()} onClick={run}
          className="inline-flex size-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:text-indigo-800 focus-visible:outline-indigo-600 disabled:opacity-50">
          <Control size={14} aria-hidden />
        </button>
      ))}
    </span>
  );
}

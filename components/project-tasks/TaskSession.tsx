"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { toast } from "sonner";
import Link from "next/link";
import { SessionCommands } from "@/services/project-task-session";
import { useUserStore } from "@/stores/useUserStore";
import { taskProblem, type TaskCommand } from "@/services/project-task.service";
import { taskUrl } from "@/lib/project-tasks";

const Context = createContext<SessionCommands | null>(null);
export function TaskSession({
  actor,
  children,
}: {
  actor: string;
  children: ReactNode;
}) {
  const [session] = useState(() => new SessionCommands(actor));
  useEffect(() => {
    const unsubscribe = useUserStore.subscribe((next, prev) => {
      if (prev.user?.id === actor && next.user?.id !== actor) session.reset();
    });
    // Desktop window focus can fire repeatedly while switching between developer tools and tabs.
    let lastFocus = -Infinity;
    const onFocus = () => {
      const now = performance.now();
      if (now - lastFocus < 1000 || document.hidden || !navigator.onLine)
        return;
      lastFocus = now;
      void session.queries.refetchQueries(
        { type: "active" },
        { cancelRefetch: false },
      );
    };
    const syncAccount = (event: StorageEvent) => {
      if (
        event.storageArea !== localStorage ||
        (event.key !== "user" && event.key !== null)
      )
        return;
      const state = useUserStore.getState();
      if (!localStorage.getItem("user")) {
        state.clearUser();
        return;
      }
      state.hydrate();
    };
    window.addEventListener("storage", syncAccount);
    window.addEventListener("focus", onFocus);
    return () => {
      unsubscribe();
      window.removeEventListener("storage", syncAccount);
      window.removeEventListener("focus", onFocus);
      session.reset();
    };
  }, [session, actor]);
  return (
    <QueryClientProvider client={session.queries}>
      <Context.Provider value={session}>
        <PendingChanges />
        {children}
      </Context.Provider>
    </QueryClientProvider>
  );
}
function useSession() {
  const session = useContext(Context);
  if (!session)
    throw Error("Project tasks require a signed-in dashboard session.");
  return session;
}
function PendingChanges() {
  const session = useSession();
  const pending = useSyncExternalStore(
    session.subscribe,
    session.snapshot,
    session.snapshot,
  );
  return Array.from(pending.values())
    .filter((e) => e.uncertain)
    .map(({ command }) => (
      <div
        role="alert"
        key={command.key}
        className="mb-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950"
      >
        A task change has an unconfirmed outcome.{" "}
        <button
          className="font-medium underline"
          onClick={() => {
            void session
              .execute(command, true)
              .then(() => {
                toast.success(
                  <Link href={taskUrl(command.taskId)}>
                    Change confirmed · Open task
                  </Link>,
                );
              })
              .catch((err) => toast.error(taskProblem(err)));
          }}
        >
          Retry same change
        </button>
      </div>
    ));
}
export function useTaskCommand(key?: string) {
  const session = useSession();
  const pending = useSyncExternalStore(
    session.subscribe,
    session.snapshot,
    session.snapshot,
  );
  const [error, setError] = useState("");
  const run = useCallback(
    async (command: TaskCommand) => {
      setError("");
      try {
        return await session.execute(command);
      } catch (err) {
        if (!(err instanceof DOMException && err.name === "AbortError"))
          setError(taskProblem(err));
        return null;
      }
    },
    [session],
  );
  return { run, busy: key ? pending.has(key) : false, pending, error };
}

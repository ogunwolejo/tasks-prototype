"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { dailyTaskApi } from "@/services/daily-task.service";
import { TaskTimer } from "@/components/tasks/TaskTimer";
import type { Sampled } from "@/types/project-task.types";
import { DailyTask } from "@/types/daily-task.types";
import { toast } from "sonner";
import {
  Plus, Calendar, CheckCircle2, Clock, AlertCircle,
  PauseCircle, StopCircle, Paperclip, ClipboardList,
  ChevronLeft, ChevronRight,
} from "lucide-react";

const PER_PAGE = 6;

export default function DailyTasksPage() {
  const searchParams = useSearchParams();
  const statusFilter = searchParams.get("status") || "";

  const [tasks, setTasks] = useState<Sampled<DailyTask>[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchTasks = async (currentPage: number) => {
    try {
      setLoading(true);
      const res = await dailyTaskApi.getAll({
        limit: PER_PAGE,
        page: currentPage,
        ...(statusFilter ? { status: statusFilter } : {}),
      });
      setTasks(res.data);
      setTotalPages(res.meta?.totalPages || 1);
    } catch {
      toast.error("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks(page);
  }, [page, statusFilter]);

  useEffect(() => {
    setPage(1);
  }, [statusFilter]);

  const getStatusBadge = (status: string) => {
    const config: Record<string, { icon: any; className: string }> = {
      TODO: { icon: AlertCircle, className: "bg-slate-100 text-slate-700" },
      IN_PROGRESS: { icon: Clock, className: "bg-blue-100 text-blue-700" },
      DONE: { icon: CheckCircle2, className: "bg-emerald-100 text-emerald-700" },
      SUSPENDED: { icon: PauseCircle, className: "bg-yellow-100 text-yellow-700" },
      STOPPED: { icon: StopCircle, className: "bg-red-100 text-red-700" },
    };
    const item = config[status] || config.TODO;
    const Icon = item.icon;
    return (
      <Badge className={`${item.className} border-0 shadow-sm gap-1`}>
        <Icon size={12} />
        {status.replace(/_/g, " ")}
      </Badge>
    );
  };

  const getFilterTitle = () => {
    switch (statusFilter) {
      case "DONE": return "Completed Tasks";
      case "IN_PROGRESS": return "Tasks In Progress";
      case "TODO": return "Todo Tasks";
      case "SUSPENDED": return "Suspended Tasks";
      case "STOPPED": return "Stopped Tasks";
      default: return "Daily Tasks";
    }
  };

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] w-full">
        <div className="w-full">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 w-full">
            <div>
              <h2 className="text-2xl font-bold text-foreground">{getFilterTitle()}</h2>
              <p className="text-sm text-muted-foreground mt-1">
                {statusFilter
                  ? `Filtered by status: ${statusFilter.replace(/_/g, " ")}`
                  : "Track your daily programming tasks."}
              </p>
            </div>
            <Link href="/dashboard/daily-tasks/new">
              <Button className="bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 hover:opacity-90 text-white rounded-xl shadow-lg shadow-emerald-300/50 transition-all duration-300 hover:shadow-xl hover:shadow-emerald-300/70 hover:-translate-y-0.5">
                <Plus className="mr-2 h-4 w-4" />New Task
              </Button>
            </Link>
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-64 w-full">
              <div className="w-10 h-10 border-4 border-emerald-400 border-t-cyan-400 rounded-full animate-spin" />
            </div>
          ) : tasks.length === 0 ? (
            <div className="bg-gradient-to-br from-emerald-400/5 via-teal-400/10 to-cyan-400/5 rounded-3xl p-12 text-center flex flex-col items-center border-2 border-dashed border-emerald-400/30 w-full">
              <div className="p-4 bg-gradient-to-br from-emerald-400/20 to-cyan-400/20 rounded-2xl mb-4">
                <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-emerald-400/30 to-cyan-400/30 flex items-center justify-center">
                  <ClipboardList className="h-8 w-8 text-emerald-500" />
                </div>
              </div>
              <h3 className="text-lg font-semibold text-foreground">
                {statusFilter ? `No ${statusFilter.replace(/_/g, " ")} tasks` : "No tasks found"}
              </h3>
              <p className="text-muted-foreground mb-6">
                {statusFilter ? "Try another filter." : "Get started by creating a new task."}
              </p>
              <Link href="/dashboard/daily-tasks/new">
                <Button className="bg-gradient-to-r from-emerald-400 to-teal-400 text-white rounded-xl shadow-md shadow-emerald-300/50">
                  Create Task
                </Button>
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
                {tasks.map((task) => (
                  <Link key={task.id} href={`/dashboard/daily-tasks/${task.id}`} className="w-full">
                    <div className="group relative bg-gradient-to-br from-white/70 via-white/50 to-emerald-50/20 backdrop-blur-xl rounded-3xl p-6 border-2 border-white/60 hover:border-emerald-400/40 transition-all duration-300 cursor-pointer h-full flex flex-col overflow-hidden hover:shadow-2xl hover:shadow-emerald-200/50 hover:-translate-y-1 w-full">
                      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 rounded-t-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                      <div className="flex items-start gap-3 mb-4 w-full">
                        <div className="w-12 h-12 rounded-2xl border-2 border-white/90 shadow-lg overflow-hidden bg-gradient-to-br from-emerald-400/30 via-teal-400/30 to-cyan-400/30 shrink-0 group-hover:scale-110 group-hover:shadow-xl group-hover:shadow-emerald-300/50 transition-all duration-300 flex items-center justify-center">
                          <ClipboardList className="h-6 w-6 text-emerald-600" />
                        </div>

                        <div className="flex-1 min-w-0 pt-0.5">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-mono font-bold text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-lg">
                              #{task.taskNumber}
                            </span>
                          </div>
                          <h3 className="text-base font-bold text-foreground group-hover:text-emerald-600 transition-colors truncate">
                            {task.title}
                          </h3>
                        </div>

                        {task.isApproved && (
                          <Badge className="bg-gradient-to-r from-emerald-400 to-green-500 text-white border-0 shadow-sm font-medium shrink-0">
                            <CheckCircle2 size={10} className="mr-1" />
                            Approved
                          </Badge>
                        )}
                      </div>

                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mb-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Calendar size={12} />
                            {task.taskDates?.slice(0, 3).map((date, i) => (
                              <span key={i} className="bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded text-[10px] font-medium">
                                {new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                              </span>
                            ))}
                            {task.taskDates && task.taskDates.length > 3 && (
                              <span className="text-slate-400 text-[10px]">+{task.taskDates.length - 3} more</span>
                            )}
                          </div>
                          {task.project && (
                            <span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full text-xs font-medium">
                              {task.project.name}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="pt-4 border-t border-emerald-400/20 flex items-center justify-between w-full">
                        <div className="flex items-center gap-2">
                          {getStatusBadge(task.status)}
                  <TaskTimer task={task} />
                        </div>
                        <div className="flex items-center gap-2">
                          {task.demo && task.demo.length > 0 && (
                            <div className="flex items-center gap-1.5 bg-cyan-400/10 px-3 py-1.5 rounded-full">
                              <Paperclip size={14} className="text-cyan-500" />
                              <span className="text-cyan-600 font-semibold text-xs">{task.demo.length}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 mt-10 w-full">
                  <Button
                    variant="outline"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1 || loading}
                    className="rounded-xl border-emerald-400/40 text-emerald-600 hover:bg-emerald-50 disabled:opacity-40"
                  >
                    <ChevronLeft size={16} className="mr-1" /> Previous
                  </Button>

                  <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-400/10 via-teal-400/10 to-cyan-400/10 border border-emerald-400/20">
                    <span className="text-sm font-semibold text-emerald-600">{page}</span>
                    <span className="text-sm text-slate-400">/</span>
                    <span className="text-sm text-slate-500">{totalPages}</span>
                  </div>

                  <Button
                    variant="outline"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages || loading}
                    className="rounded-xl border-emerald-400/40 text-emerald-600 hover:bg-emerald-50 disabled:opacity-40"
                  >
                    Next <ChevronRight size={16} className="ml-1" />
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
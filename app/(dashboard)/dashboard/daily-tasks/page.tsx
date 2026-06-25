"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { dailyTaskApi } from "@/services/daily-task.service";
import { DailyTask } from "@/types/daily-task.types";
import { toast } from "sonner";
import { Plus, Calendar, Loader2, CheckCircle2, Clock, AlertCircle, PauseCircle, StopCircle, Paperclip } from "lucide-react";

export default function DailyTasksPage() {
  const searchParams = useSearchParams();
  const statusFilter = searchParams.get("status") || "";
  
  const [allTasks, setAllTasks] = useState<DailyTask[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const res = await dailyTaskApi.getAll({ limit: 50 });
      setAllTasks(res.data);
    } catch {
      toast.error("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const filteredTasks = statusFilter 
    ? allTasks.filter(task => task.status === statusFilter)
    : allTasks;

  const getStatusBadge = (status: string) => {
    const config: Record<string, { icon: any; className: string }> = {
      TODO: { icon: AlertCircle, className: "bg-slate-100 text-slate-700" },
      IN_PROGRESS: { icon: Clock, className: "bg-blue-100 text-blue-700" },
      DONE: { icon: CheckCircle2, className: "bg-green-100 text-green-700" },
      SUSPENDED: { icon: PauseCircle, className: "bg-yellow-100 text-yellow-700" },
      STOPPED: { icon: StopCircle, className: "bg-red-100 text-red-700" },
    };
    const item = config[status] || config.TODO;
    const Icon = item.icon;
    return (
      <Badge className={`${item.className} border-0 shadow-sm gap-1`}>
        <Icon size={12} />
        {status}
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
      default: return "All Tasks";
    }
  };

  return (
    <div className="w-full h-full overflow-hidden flex flex-col">
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 md:px-8 py-6 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <div className="w-full mx-auto space-y-8">
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-800">{getFilterTitle()}</h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                {statusFilter ? `Filtered by status: ${statusFilter.replace(/_/g, " ")}` : "Track your daily programming tasks."}
              </p>
            </div>
            <Link href="/dashboard/daily-tasks/new" className="w-full sm:w-auto">
              <Button className="w-full sm:w-auto bg-gradient-to-r from-[#8a9df0] to-[#F995E1] hover:opacity-90 text-white rounded-xl shadow-lg h-9 sm:h-10 text-xs sm:text-sm gap-2 px-4">
                <Plus className="h-3 w-3 sm:h-4 sm:w-4" />New Task
              </Button>
            </Link>
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-64 w-full">
              <Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" />
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="w-full bg-white/40 rounded-3xl p-8 sm:p-12 text-center">
              <Calendar className="h-12 w-12 sm:h-16 sm:w-16 text-[#8a9df0]/50 mx-auto mb-4" />
              <h3 className="text-base sm:text-lg font-semibold text-slate-700">
                {statusFilter ? `No ${statusFilter.replace(/_/g, " ")} tasks` : "No tasks yet"}
              </h3>
              <p className="text-xs sm:text-sm text-slate-400">
                {statusFilter ? "Try another filter." : "Create your first daily task."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:gap-5 w-full">
              {filteredTasks.map((task) => (
                <Link key={task.id} href={`/dashboard/daily-tasks/${task.id}`} className="block w-full">
                  <div className="bg-white/50 backdrop-blur-sm rounded-2xl p-4 sm:p-6 border-2 border-white/60 hover:border-[#8a9df0]/30 hover:bg-white/70 transition-all shadow-md hover:shadow-xl hover:-translate-y-0.5 w-full">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 w-full">
                      <div className="flex items-start sm:items-center gap-2 sm:gap-3 flex-1 min-w-0 w-full">
                        <span className="text-xs font-mono text-[#8a9df0] bg-[#8a9df0]/10 px-2 sm:px-2.5 py-1 rounded-lg font-bold shrink-0">
                          #{task.taskNumber}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm sm:text-base text-slate-800 mb-1 line-clamp-2">{task.title}</p>
                          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs text-slate-400">
                            <span className="whitespace-nowrap">
                              {new Date(task.taskDate).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
                            </span>
                            {task.project && <span className="whitespace-nowrap">• {task.project.name}</span>}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 flex-wrap">
                        {task.demo && task.demo.length > 0 && (
                          <Badge className="bg-[#E3D7FF]/50 text-[#8a9df0] border-0 gap-1 text-xs">
                            <Paperclip size={10} />{task.demo.length}
                          </Badge>
                        )}
                        {getStatusBadge(task.status)}
                        {task.isApproved && (
                          <Badge className="bg-green-100 text-green-700 border-0 gap-1 text-xs">
                            <CheckCircle2 size={10} />Approved
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
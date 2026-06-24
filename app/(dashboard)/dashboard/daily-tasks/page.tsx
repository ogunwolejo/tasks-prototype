"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { dailyTaskApi } from "@/services/daily-task.service";
import { DailyTask } from "@/types/daily-task.types";
import { toast } from "sonner";
import { Plus, Calendar, Loader2, CheckCircle2, Clock, AlertCircle, PauseCircle, StopCircle, Paperclip } from "lucide-react";

export default function DailyTasksPage() {
  const [tasks, setTasks] = useState<DailyTask[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const res = await dailyTaskApi.getAll({ limit: 50 });
      setTasks(res.data);
    } catch {
      toast.error("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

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

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto">
        <div className="w-full space-y-8">
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-800">All Tasks</h2>
              <p className="text-sm text-slate-400 mt-1">Track your daily programming tasks.</p>
            </div>
            <Link href="/dashboard/daily-tasks/new">
              <Button className="bg-gradient-to-r from-[#8a9df0] to-[#F995E1] hover:opacity-90 text-white rounded-xl shadow-lg h-10 text-sm gap-2">
                <Plus className="h-4 w-4" />New Task
              </Button>
            </Link>
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" />
            </div>
          ) : tasks.length === 0 ? (
            <div className="bg-white/40 rounded-3xl p-12 text-center">
              <Calendar className="h-16 w-16 text-[#8a9df0]/50 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-700">No tasks yet</h3>
              <p className="text-sm text-slate-400">Create your first daily task.</p>
            </div>
          ) : (
            <div className="grid gap-5">
              {tasks.map((task) => (
                <Link key={task.id} href={`/dashboard/daily-tasks/${task.id}`}>
                  <div className="bg-white/50 backdrop-blur-sm rounded-2xl p-5 sm:p-6 border-2 border-white/60 hover:border-[#8a9df0]/30 hover:bg-white/70 transition-all shadow-md hover:shadow-xl hover:-translate-y-0.5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <span className="text-xs font-mono text-[#8a9df0] bg-[#8a9df0]/10 px-2.5 py-1 rounded-lg font-bold shrink-0">
                          #{task.taskNumber}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-slate-800 mb-1">{task.title}</p>
                          <div className="flex items-center gap-3 text-xs text-slate-400">
                            <span>
                              {new Date(task.taskDate).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
                            </span>
                            {task.project && <span>• {task.project.name}</span>}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {task.demo && task.demo.length > 0 && (
                          <Badge className="bg-[#E3D7FF]/50 text-[#8a9df0] border-0 gap-1">
                            <Paperclip size={10} />{task.demo.length}
                          </Badge>
                        )}
                        {getStatusBadge(task.status)}
                        {task.isApproved && (
                          <Badge className="bg-green-100 text-green-700 border-0 gap-1">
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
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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Daily Tasks</h2>
          <p className="text-sm text-slate-500 mt-1">Track your daily programming tasks.</p>
        </div>
        <Link href="/dashboard/daily-tasks/new">
          <Button className="bg-gradient-to-r from-[#8a9df0] to-[#F995E1] hover:opacity-90 text-white rounded-xl shadow-lg">
            <Plus className="mr-2 h-4 w-4" />
            New Task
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
          <h3 className="text-lg font-semibold">No tasks yet</h3>
          <p className="text-slate-500">Create your first daily task.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <Link key={task.id} href={`/dashboard/daily-tasks/${task.id}`}>
              <div className="bg-white/40 rounded-2xl p-4 border border-white/40 hover:border-[#8a9df0]/30 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-[#8a9df0] bg-[#8a9df0]/10 px-2 py-1 rounded-lg font-bold">
                      #{task.taskNumber}
                    </span>
                    <div>
                      <p className="font-medium text-slate-800">{task.title}</p>
                      <p className="text-xs text-slate-500">
                        {new Date(task.taskDate).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
                        {task.project && ` • ${task.project.name}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {task.demo && task.demo.length > 0 && (
                      <Badge className="bg-[#E3D7FF]/50 text-[#8a9df0] border-0 gap-1">
                        <Paperclip size={10} />
                        {task.demo.length}
                      </Badge>
                    )}
                    {getStatusBadge(task.status)}
                    {task.isApproved && (
                      <Badge className="bg-green-100 text-green-700 border-0 gap-1">
                        <CheckCircle2 size={10} />
                        Approved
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
  );
}
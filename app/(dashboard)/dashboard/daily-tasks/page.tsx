"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { dailyTaskApi } from "@/services/daily-task.service";
import { DailyTask } from "@/types/daily-task.types";
import { toast } from "sonner";
import { Plus, CheckCircle2, Clock, AlertCircle, Loader2, Calendar } from "lucide-react";

export default function DailyTasksPage() {
  const [tasks, setTasks] = useState<DailyTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState("");

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (dateFilter) params.date = dateFilter;
      const res = await dailyTaskApi.getAll(params);
      setTasks(res.data);
    } catch (error) {
      toast.error("Failed to fetch tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [dateFilter]);

  const getStatusBadge = (status: string) => {
    const config = {
      TODO: { icon: AlertCircle, className: "bg-slate-100 text-slate-700" },
      IN_PROGRESS: { icon: Clock, className: "bg-blue-100 text-blue-700" },
      DONE: { icon: CheckCircle2, className: "bg-green-100 text-green-700" },
      REVIEW: { icon: CheckCircle2, className: "bg-purple-100 text-purple-700" },
    };
    const item = config[status as keyof typeof config] || config.TODO;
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
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Daily Tasks</h2>
            <p className="text-sm text-slate-500 mt-1">Track your daily progress and achievements.</p>
          </div>
          <Link href="/dashboard/daily-tasks/new">
            <Button className="bg-gradient-to-r from-[#8a9df0] to-[#F995E1] hover:opacity-90 text-white rounded-xl shadow-lg shadow-[#8a9df0]/20 transition-all duration-200">
              <Plus className="mr-2 h-4 w-4" />
              New Task
            </Button>
          </Link>
        </div>

        <div className="mb-6">
          <div className="relative max-w-xs">
            <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="pl-10 bg-white/50 border-white/60 focus-visible:ring-[#C8D9FC] rounded-xl h-12"
              placeholder="Filter by date"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" />
          </div>
        ) : tasks.length === 0 ? (
          <div className="bg-white/40 backdrop-blur-xl border border-white/60 rounded-3xl p-12 text-center flex flex-col items-center">
            <Calendar className="h-16 w-16 text-[#8a9df0]/50 mb-4" />
            <h3 className="text-lg font-semibold text-slate-700">No tasks found</h3>
            <p className="text-slate-500 mb-6">Start by creating your first daily task.</p>
            <Link href="/dashboard/daily-tasks/new">
              <Button className="bg-[#8a9df0] hover:bg-[#7a8ce0] text-white rounded-xl">Create Task</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {tasks.map((task) => (
              <Link key={task.id} href={`/dashboard/daily-tasks/${task.id}`}>
                <div className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-2xl p-5 hover:shadow-lg hover:shadow-[#8a9df0]/10 transition-all duration-300 group">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-xs font-mono text-[#8a9df0] bg-[#8a9df0]/10 px-2 py-1 rounded-lg">
                          #{task.taskNumber}
                        </span>
                        {getStatusBadge(task.status)}
                        {task.isApproved && (
                          <Badge className="bg-green-100 text-green-700 border-0 shadow-sm gap-1">
                            <CheckCircle2 size={12} />
                            Approved
                          </Badge>
                        )}
                      </div>
                      <h3 className="text-lg font-bold text-slate-800 mb-1 group-hover:text-[#8a9df0] transition-colors truncate">
                        {task.title}
                      </h3>
                      <p className="text-sm text-slate-500 line-clamp-2">{task.description}</p>
                    </div>
                    <div className="text-right text-xs text-slate-500 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <Calendar size={14} className="text-[#8a9df0]" />
                        <span>{new Date(task.taskDate).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                  {task.project && (
                    <div className="mt-3 pt-3 border-t border-white/60">
                      <span className="text-xs text-slate-500">
                        Project: <span className="text-[#8a9df0] font-medium">{task.project.name}</span>
                      </span>
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
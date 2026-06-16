"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { dailyTaskApi } from "@/services/daily-task.service";
import { DailyTask } from "@/types/daily-task.types";
import { toast } from "sonner";
import { ArrowLeft, Calendar, Edit, Trash2, Loader2, FileCode, GitCommit, CheckCircle2, Clock, AlertCircle, FlaskConical, FolderKanban, PauseCircle, StopCircle } from "lucide-react";

export default function DailyTaskDetailPage() {
  const params = useParams();
  const router = useRouter();
  const taskId = params.id as string;

  const [task, setTask] = useState<DailyTask | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [approving, setApproving] = useState(false);

  const fetchTask = async () => {
    try {
      setLoading(true);
      const data = await dailyTaskApi.getById(taskId);
      setTask(data);
    } catch (error: any) {
      toast.error("Failed to load task");
      router.push("/dashboard/daily-tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (taskId) fetchTask();
  }, [taskId]);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this task?")) return;
    try {
      setDeleting(true);
      await dailyTaskApi.remove(taskId);
      toast.success("Task deleted successfully");
      router.push("/dashboard/daily-tasks");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to delete task");
    } finally {
      setDeleting(false);
    }
  };

  const handleApprove = async () => {
    try {
      setApproving(true);
      await dailyTaskApi.approve(taskId);
      toast.success("Task approved successfully");
      fetchTask();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to approve task");
    } finally {
      setApproving(false);
    }
  };

  const handleStatusChange = async (status: string) => {
    try {
      await dailyTaskApi.changeStatus(taskId, status);
      toast.success(`Status changed to ${status}`);
      fetchTask();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to change status");
    }
  };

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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" />
      </div>
    );
  }

  if (!task) return null;

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <button
              onClick={() => router.push("/dashboard/daily-tasks")}
              className="flex items-center gap-2 text-slate-600 hover:text-[#8a9df0] transition-colors group"
            >
              <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
              <span>Back to Tasks</span>
            </button>
            <div className="flex gap-2">
              <Link href={`/dashboard/daily-tasks/${taskId}/edit`}>
                <Button variant="outline" className="rounded-xl border-[#8a9df0] text-[#8a9df0] hover:bg-[#8a9df0]/10">
                  <Edit size={16} className="mr-2" />
                  Edit
                </Button>
              </Link>
              {!task.isApproved && (
                <Button
                  variant="outline"
                  onClick={handleApprove}
                  disabled={approving}
                  className="rounded-xl border-green-300 text-green-600 hover:bg-green-50"
                >
                  {approving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle2 size={16} className="mr-2" />}
                  Approve
                </Button>
              )}
              <Button
                variant="outline"
                onClick={handleDelete}
                disabled={deleting}
                className="rounded-xl border-red-300 text-red-600 hover:bg-red-50"
              >
                {deleting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Trash2 size={16} className="mr-2" />}
                Delete
              </Button>
            </div>
          </div>

          <div className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-3xl p-6 sm:p-8 shadow-xl shadow-[#8a9df0]/5">
            <div className="flex items-start justify-between mb-6">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-xs font-mono text-[#8a9df0] bg-[#8a9df0]/10 px-3 py-1.5 rounded-xl font-bold">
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
                <h2 className="text-2xl font-bold text-slate-800 mb-2">{task.title}</h2>
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <Calendar size={14} />
                  <span>{new Date(task.taskDate).toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</span>
                </div>
              </div>
            </div>

            {task.project && (
              <div className="mb-6">
                <Link href={`/dashboard/projects/${task.projectId}`} className="inline-block">
                  <Badge className="bg-[#8a9df0]/10 text-[#8a9df0] border-0 shadow-sm gap-1.5 px-3 py-1.5 hover:bg-[#8a9df0]/20 transition-colors cursor-pointer">
                    <FolderKanban size={14} />
                    {task.project.name}
                  </Badge>
                </Link>
              </div>
            )}

            <div className="space-y-6">
              <div>
                <label className="text-sm font-semibold text-slate-700 mb-2 block">Status</label>
                <div className="flex gap-2 flex-wrap">
                  {(["TODO", "IN_PROGRESS", "DONE", "SUSPENDED", "STOPPED"] as const).map((status) => (
                    <Button
                      key={status}
                      variant={task.status === status ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleStatusChange(status)}
                      className={`rounded-xl ${
                        task.status === status
                          ? "bg-[#8a9df0] hover:bg-[#7a8ce0] text-white"
                          : "text-slate-600 hover:border-[#8a9df0]"
                      }`}
                    >
                      {status.replace("_", " ")}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-700 mb-2 block">Description</label>
                <div className="bg-white/50 rounded-2xl p-4 border border-white/60">
                  <p className="text-slate-700 whitespace-pre-wrap">{task.description}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {task.filesChanged && task.filesChanged.length > 0 && (
                  <div>
                    <label className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                      <FileCode size={16} className="text-[#8a9df0]" />
                      Files Changed
                    </label>
                    <div className="bg-white/50 rounded-2xl p-4 border border-white/60 space-y-2">
                      {task.filesChanged.map((file, index) => (
                        <code key={index} className="block text-sm text-[#8a9df0] bg-[#8a9df0]/5 px-3 py-1.5 rounded-lg">
                          {file}
                        </code>
                      ))}
                    </div>
                  </div>
                )}

                {task.commits && task.commits.length > 0 && (
                  <div>
                    <label className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                      <GitCommit size={16} className="text-[#F995E1]" />
                      Commits
                    </label>
                    <div className="bg-white/50 rounded-2xl p-4 border border-white/60 space-y-2">
                      {task.commits.map((commit, index) => (
                        <code key={index} className="block text-sm text-slate-700 bg-white/50 px-3 py-1.5 rounded-lg">
                          {commit}
                        </code>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-green-500" />
                  Result
                </label>
                <div className="bg-white/50 rounded-2xl p-4 border border-white/60">
                  <p className="text-slate-700 whitespace-pre-wrap">{task.result}</p>
                </div>
              </div>

              {task.howToTest && (
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                    <FlaskConical size={16} className="text-[#8a9df0]" />
                    How to Test
                  </label>
                  <div className="bg-white/50 rounded-2xl p-4 border border-white/60">
                    <p className="text-slate-700 whitespace-pre-wrap">{task.howToTest}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
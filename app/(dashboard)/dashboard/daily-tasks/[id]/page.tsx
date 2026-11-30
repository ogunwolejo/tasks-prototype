"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { dailyTaskApi } from "@/services/daily-task.service";
import { TaskTimer } from "@/components/tasks/TaskTimer";
import type { Sampled } from "@/types/project-task.types";
import { DailyTask } from "@/types/daily-task.types";
import { useUserStore } from "@/stores/useUserStore";
import { isAxiosError } from "axios";
import { toast } from "sonner";
import { getImageUrl } from "@/lib/helpers";
import {
  ArrowLeft,
  Calendar,
  Edit,
  Trash2,
  Loader2,
  FileCode,
  GitCommit,
  CheckCircle2,
  Clock,
  AlertCircle,
  FlaskConical,
  FolderKanban,
  PauseCircle,
  StopCircle,
  Paperclip,
  File,
  Image,
  Video,
} from "lucide-react";

export default function DailyTaskDetailPage() {
  const params = useParams();
  const router = useRouter();
  const taskId = params.id as string;

  const [task, setTask] = useState<Sampled<DailyTask> | null>(null);
  const [loading, setLoading] = useState(true);
  const user = useUserStore((state) => state.user);
  const [changingStatus, setChangingStatus] = useState(false);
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
    if (!task || changingStatus) return;
    setChangingStatus(true);
    try {
      await dailyTaskApi.changeStatus(taskId, status, task.updatedAt);
      await fetchTask();
    } catch (error) {
      toast.error(isAxiosError(error) && error.response?.data?.message || "Failed to change status");
      if (isAxiosError(error) && error.response?.status === 409) await fetchTask();
    } finally {
      setChangingStatus(false);
    }
  };

  const canTime = !!user && (user.role === "OWNER" || task?.userId === user.id || task?.project?.ownerId === user.id);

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

  const getIssueStatusBadge = (status: string) => {
    const config: Record<string, string> = {
      OPEN: "bg-red-100 text-red-700",
      RESOLVED: "bg-green-100 text-green-700",
      BLOCKED: "bg-yellow-100 text-yellow-700",
    };
    return config[status] || config.OPEN;
  };

  const getDemoFileIcon = (filePath: string) => {
    const ext = filePath.split(".").pop()?.toLowerCase();
    if (["jpg", "jpeg", "png", "gif", "webp"].includes(ext || "")) return <Image size={20} className="text-blue-500" />;
    if (["mp4", "webm", "mov"].includes(ext || "")) return <Video size={20} className="text-purple-500" />;
    return <File size={20} className="text-slate-400" />;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full w-full">
        <Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" />
      </div>
    );
  }

  if (!task) return null;

  return (
    <div className="flex flex-col h-full w-full">
      <div className="flex-1 overflow-y-auto w-full hide-scrollbar [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <div className="w-full mx-auto space-y-6 px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 w-full">
            <button onClick={() => router.push("/dashboard/daily-tasks")} className="flex items-center gap-2 text-slate-600 hover:text-[#8a9df0] transition-colors group w-fit">
              <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
              <span>Back to Tasks</span>
            </button>
            <div className="flex flex-wrap gap-2 w-full sm:w-auto">
              <Link href={`/dashboard/daily-tasks/${taskId}/edit`} className="w-full sm:w-auto">
                <Button variant="outline" className="w-full sm:w-auto rounded-xl border-[#8a9df0] text-[#8a9df0] hover:bg-[#8a9df0]/10">
                  <Edit size={16} className="mr-2" /> Edit
                </Button>
              </Link>
              {!task.isApproved && (
                <Button variant="outline" onClick={handleApprove} disabled={approving} className="w-full sm:w-auto rounded-xl border-green-300 text-green-600 hover:bg-green-50">
                  {approving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle2 size={16} className="mr-2" />} Approve
                </Button>
              )}
              <Button variant="outline" onClick={handleDelete} disabled={deleting} className="w-full sm:w-auto rounded-xl border-red-300 text-red-600 hover:bg-red-50">
                {deleting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Trash2 size={16} className="mr-2" />} Delete
              </Button>
            </div>
          </div>

          <div className="w-full bg-white/60 backdrop-blur-xl border border-white/60 rounded-3xl p-6 sm:p-8 shadow-xl shadow-[#8a9df0]/5">
            <div className="flex items-start justify-between mb-6 w-full">
              <div className="flex-1 w-full">
                <div className="flex flex-wrap items-center gap-3 mb-3">
                  <span className="text-xs font-mono text-[#8a9df0] bg-[#8a9df0]/10 px-3 py-1.5 rounded-xl font-bold">#{task.taskNumber}</span>
                  {getStatusBadge(task.status)}
                  <TaskTimer task={task} disabled={changingStatus}
                    onPause={canTime ? () => handleStatusChange("SUSPENDED") : undefined}
                    onStop={canTime ? () => handleStatusChange("STOPPED") : undefined}
                    onResume={canTime ? () => handleStatusChange("IN_PROGRESS") : undefined}
                  />
                  {task.isApproved && <Badge className="bg-green-100 text-green-700 border-0 shadow-sm gap-1"><CheckCircle2 size={12} /> Approved</Badge>}
                </div>
                <h2 className="text-2xl font-bold text-slate-800 mb-2 break-words">{task.title}</h2>
                <div className="flex items-center gap-2 text-sm text-slate-500 flex-wrap">
  <Calendar size={14} />
  {task.taskDates?.map((date, i) => (
    <Badge key={i} className="bg-[#8a9df0]/10 text-[#8a9df0] border-0 text-xs">
      {new Date(date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
    </Badge>
  ))}
</div>
              </div>
            </div>

            {task.project && (
              <div className="mb-6 w-full">
                <Link href={`/dashboard/projects/${task.projectId}`} className="inline-block max-w-full">
                  <Badge className="bg-[#8a9df0]/10 text-[#8a9df0] border-0 shadow-sm gap-1.5 px-3 py-1.5 hover:bg-[#8a9df0]/20 transition-colors cursor-pointer truncate max-w-full flex items-center">
                    <FolderKanban size={14} className="flex-shrink-0" /> 
                    <span className="truncate">{task.project.name}</span>
                  </Badge>
                </Link>
              </div>
            )}

            <div className="space-y-6 w-full">
              <div className="w-full">
                <label className="text-sm font-semibold text-slate-700 mb-2 block">Status</label>
                <div className="flex gap-2 flex-wrap w-full">
                  {(["TODO", "IN_PROGRESS", "DONE", "SUSPENDED", "STOPPED"] as const).map((status) => (
                    <Button key={status} disabled={changingStatus || !canTime || task.status === status} variant={task.status === status ? "default" : "outline"} size="sm" onClick={() => handleStatusChange(status)} className={`rounded-xl ${task.status === status ? "bg-[#8a9df0] hover:bg-[#7a8ce0] text-white" : "text-slate-600 hover:border-[#8a9df0]"}`}>
                      {status.replace("_", " ")}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="w-full">
                <label className="text-sm font-semibold text-slate-700 mb-2 block">Description</label>
                <div className="w-full bg-white/50 rounded-2xl p-4 border border-white/60">
                  <p className="text-slate-700 whitespace-pre-wrap break-words">{task.description}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                {task.filesChanged && task.filesChanged.length > 0 && (
                  <div className="w-full">
                    <label className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2"><FileCode size={16} className="text-[#8a9df0]" /> Files Changed</label>
                    <div className="w-full bg-white/50 rounded-2xl p-4 border border-white/60 space-y-2 overflow-x-auto hide-scrollbar [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                      {task.filesChanged.map((file, index) => (
                        <code key={index} className="block text-sm text-[#8a9df0] bg-[#8a9df0]/5 px-3 py-1.5 rounded-lg break-all">{file}</code>
                      ))}
                    </div>
                  </div>
                )}
                {task.commits && task.commits.length > 0 && (
                  <div className="w-full">
                    <label className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2"><GitCommit size={16} className="text-[#F995E1]" /> Commits</label>
                    <div className="w-full bg-white/50 rounded-2xl p-4 border border-white/60 space-y-2 overflow-x-auto hide-scrollbar [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                      {task.commits.map((commit, index) => (
                        <code key={index} className="block text-sm text-slate-700 bg-white/50 px-3 py-1.5 rounded-lg break-all">{commit}</code>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {task.demo && task.demo.length > 0 && (
                <div className="w-full">
                  <label className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2"><Paperclip size={16} className="text-[#8a9df0]" /> Demo Files</label>
                  <div className="w-full bg-white/50 rounded-2xl p-4 border border-white/60 space-y-2">
                    {task.demo.map((filePath, index) => {
                      const url = getImageUrl(filePath);
                      const isImage = /\.(jpg|jpeg|png|gif|webp)$/i.test(filePath);
                      const isVideo = /\.(mp4|webm|mov)$/i.test(filePath);
                      return (
                        <div key={index} className="flex items-center gap-3 bg-white/40 rounded-xl p-2 w-full overflow-hidden">
                          <div className="flex-shrink-0">
                            {isImage ? <img src={url} alt={`Demo ${index + 1}`} className="w-12 h-12 rounded-lg object-cover border" /> : isVideo ? <video src={url} controls className="w-32 h-12 rounded-lg object-cover border" /> : getDemoFileIcon(filePath)}
                          </div>
                          <a href={url} target="_blank" rel="noopener noreferrer" className="text-sm text-[#8a9df0] hover:underline truncate flex-1 block">{filePath.split("/").pop()}</a>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {task.issue && (
                <div className="w-full">
                  <label className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2 flex-wrap">
                    <AlertCircle size={16} className="text-red-500" /> Issue / Bug 
                    <Badge className={`${getIssueStatusBadge(task.issueStatus)} border-0 text-xs`}>{task.issueStatus}</Badge>
                  </label>
                  <div className="w-full bg-white/50 rounded-2xl p-4 border border-white/60">
                    <p className="text-slate-700 whitespace-pre-wrap break-words">{task.issue}</p>
                  </div>
                </div>
              )}

              <div className="w-full">
                <label className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2"><CheckCircle2 size={16} className="text-green-500" /> Result</label>
                <div className="w-full bg-white/50 rounded-2xl p-4 border border-white/60">
                  <p className="text-slate-700 whitespace-pre-wrap break-words">{task.result}</p>
                </div>
              </div>

              {task.howToTest && (
                <div className="w-full">
                  <label className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2"><FlaskConical size={16} className="text-[#8a9df0]" /> How to Test</label>
                  <div className="w-full bg-white/50 rounded-2xl p-4 border border-white/60">
                    <p className="text-slate-700 whitespace-pre-wrap break-words">{task.howToTest}</p>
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

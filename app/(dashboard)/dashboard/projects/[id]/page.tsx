"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { projectApi } from "@/services/project.service";
import { ProjectDetail, ProjectMember } from "@/types/project.types";
import { DailyTask } from "@/types/daily-task.types";
import { useUserStore } from "@/stores/useUserStore";
import { toast } from "sonner";
import { ArrowLeft, Users, UserPlus, Trash2, Loader2, Calendar, Activity, FileText, Edit, Archive, Plus } from "lucide-react";

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const { user } = useUserStore();
  const isOwner = user?.role === "OWNER";

  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [members, setMembers] = useState<ProjectMember[]>([]);
  const [recentTasks, setRecentTasks] = useState<DailyTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [memberUserId, setMemberUserId] = useState("");
  const [addingMember, setAddingMember] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchProject = async () => {
    try {
      setLoading(true);
      const [projectData, membersData] = await Promise.all([
        projectApi.getById(projectId),
        projectApi.getMembers(projectId),
      ]);
      setProject(projectData);
      setMembers(membersData);
      setRecentTasks(projectData.dailyTasks || []);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to load project");
      router.push("/dashboard/projects");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (projectId) fetchProject();
  }, [projectId]);

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberUserId.trim()) return toast.error("Enter a user ID");
    try {
      setAddingMember(true);
      await projectApi.addMember(projectId, { userId: memberUserId });
      toast.success("Member added successfully");
      setMemberUserId("");
      fetchProject();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to add member");
    } finally {
      setAddingMember(false);
    }
  };

  const handleRemoveMember = async (userId: string) => {
    try {
      await projectApi.removeMember(projectId, userId);
      toast.success("Member removed successfully");
      fetchProject();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to remove member");
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to archive this project?")) return;
    try {
      setDeleting(true);
      await projectApi.remove(projectId);
      toast.success("Project archived successfully");
      router.push("/dashboard/projects");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to archive project");
    } finally {
      setDeleting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const config: Record<string, string> = {
      TODO: "bg-slate-100 text-slate-700",
      IN_PROGRESS: "bg-blue-100 text-blue-700",
      DONE: "bg-green-100 text-green-700",
      REVIEW: "bg-purple-100 text-purple-700",
    };
    return config[status] || config.TODO;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" />
      </div>
    );
  }

  if (!project) return null;

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto space-y-8">
          <button
            onClick={() => router.push("/dashboard/projects")}
            className="flex items-center gap-2 text-slate-600 hover:text-[#8a9df0] transition-colors group"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            <span>Back to Projects</span>
          </button>

          <div className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-3xl p-6 sm:p-8 shadow-xl shadow-[#8a9df0]/5">
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-8">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="text-2xl font-bold text-slate-800">{project.name}</h2>
                  <Badge className={`${project.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-700"} border-0 shadow-sm`}>
                    {project.status}
                  </Badge>
                </div>
                <p className="text-slate-500">{project.description || "No description"}</p>
              </div>
              {isOwner && (
                <div className="flex gap-2">
                  <Link href={`/dashboard/projects/${projectId}/edit`}>
                    <Button variant="outline" className="rounded-xl border-[#8a9df0] text-[#8a9df0] hover:bg-[#8a9df0]/10">
                      <Edit size={16} className="mr-2" />
                      Edit
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    onClick={handleDelete}
                    disabled={deleting}
                    className="rounded-xl border-red-300 text-red-600 hover:bg-red-50"
                  >
                    {deleting ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <Archive size={16} className="mr-2" />
                    )}
                    Archive
                  </Button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
              <div className="bg-gradient-to-br from-[#8a9df0]/10 to-[#E3D7FF]/10 rounded-2xl p-4">
                <Activity size={20} className="text-[#F995E1] mb-2" />
                <p className="text-2xl font-bold text-slate-800">{project._count?.dailyTasks || 0}</p>
                <p className="text-xs text-slate-500">Tasks</p>
              </div>
              <div className="bg-gradient-to-br from-[#8a9df0]/10 to-[#E3D7FF]/10 rounded-2xl p-4">
                <FileText size={20} className="text-[#8a9df0] mb-2" />
                <p className="text-2xl font-bold text-slate-800">{project._count?.dailyIssues || 0}</p>
                <p className="text-xs text-slate-500">Issues</p>
              </div>
              <div className="bg-gradient-to-br from-[#8a9df0]/10 to-[#E3D7FF]/10 rounded-2xl p-4">
                <Calendar size={20} className="text-[#F995E1] mb-2" />
                <p className="text-2xl font-bold text-slate-800">{project._count?.weeklyReports || 0}</p>
                <p className="text-xs text-slate-500">Reports</p>
              </div>
              <div className="bg-gradient-to-br from-[#8a9df0]/10 to-[#E3D7FF]/10 rounded-2xl p-4">
                <Users size={20} className="text-[#8a9df0] mb-2" />
                <p className="text-2xl font-bold text-slate-800">{members.length}</p>
                <p className="text-xs text-slate-500">Members</p>
              </div>
            </div>

            <div className="border-t border-white/60 pt-8">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <Activity size={24} className="text-[#8a9df0]" />
                  <h3 className="text-lg font-bold text-slate-800">Recent Tasks</h3>
                </div>
                <Link href={`/dashboard/daily-tasks/new?projectId=${projectId}`}>
                  <Button variant="outline" size="sm" className="rounded-xl border-[#8a9df0] text-[#8a9df0] hover:bg-[#8a9df0]/10">
                    <Plus size={16} className="mr-1" />
                    Add Task
                  </Button>
                </Link>
              </div>

              <div className="space-y-3">
                {recentTasks.slice(0, 5).map((task: any) => (
                  <Link key={task.id} href={`/dashboard/daily-tasks/${task.id}`}>
                    <div className="flex items-center justify-between bg-white/40 rounded-2xl p-4 border border-white/40 hover:border-[#8a9df0]/30 transition-colors">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono text-[#8a9df0] bg-[#8a9df0]/10 px-2 py-1 rounded-lg">
                          #{task.taskNumber}
                        </span>
                        <div>
                          <p className="font-medium text-slate-800">{task.title}</p>
                          <p className="text-xs text-slate-500">
                            {task.user?.firstName} {task.user?.lastName} • {new Date(task.taskDate).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <Badge className={`${getStatusBadge(task.status)} border-0 shadow-sm`}>
                        {task.status}
                      </Badge>
                    </div>
                  </Link>
                ))}
                {recentTasks.length === 0 && (
                  <div className="text-center py-12 bg-white/30 rounded-2xl">
                    <Activity size={48} className="text-[#8a9df0]/30 mx-auto mb-3" />
                    <p className="text-slate-500">No tasks in this project yet.</p>
                  </div>
                )}
              </div>
            </div>

            <div className="border-t border-white/60 pt-8 mt-8">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <Users size={24} className="text-[#8a9df0]" />
                  <h3 className="text-lg font-bold text-slate-800">Project Members</h3>
                </div>
                <span className="text-sm text-slate-500">{members.length} members</span>
              </div>

              {isOwner && (
                <form onSubmit={handleAddMember} className="flex gap-3 mb-6">
                  <Input
                    value={memberUserId}
                    onChange={(e) => setMemberUserId(e.target.value)}
                    placeholder="Enter user ID to add..."
                    className="bg-white/50 border-white/60 focus-visible:ring-[#C8D9FC] rounded-xl h-12 flex-1"
                    disabled={addingMember}
                  />
                  <Button
                    type="submit"
                    disabled={addingMember}
                    className="bg-gradient-to-r from-[#8a9df0] to-[#F995E1] hover:opacity-90 text-white rounded-xl px-6 shadow-md shadow-[#8a9df0]/20"
                  >
                    {addingMember ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus size={18} />}
                  </Button>
                </form>
              )}

              <div className="space-y-3">
                {members.map((member) => (
                  <div key={member.id} className="flex items-center justify-between bg-white/40 rounded-2xl p-4 border border-white/40 hover:border-[#8a9df0]/30 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#8a9df0]/20 to-[#E3D7FF]/20 flex items-center justify-center text-[#8a9df0] font-bold">
                        {member.user.firstName?.[0]}{member.user.lastName?.[0]}
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">
                          {member.user.firstName} {member.user.lastName}
                        </p>
                        <p className="text-xs text-slate-500">{member.user.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge className="bg-[#8a9df0]/10 text-[#8a9df0] border-0">
                        {member.user.role}
                      </Badge>
                      {isOwner && member.user.role !== "OWNER" && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveMember(member.userId)}
                          className="text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl"
                        >
                          <Trash2 size={16} />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
                {members.length === 0 && (
                  <div className="text-center py-12 bg-white/30 rounded-2xl">
                    <Users size={48} className="text-[#8a9df0]/30 mx-auto mb-3" />
                    <p className="text-slate-500">No members in this project yet.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
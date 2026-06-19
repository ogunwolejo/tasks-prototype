
"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { projectApi } from "@/services/project.service";
import { ProjectDetail, ProjectMember, SearchedUser, TechnicalRole } from "@/types/project.types";
import { DailyTask } from "@/types/daily-task.types";
import { useUserStore } from "@/stores/useUserStore";
import { toast } from "sonner";
import { getImageUrl } from "@/lib/helpers";
import {
  ArrowLeft,
  Users,
  UserPlus,
  Trash2,
  Loader2,
  Calendar,
  Activity,
  FileText,
  Edit,
  Archive,
  Plus,
  Search,
  X,
  Monitor,
  Server,
  Code,
  Palette,
  Shield,
  Wrench,
  Camera,
} from "lucide-react";

const roleIcons: Record<string, any> = {
  frontend: Monitor,
  backend: Server,
  fullstack: Code,
  designer: Palette,
  qa: Shield,
  devops: Wrench,
};

const roleColors: Record<string, string> = {
  frontend: "from-blue-400 to-cyan-400 text-blue-700 border-blue-200",
  backend: "from-green-400 to-emerald-400 text-green-700 border-green-200",
  fullstack: "from-purple-400 to-violet-400 text-purple-700 border-purple-200",
  designer: "from-pink-400 to-rose-400 text-pink-700 border-pink-200",
  qa: "from-yellow-400 to-amber-400 text-yellow-700 border-yellow-200",
  devops: "from-orange-400 to-red-400 text-orange-700 border-orange-200",
};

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
  const [deleting, setDeleting] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [allUsers, setAllUsers] = useState<SearchedUser[]>([]);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [selectedUser, setSelectedUser] = useState<SearchedUser | null>(null);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [technicalRoles, setTechnicalRoles] = useState<TechnicalRole[]>([]);
  const [addingMember, setAddingMember] = useState(false);

  const [uploadingProjectImage, setUploadingProjectImage] = useState(false);
  const [deletingProjectImage, setDeletingProjectImage] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);

  const fetchProject = async () => {
    try {
      setLoading(true);
      const [projectData, membersData, rolesData] = await Promise.all([
        projectApi.getById(projectId),
        projectApi.getMembers(projectId),
        projectApi.getTechnicalRoles(),
      ]);
      setProject(projectData);
      setMembers(membersData);
      setTechnicalRoles(rolesData);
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

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowUserDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchAllUsers = async () => {
    try {
      setLoadingUsers(true);
      const results = await projectApi.searchUsers("", projectId);
      setAllUsers(results);
    } catch {
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleProjectImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.match(/\/(jpg|jpeg|png)$/)) {
      return toast.error("Only JPG, JPEG, PNG allowed");
    }

    if (file.size > 5 * 1024 * 1024) {
      return toast.error("Image size must be less than 5MB");
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      try {
        setUploadingProjectImage(true);
        const result = await projectApi.updateImage(projectId, { image: base64 });
        setProject((prev: any) => (prev ? { ...prev, image: result.project.image } : prev));
        toast.success("Project image updated");
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Failed to upload image");
      } finally {
        setUploadingProjectImage(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteProjectImage = async () => {
    try {
      setDeletingProjectImage(true);
      const result = await projectApi.deleteImage(projectId);
      setProject((prev: any) => (prev ? { ...prev, image: result.project.image } : prev));
      toast.success("Project image removed");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to delete image");
    } finally {
      setDeletingProjectImage(false);
    }
  };

  const handleSelectUser = (user: SearchedUser) => {
    setSelectedUser(user);
    setSearchQuery(`${user.firstName} ${user.lastName}`);
    setSelectedRoleId("");
    setShowRoleModal(true);
  };

  const handleAddMember = async () => {
    if (!selectedUser) return;
    try {
      setAddingMember(true);
      await projectApi.addMember(projectId, {
        userId: selectedUser.id,
        technicalRoleId: selectedRoleId || undefined,
      });
      toast.success(`${selectedUser.firstName} ${selectedUser.lastName} added to project`);
      setSelectedUser(null);
      setSearchQuery("");
      setSelectedRoleId("");
      setShowRoleModal(false);
      setShowSearch(false);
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
      SUSPENDED: "bg-yellow-100 text-yellow-700",
      STOPPED: "bg-red-100 text-red-700",
    };
    return config[status] || config.TODO;
  };

  const getRoleBadgeStyle = (roleName: string) => {
    return roleColors[roleName.toLowerCase()] || "from-[#8a9df0]/30 to-[#E3D7FF]/30 text-[#8a9df0] border-[#8a9df0]/20";
  };

  const getRoleIcon = (roleName: string) => {
    return roleIcons[roleName.toLowerCase()] || Code;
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
    <>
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
                    <Badge
                      className={`${project.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-700"} border-0 shadow-sm`}
                    >
                      {project.status}
                    </Badge>
                  </div>
                  <p className="text-slate-500">{project.description || "No description"}</p>
                </div>
                {isOwner && (
                  <div className="flex gap-2 flex-wrap">
                    <Link href={`/dashboard/projects/${projectId}/edit`}>
                      <Button variant="outline" className="rounded-xl border-[#8a9df0] text-[#8a9df0] hover:bg-[#8a9df0]/10">
                        <Edit size={16} className="mr-2" />
                        Edit
                      </Button>
                    </Link>

                    <label className="cursor-pointer">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleProjectImageSelect}
                        disabled={uploadingProjectImage}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        className="rounded-xl border-[#8a9df0] text-[#8a9df0] hover:bg-[#8a9df0]/10"
                        asChild
                      >
                        <span>
                          <Camera size={16} className="mr-2" />
                          Change Image
                        </span>
                      </Button>
                    </label>

                    {project.image && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleDeleteProjectImage}
                        disabled={deletingProjectImage}
                        className="rounded-xl border-red-300 text-red-600 hover:bg-red-50"
                      >
                        {deletingProjectImage ? (
                          <Loader2 size={16} className="animate-spin mr-2" />
                        ) : (
                          <Trash2 size={16} className="mr-2" />
                        )}
                        Remove Image
                      </Button>
                    )}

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

              {project.image && (
                <div className="relative w-full h-48 sm:h-64 mb-6 rounded-3xl overflow-hidden shadow-lg border-4 border-white/80">
                  <img
                    src={getImageUrl(project.image) || ""}
                    alt={project.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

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
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-slate-500">{members.length} members</span>
                    {isOwner && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setShowSearch(!showSearch);
                          setSelectedUser(null);
                          setSearchQuery("");
                          setShowUserDropdown(false);
                          if (!showSearch) fetchAllUsers();
                        }}
                        className="rounded-xl border-[#8a9df0] text-[#8a9df0] hover:bg-[#8a9df0]/10"
                      >
                        <UserPlus size={16} className="mr-1" />
                        Add Member
                      </Button>
                    )}
                  </div>
                </div>

                {isOwner && showSearch && (
                  <div className="mb-6 bg-white/40 rounded-2xl p-4 border border-white/60 space-y-3">
                    <p className="text-sm font-medium text-slate-600">Search users to add</p>
                    <div className="relative" ref={searchRef}>
                      <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 z-10" />
                      <Input
                        value={searchQuery}
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                          setShowUserDropdown(true);
                          setSelectedUser(null);
                        }}
                        onFocus={() => {
                          setShowUserDropdown(true);
                          if (allUsers.length === 0) fetchAllUsers();
                        }}
                        placeholder="Search by name, email, or role..."
                        className="pl-10 pr-10 bg-white/50 border-white/60 focus-visible:ring-[#C8D9FC] rounded-xl h-12"
                        disabled={addingMember}
                      />
                      {searchQuery && (
                        <button
                          onClick={() => {
                            setSearchQuery("");
                            setSelectedUser(null);
                            setShowUserDropdown(false);
                          }}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 z-10"
                        >
                          <X size={16} />
                        </button>
                      )}

                      {showUserDropdown && (
                        <div className="absolute z-20 mt-1 w-full bg-white rounded-2xl border border-white/60 shadow-xl max-h-64 overflow-y-auto">
                          {loadingUsers ? (
                            <div className="flex justify-center py-6">
                              <Loader2 className="h-5 w-5 animate-spin text-[#8a9df0]" />
                            </div>
                          ) : allUsers.length === 0 ? (
                            <p className="text-sm text-slate-400 text-center py-6">No users available</p>
                          ) : (
                            allUsers
                              .filter((u) => {
                                if (!searchQuery.trim()) return true;
                                const q = searchQuery.toLowerCase();
                                return (
                                  u.firstName?.toLowerCase().includes(q) ||
                                  u.lastName?.toLowerCase().includes(q) ||
                                  u.email?.toLowerCase().includes(q) ||
                                  u.role?.toLowerCase().includes(q)
                                );
                              })
                              .map((u) => (
                                <button
                                  key={u.id}
                                  onClick={() => {
                                    handleSelectUser(u);
                                    setShowUserDropdown(false);
                                  }}
                                  className="w-full flex items-center gap-3 p-3 hover:bg-[#8a9df0]/5 transition-colors text-left border-b border-white/40 last:border-0"
                                >
                                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#8a9df0]/20 to-[#E3D7FF]/20 flex items-center justify-center text-[#8a9df0] font-bold text-sm shrink-0">
                                    {u.firstName?.[0]}{u.lastName?.[0]}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="font-medium text-slate-800 text-sm">
                                      {u.firstName} {u.lastName}
                                    </p>
                                    <p className="text-xs text-slate-500 truncate">{u.email}</p>
                                  </div>
                                  <div className="flex gap-1">
                                    {u.technicalRoles?.slice(0, 2).map((tr) => (
                                      <Badge key={tr.technicalRole.id} className="bg-white/60 border-0 text-[10px]">
                                        {tr.technicalRole.name}
                                      </Badge>
                                    ))}
                                    {(u.technicalRoles?.length || 0) > 2 && (
                                      <Badge className="bg-white/60 border-0 text-[10px]">+{u.technicalRoles!.length - 2}</Badge>
                                    )}
                                  </div>
                                  <Badge
                                    className={`${
                                      u.role === "OWNER"
                                        ? "bg-amber-100 text-amber-700"
                                        : u.role === "SUPPORTER"
                                        ? "bg-purple-100 text-purple-700"
                                        : "bg-[#8a9df0]/10 text-[#8a9df0]"
                                    } border-0 text-xs shrink-0`}
                                  >
                                    {u.role}
                                  </Badge>
                                </button>
                              ))
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  {members.map((member) => {
                    const memberRoles = member.user.technicalRoles || [];
                    return (
                      <div
                        key={member.id}
                        className="flex items-center justify-between bg-white/40 rounded-2xl p-4 border border-white/40 hover:border-[#8a9df0]/30 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#8a9df0]/20 to-[#E3D7FF]/20 flex items-center justify-center text-[#8a9df0] font-bold">
                            {member.user.firstName?.[0]}
                            {member.user.lastName?.[0]}
                          </div>
                          <div>
                            <p className="font-medium text-slate-800">
                              {member.user.firstName} {member.user.lastName}
                            </p>
                            <p className="text-xs text-slate-500">{member.user.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {memberRoles.map((tr) => {
                            const Icon = getRoleIcon(tr.technicalRole.name);
                            return (
                              <Badge
                                key={tr.technicalRole.id}
                                className={`bg-gradient-to-r ${getRoleBadgeStyle(tr.technicalRole.name)} border shadow-sm gap-1`}
                              >
                                <Icon size={12} />
                                {tr.technicalRole.name}
                              </Badge>
                            );
                          })}
                          {memberRoles.length === 0 && (
                            <span className="text-xs text-slate-400 italic">No role assigned</span>
                          )}
                          <Badge className="bg-[#8a9df0]/10 text-[#8a9df0] border-0 ml-2">{member.user.role}</Badge>
                          {isOwner && member.user.role !== "OWNER" && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleRemoveMember(member.userId)}
                              className="text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl ml-1"
                            >
                              <Trash2 size={16} />
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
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

      {showRoleModal && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowRoleModal(false)} />
          <div className="relative bg-white rounded-3xl shadow-2xl border border-white/60 w-full max-w-md p-6 sm:p-8 animate-in zoom-in-95 fade-in duration-200">
            <button
              onClick={() => setShowRoleModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X size={20} />
            </button>

            <div className="text-center mb-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#8a9df0]/20 to-[#E3D7FF]/20 flex items-center justify-center text-[#8a9df0] font-bold text-xl mx-auto mb-3">
                {selectedUser.firstName?.[0]}
                {selectedUser.lastName?.[0]}
              </div>
              <h3 className="text-lg font-bold text-slate-800">
                {selectedUser.firstName} {selectedUser.lastName}
              </h3>
              <p className="text-sm text-slate-500">{selectedUser.email}</p>
            </div>

            <p className="text-sm font-semibold text-slate-700 mb-4 text-center">Assign a technical role to this member</p>

            <div className="grid grid-cols-2 gap-3 mb-6">
              {technicalRoles.map((role) => {
                const Icon = getRoleIcon(role.name);
                const isSelected = selectedRoleId === role.id;
                return (
                  <button
                    key={role.id}
                    onClick={() => setSelectedRoleId(isSelected ? "" : role.id)}
                    className={`flex items-center gap-3 p-3 rounded-2xl border-2 transition-all duration-200 ${
                      isSelected
                        ? `bg-gradient-to-r ${getRoleBadgeStyle(role.name)} shadow-md scale-[1.02]`
                        : "bg-white/50 border-white/40 hover:border-[#8a9df0]/30 text-slate-600 hover:text-slate-800"
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                        isSelected ? "bg-white/40" : "bg-gradient-to-br from-[#8a9df0]/10 to-[#E3D7FF]/10"
                      }`}
                    >
                      <Icon size={18} className={isSelected ? "" : "text-[#8a9df0]"} />
                    </div>
                    <span className={`font-medium text-sm capitalize`}>{role.name}</span>
                    {isSelected && (
                      <div className="ml-auto w-5 h-5 rounded-full bg-white/60 flex items-center justify-center">
                        <div className="w-3 h-3 rounded-full bg-current" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex gap-3">
              <Button
                variant="ghost"
                onClick={() => setShowRoleModal(false)}
                className="flex-1 rounded-xl text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </Button>
              <Button
                onClick={handleAddMember}
                disabled={addingMember}
                className="flex-1 bg-gradient-to-r from-[#8a9df0] to-[#F995E1] hover:opacity-90 text-white rounded-xl shadow-md shadow-[#8a9df0]/20"
              >
                {addingMember ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add to Project"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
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
  ArrowLeft, Users, UserPlus, Trash2, Loader2, Calendar, Activity,
  FileText, Edit, Plus, Search, X, Monitor, Server, Code, Palette, Shield, Wrench, Camera,
  File, GitBranch, ExternalLink, Download, Paperclip,
} from "lucide-react";

const roleIcons: Record<string, any> = { frontend: Monitor, backend: Server, fullstack: Code, designer: Palette, qa: Shield, devops: Wrench };
const roleColors: Record<string, string> = {
  frontend: "from-blue-400 to-cyan-400 text-blue-700 border-blue-200",
  backend: "from-green-400 to-emerald-400 text-green-700 border-green-200",
  fullstack: "from-purple-400 to-violet-400 text-purple-700 border-purple-200",
  designer: "from-pink-400 to-rose-400 text-pink-700 border-pink-200",
  qa: "from-yellow-400 to-amber-400 text-yellow-700 border-yellow-200",
  devops: "from-orange-400 to-red-400 text-orange-700 border-orange-200",
};

export default function ProjectDetailPage() {
  const params = useParams(); const router = useRouter(); const projectId = params.id as string;
  const { user } = useUserStore(); const isOwner = user?.role === "OWNER";

  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [members, setMembers] = useState<ProjectMember[]>([]);
  const [recentTasks, setRecentTasks] = useState<DailyTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(""); const [allUsers, setAllUsers] = useState<SearchedUser[]>([]);
  const [showUserDropdown, setShowUserDropdown] = useState(false); const [loadingUsers, setLoadingUsers] = useState(false);
  const [showSearch, setShowSearch] = useState(false); const [selectedUser, setSelectedUser] = useState<SearchedUser | null>(null);
  const [showRoleModal, setShowRoleModal] = useState(false); const [selectedRoleId, setSelectedRoleId] = useState("");
  const [technicalRoles, setTechnicalRoles] = useState<TechnicalRole[]>([]); const [addingMember, setAddingMember] = useState(false);
  const [uploadingProjectImage, setUploadingProjectImage] = useState(false);
  const [deletingProjectImage, setDeletingProjectImage] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const fetchProject = async () => {
    try { setLoading(true); const [pd, md, rd] = await Promise.all([projectApi.getById(projectId), projectApi.getMembers(projectId), projectApi.getTechnicalRoles()]); setProject(pd); setMembers(md); setTechnicalRoles(rd); setRecentTasks(pd.dailyTasks || []); }
    catch (error: any) { toast.error(error.response?.data?.message || "Failed to load project"); router.push("/dashboard/projects"); }
    finally { setLoading(false); }
  };

  useEffect(() => { if (projectId) fetchProject(); }, [projectId]);
  useEffect(() => { const h = (e: MouseEvent) => { if (searchRef.current && !searchRef.current.contains(e.target as Node)) setShowUserDropdown(false); }; document.addEventListener("mousedown", h); return () => document.removeEventListener("mousedown", h); }, []);

  const fetchAllUsers = async () => { try { setLoadingUsers(true); setAllUsers(await projectApi.searchUsers("", projectId)); } catch {} finally { setLoadingUsers(false); } };
  const handleProjectImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => { const f = e.target.files?.[0]; if (!f) return; if (!f.type.match(/\/(jpg|jpeg|png)$/)) return toast.error("Only JPG, JPEG, PNG allowed"); if (f.size > 5*1024*1024) return toast.error("Max 5MB"); const r = new FileReader(); r.onload = async () => { try { setUploadingProjectImage(true); const res = await projectApi.updateImage(projectId, { image: r.result as string }); setProject((p: any) => p ? { ...p, image: res.project.image } : p); toast.success("Image updated"); } catch (er: any) { toast.error(er.response?.data?.message || "Failed"); } finally { setUploadingProjectImage(false); } }; r.readAsDataURL(f); };
  const handleDeleteProjectImage = async () => { try { setDeletingProjectImage(true); const res = await projectApi.deleteImage(projectId); setProject((p: any) => p ? { ...p, image: res.project.image } : p); toast.success("Image removed"); } catch (er: any) { toast.error(er.response?.data?.message || "Failed"); } finally { setDeletingProjectImage(false); } };
  const handleSelectUser = (u: SearchedUser) => { setSelectedUser(u); setSearchQuery(`${u.firstName} ${u.lastName}`); setSelectedRoleId(""); setShowRoleModal(true); };
  const handleAddMember = async () => { if (!selectedUser) return; try { setAddingMember(true); await projectApi.addMember(projectId, { userId: selectedUser.id, technicalRoleId: selectedRoleId || undefined }); toast.success("Member added"); setSelectedUser(null); setSearchQuery(""); setSelectedRoleId(""); setShowRoleModal(false); setShowSearch(false); fetchProject(); } catch (er: any) { toast.error(er.response?.data?.message || "Failed"); } finally { setAddingMember(false); } };
  const handleRemoveMember = async (uid: string) => { try { await projectApi.removeMember(projectId, uid); toast.success("Member removed"); fetchProject(); } catch (er: any) { toast.error(er.response?.data?.message || "Failed"); } };

  const getFileName = (path: string) => path.split("/").pop() || path;
  const getFileIcon = (path: string) => {
    const ext = path.split(".").pop()?.toLowerCase();
    if (["jpg","jpeg","png","gif","webp","svg"].includes(ext||"")) return <img src={getImageUrl(path)||""} alt="" className="w-8 h-8 rounded-lg object-cover" />;
    if (["pdf"].includes(ext||"")) return <File size={18} className="text-red-500" />;
    if (["doc","docx"].includes(ext||"")) return <File size={18} className="text-blue-500" />;
    if (["xls","xlsx","csv"].includes(ext||"")) return <File size={18} className="text-green-500" />;
    if (["zip","rar","tar","gz"].includes(ext||"")) return <File size={18} className="text-yellow-500" />;
    return <File size={18} className="text-slate-500" />;
  };

  if (loading) return <div className="flex items-center justify-center h-full"><Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" /></div>;
  if (!project) return null;

  return (
    <>
      <div className="flex flex-col h-full"><div className="flex-1 overflow-y-auto"><div className="w-full space-y-6">
        <button onClick={() => router.push("/dashboard/projects")} className="flex items-center gap-2 text-muted-foreground hover:text-[#8a9df0] group"><ArrowLeft size={20} className="group-hover:-translate-x-1" /><span>Back to Projects</span></button>

        <div className="bg-gradient-to-br from-white/70 via-white/50 to-[#E3D7FF]/20 backdrop-blur-xl rounded-3xl p-6 sm:p-8 border-2 border-white/60 shadow-xl shadow-purple-200/30">

          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-8">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl border-2 border-white/90 shadow-lg overflow-hidden bg-gradient-to-br from-[#8a9df0]/30 via-[#a78bfa]/30 to-[#F995E1]/30 shrink-0">
                {project.image ? <img src={getImageUrl(project.image)||""} alt={project.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#8a9df0]/20 to-[#F995E1]/20"><span className="text-xl font-bold text-[#8a9df0]">{project.name.charAt(0).toUpperCase()}</span></div>}
              </div>
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h2 className="text-2xl font-bold text-foreground">{project.name}</h2>
                  <Badge className={`${project.status==="ACTIVE"?"bg-gradient-to-r from-emerald-400 to-green-500 text-white":"bg-muted text-muted-foreground"} border-0 shadow-sm font-medium`}>{project.status}</Badge>
                </div>
                <p className="text-muted-foreground">{project.description || "No description"}</p>
              </div>
            </div>
            {isOwner && (
              <div className="flex gap-2 flex-wrap">
                <Link href={`/dashboard/projects/${projectId}/edit`}>
                  <Button className="bg-gradient-to-r from-[#8a9df0] via-[#a78bfa] to-[#F995E1] hover:opacity-90 text-white rounded-xl shadow-lg shadow-purple-300/50 hover:shadow-xl hover:shadow-purple-300/70 transition-all duration-300 font-semibold">
                    <Edit size={16} className="mr-2" />Edit Project
                  </Button>
                </Link>
                <label className="cursor-pointer">
                  <input type="file" accept="image/*" className="hidden" onChange={handleProjectImageSelect} disabled={uploadingProjectImage} />
                  <Button variant="outline" size="sm" className="rounded-xl border-2 border-[#8a9df0] text-[#8a9df0] hover:bg-[#8a9df0]/10 hover:border-[#a78bfa] font-medium transition-all" asChild>
                    <span><Camera size={16} className="mr-2" />Change Image</span>
                  </Button>
                </label>
                {project.image && (
                  <Button variant="outline" size="sm" onClick={handleDeleteProjectImage} disabled={deletingProjectImage} className="rounded-xl border-2 border-[#F995E1]/30 text-[#c73e8d] hover:bg-[#F995E1]/10 hover:border-[#F995E1] font-medium transition-all">
                    {deletingProjectImage ? <Loader2 size={16} className="animate-spin mr-2" /> : <Trash2 size={16} className="mr-2" />}Remove
                  </Button>
                )}
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            {[{i:Activity,c:"text-[#F995E1]",l:"Tasks",v:project._count?.dailyTasks||0,bg:"from-[#F995E1]/10 to-[#F995E1]/5"},{i:FileText,c:"text-[#8a9df0]",l:"Issues",v:project._count?.dailyIssues||0,bg:"from-[#8a9df0]/10 to-[#8a9df0]/5"},{i:Calendar,c:"text-[#a78bfa]",l:"Reports",v:project._count?.weeklyReports||0,bg:"from-[#a78bfa]/10 to-[#a78bfa]/5"},{i:Users,c:"text-emerald-500",l:"Members",v:members.length,bg:"from-emerald-100 to-emerald-50"}].map((s,k)=>(
              <div key={k} className={`bg-gradient-to-br ${s.bg} rounded-2xl p-4 border border-white/60`}>
                <s.i size={22} className={`${s.c} mb-2`} />
                <p className="text-2xl font-bold text-foreground">{s.v}</p>
                <p className="text-xs text-muted-foreground font-medium">{s.l}</p>
              </div>
            ))}
          </div>

          {/* Repositories */}
          {project.repositories && project.repositories.length > 0 && (
            <div className="border-t border-[#8a9df0]/20 pt-6 mb-8">
              <div className="flex items-center gap-3 mb-4">
                <GitBranch size={22} className="text-[#8a9df0]" />
                <h3 className="text-lg font-bold text-foreground">Repositories</h3>
                <Badge className="bg-[#8a9df0]/10 text-[#8a9df0] border-0">{project.repositories.length}</Badge>
              </div>
              <div className="flex flex-wrap gap-2">
                {project.repositories.map((repo, i) => (
                  <a key={i} href={repo} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 bg-[#8a9df0]/10 text-[#8a9df0] hover:bg-[#8a9df0]/20 transition-colors rounded-xl px-4 py-2.5">
                    <GitBranch size={14} />
                    <span className="text-sm truncate max-w-[300px]">{repo}</span>
                    <ExternalLink size={12} />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Documents */}
          {project.documents && project.documents.length > 0 && (
            <div className="border-t border-[#8a9df0]/20 pt-6 mb-8">
              <div className="flex items-center gap-3 mb-4">
                <Paperclip size={22} className="text-[#8a9df0]" />
                <h3 className="text-lg font-bold text-foreground">Documents</h3>
                <Badge className="bg-[#8a9df0]/10 text-[#8a9df0] border-0">{project.documents.length}</Badge>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {project.documents.map((doc, i) => (
                  <a key={i} href={getImageUrl(doc)||"#"} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 bg-white/40 rounded-2xl p-4 border border-white/60 hover:border-[#8a9df0]/30 hover:bg-white/60 transition-all group">
                    {getFileIcon(doc)}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{getFileName(doc)}</p>
                      <p className="text-xs text-muted-foreground">Click to open</p>
                    </div>
                    <Download size={14} className="text-[#8a9df0] opacity-0 group-hover:opacity-100 transition-opacity" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Tasks */}
          <div className="border-t border-[#8a9df0]/20 pt-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3"><Activity size={24} className="text-[#8a9df0]" /><h3 className="text-lg font-bold text-foreground">Recent Tasks</h3></div>
              <Link href={`/dashboard/daily-tasks/new?projectId=${projectId}`}>
                <Button variant="outline" size="sm" className="rounded-xl border-2 border-[#8a9df0] text-[#8a9df0] hover:bg-[#8a9df0]/10 font-medium"><Plus size={16} className="mr-1" />Add Task</Button>
              </Link>
            </div>
            <div className="space-y-3">
              {recentTasks.slice(0,5).map((t:any)=>(<Link key={t.id} href={`/dashboard/daily-tasks/${t.id}`}><div className="flex items-center justify-between bg-white/40 rounded-2xl p-4 border border-white/60 hover:border-[#8a9df0]/30 transition-colors"><div className="flex items-center gap-3"><span className="text-xs font-mono text-[#8a9df0] bg-[#8a9df0]/10 px-2 py-1 rounded-lg font-bold">#{t.taskNumber}</span><div><p className="font-medium text-foreground">{t.title}</p><p className="text-xs text-muted-foreground">{t.user?.firstName} {t.user?.lastName} • {new Date(t.taskDate).toLocaleDateString()}</p></div></div><Badge className={`${t.status==="DONE"?"bg-gradient-to-r from-emerald-400 to-green-500 text-white":t.status==="IN_PROGRESS"?"bg-gradient-to-r from-blue-400 to-cyan-500 text-white":"bg-muted text-muted-foreground"} border-0 shadow-sm font-medium`}>{t.status}</Badge></div></Link>))}
              {recentTasks.length===0 && <div className="text-center py-12 bg-white/30 rounded-2xl"><Activity size={48} className="text-[#8a9df0]/30 mx-auto mb-3" /><p className="text-muted-foreground">No tasks yet</p></div>}
            </div>
          </div>

          {/* Members */}
          <div className="border-t border-[#8a9df0]/20 pt-8 mt-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3"><Users size={24} className="text-[#8a9df0]" /><h3 className="text-lg font-bold text-foreground">Project Members</h3></div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">{members.length} members</span>
                {isOwner && (
                  <Button variant="outline" size="sm" onClick={() => { setShowSearch(!showSearch); setSelectedUser(null); setSearchQuery(""); setShowUserDropdown(false); if (!showSearch) fetchAllUsers(); }} className="rounded-xl border-2 border-[#8a9df0] text-[#8a9df0] hover:bg-[#8a9df0]/10 font-medium">
                    <UserPlus size={16} className="mr-1" />Add Member
                  </Button>
                )}
              </div>
            </div>

            {isOwner && showSearch && (
              <div className="mb-6 bg-white/40 rounded-2xl p-4 border border-[#8a9df0]/20 space-y-3">
                <p className="text-sm font-medium text-foreground">Search users to add</p>
                <div className="relative" ref={searchRef}>
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground z-10" />
                  <Input value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setShowUserDropdown(true); setSelectedUser(null); }} onFocus={() => { setShowUserDropdown(true); if (allUsers.length===0) fetchAllUsers(); }} placeholder="Search by name, email, or role..." className="pl-10 pr-10 bg-white/50 border-2 border-[#8a9df0]/20 focus-visible:border-[#8a9df0] rounded-xl h-12" disabled={addingMember} />
                  {searchQuery && <button onClick={() => { setSearchQuery(""); setSelectedUser(null); setShowUserDropdown(false); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground z-10"><X size={16} /></button>}
                  {showUserDropdown && (
                    <div className="absolute z-20 mt-1 w-full bg-white rounded-2xl border border-[#8a9df0]/20 shadow-xl max-h-64 overflow-y-auto">
                      {loadingUsers ? <div className="flex justify-center py-6"><Loader2 className="h-5 w-5 animate-spin text-[#8a9df0]" /></div> : allUsers.length===0 ? <p className="text-sm text-muted-foreground text-center py-6">No users available</p> : allUsers.filter((u) => { if (!searchQuery.trim()) return true; const q = searchQuery.toLowerCase(); return u.firstName?.toLowerCase().includes(q) || u.lastName?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q) || u.role?.toLowerCase().includes(q); }).map((u) => (
                        <button key={u.id} onClick={() => { handleSelectUser(u); setShowUserDropdown(false); }} className="w-full flex items-center gap-3 p-3 hover:bg-[#8a9df0]/5 transition-colors text-left border-b border-white/40 last:border-0">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#8a9df0]/20 to-[#F995E1]/20 flex items-center justify-center text-[#8a9df0] font-bold text-sm shrink-0">{u.firstName?.[0]}{u.lastName?.[0]}</div>
                          <div className="flex-1 min-w-0"><p className="font-medium text-foreground text-sm">{u.firstName} {u.lastName}</p><p className="text-xs text-muted-foreground truncate">{u.email}</p></div>
                          <div className="flex gap-1">{u.technicalRoles?.slice(0,2).map((tr:any) => (<Badge key={tr.technicalRole.id} className="bg-white/60 border-0 text-[10px]">{tr.technicalRole.name}</Badge>))}{(u.technicalRoles?.length||0)>2 && <Badge className="bg-white/60 border-0 text-[10px]">+{u.technicalRoles!.length-2}</Badge>}</div>
                          <Badge className={`${u.role==="OWNER"?"bg-amber-100 text-amber-700":u.role==="SUPPORTER"?"bg-purple-100 text-purple-700":"bg-[#8a9df0]/10 text-[#8a9df0]"} border-0 text-xs shrink-0`}>{u.role}</Badge>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="space-y-3">
              {members.map((member) => {
                const memberRoles = member.user.technicalRoles || [];
                return (
                  <div key={member.id} className="flex items-center justify-between bg-white/40 rounded-2xl p-4 border border-white/60 hover:border-[#8a9df0]/30 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#8a9df0]/20 to-[#F995E1]/20 flex items-center justify-center text-[#8a9df0] font-bold">{member.user.firstName?.[0]}{member.user.lastName?.[0]}</div>
                      <div><p className="font-medium text-foreground">{member.user.firstName} {member.user.lastName}</p><p className="text-xs text-muted-foreground">{member.user.email}</p></div>
                    </div>
                    <div className="flex items-center gap-2">
                      {memberRoles.map((tr) => { const Icon = roleIcons[tr.technicalRole.name.toLowerCase()] || Code; return <Badge key={tr.technicalRole.id} className={`bg-gradient-to-r ${roleColors[tr.technicalRole.name.toLowerCase()] || "from-[#8a9df0]/30 to-[#F995E1]/30 text-[#8a9df0] border-[#8a9df0]/20"} border shadow-sm gap-1`}><Icon size={12} />{tr.technicalRole.name}</Badge>; })}
                      {memberRoles.length===0 && <span className="text-xs text-muted-foreground italic">No role assigned</span>}
                      <Badge className="bg-[#8a9df0]/10 text-[#8a9df0] border-0 ml-2 font-medium">{member.user.role}</Badge>
                      {isOwner && member.user.role!=="OWNER" && <Button variant="ghost" size="icon" onClick={() => handleRemoveMember(member.userId)} className="text-muted-foreground hover:text-red-500 hover:bg-red-50 rounded-xl ml-1"><Trash2 size={16} /></Button>}
                    </div>
                  </div>
                );
              })}
              {members.length===0 && <div className="text-center py-12 bg-white/30 rounded-2xl"><Users size={48} className="text-[#8a9df0]/30 mx-auto mb-3" /><p className="text-muted-foreground">No members yet</p></div>}
            </div>
          </div>
        </div>

      </div></div></div>

      {/* Role Assignment Modal */}
      {showRoleModal && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowRoleModal(false)} />
          <div className="relative bg-white rounded-3xl shadow-2xl border border-white/60 w-full max-w-md p-6 sm:p-8 animate-in zoom-in-95 fade-in duration-200">
            <button onClick={() => setShowRoleModal(false)} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"><X size={20} /></button>

            <div className="text-center mb-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#8a9df0]/20 to-[#F995E1]/20 flex items-center justify-center text-[#8a9df0] font-bold text-xl mx-auto mb-3">
                {selectedUser.firstName?.[0]}{selectedUser.lastName?.[0]}
              </div>
              <h3 className="text-lg font-bold text-foreground">{selectedUser.firstName} {selectedUser.lastName}</h3>
              <p className="text-sm text-muted-foreground">{selectedUser.email}</p>
            </div>

            <p className="text-sm font-semibold text-foreground mb-4 text-center">Assign a technical role to this member</p>

            <div className="grid grid-cols-2 gap-3 mb-6">
              {technicalRoles.map((role) => {
                const Icon = roleIcons[role.name.toLowerCase()] || Code;
                const isSelected = selectedRoleId === role.id;
                return (
                  <button key={role.id} onClick={() => setSelectedRoleId(isSelected ? "" : role.id)}
                    className={`flex items-center gap-3 p-3 rounded-2xl border-2 transition-all duration-200 ${
                      isSelected ? `bg-gradient-to-r ${roleColors[role.name.toLowerCase()] || "from-[#8a9df0]/30 to-[#F995E1]/30 text-[#8a9df0]"} shadow-md scale-[1.02]`
                      : "bg-white/50 border-white/40 hover:border-[#8a9df0]/30 text-muted-foreground hover:text-foreground"
                    }`}>
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${isSelected ? "bg-white/40" : "bg-gradient-to-br from-[#8a9df0]/10 to-[#F995E1]/10"}`}>
                      <Icon size={18} className={isSelected ? "" : "text-[#8a9df0]"} />
                    </div>
                    <span className="font-medium text-sm capitalize">{role.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex gap-3">
              <Button variant="ghost" onClick={() => setShowRoleModal(false)} className="flex-1 rounded-xl text-muted-foreground hover:bg-muted">Cancel</Button>
              <Button onClick={handleAddMember} disabled={addingMember} className="flex-1 bg-gradient-to-r from-[#8a9df0] via-[#a78bfa] to-[#F995E1] text-white rounded-xl shadow-lg shadow-purple-300/50 font-semibold">
                {addingMember ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add to Project"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
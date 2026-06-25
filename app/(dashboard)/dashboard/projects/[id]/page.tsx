"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { projectApi } from "@/services/project.service";
import { useUserStore } from "@/stores/useUserStore";
import { toast } from "sonner";
import { getImageUrl } from "@/lib/helpers";
import {
  ArrowLeft, Users, UserPlus, Trash2, Loader2, Calendar, Activity,
  FileText, Plus, Search, X, Code, Shield, Camera, GitBranch, 
  ExternalLink, Download, Paperclip, Ticket, AlertCircle, Clock, CheckCircle2,
} from "lucide-react";

export default function ProjectDetailPage() {
  const params = useParams(); 
  const router = useRouter(); 
  const projectId = params.id as string;
  const { user } = useUserStore(); 
  const isOwner = user?.role === "OWNER";

  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState(""); 
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [showUserDropdown, setShowUserDropdown] = useState(false); 
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [showRoleModal, setShowRoleModal] = useState(false); 
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [technicalRoles, setTechnicalRoles] = useState<any[]>([]); 
  const [addingMember, setAddingMember] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const fetchProject = async () => {
    try { 
      setLoading(true); 
      const [pd, roles] = await Promise.all([
        projectApi.getById(projectId), 
        projectApi.getTechnicalRoles()
      ]); 
      setProject(pd); 
      setTechnicalRoles(roles); 
    } catch (error: any) { 
      toast.error(error.response?.data?.message || "Failed to load project"); 
      router.push("/dashboard/projects"); 
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => { if (projectId) fetchProject(); }, [projectId]);
  useEffect(() => { 
    const h = (e: MouseEvent) => { 
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setShowUserDropdown(false); 
    }; 
    document.addEventListener("mousedown", h); 
    return () => document.removeEventListener("mousedown", h); 
  }, []);

  const fetchAllUsers = async () => { 
    try { setLoadingUsers(true); setAllUsers(await projectApi.searchUsers("", projectId)); } 
    catch {} finally { setLoadingUsers(false); } 
  };

  const handleSelectUser = (u: any) => { 
    setSelectedUser(u); 
    setSearchQuery(`${u.firstName} ${u.lastName}`); 
    setSelectedRoleId(""); 
    setShowRoleModal(true); 
  };

  const handleAddMember = async () => { 
    if (!selectedUser) return; 
    try { 
      setAddingMember(true); 
      await projectApi.addMember(projectId, { userId: selectedUser.id, technicalRoleId: selectedRoleId || undefined }); 
      toast.success("Member added"); 
      setSelectedUser(null); setSearchQuery(""); setSelectedRoleId(""); setShowRoleModal(false); setShowSearch(false); 
      fetchProject(); 
    } catch (er: any) { 
      toast.error(er.response?.data?.message || "Failed"); 
    } finally { setAddingMember(false); } 
  };

  const handleRemoveMember = async (uid: string) => { 
    try { await projectApi.removeMember(projectId, uid); toast.success("Member removed"); fetchProject(); } 
    catch (er: any) { toast.error(er.response?.data?.message || "Failed"); } 
  };

  const getFileName = (path: string) => path.split("/").pop() || path;

  if (loading) return <div className="flex items-center justify-center h-full w-full"><Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" /></div>;
  if (!project) return null;

  const members = project.members || [];
  const recentTasks = project.dailyTasks || [];
  const recentTickets = project.tickets || [];
  const recentIssues = project.dailyIssues || [];

  return (
    <>
      <div className="flex flex-col h-full w-full overflow-hidden">
        <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] w-full">
          <div className="w-full space-y-6">
            
            <button onClick={() => router.push("/dashboard/projects")} className="flex items-center gap-2 text-slate-500 hover:text-[#8a9df0] group">
              <ArrowLeft size={20} className="group-hover:-translate-x-1" />
              <span>Back to Projects</span>
            </button>

            <div className="bg-gradient-to-br from-white/70 via-white/50 to-[#E3D7FF]/20 backdrop-blur-xl rounded-3xl p-6 sm:p-8 border-2 border-white/60 shadow-xl shadow-purple-200/30 w-full">

              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-8 w-full">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl border-2 border-white/90 shadow-lg overflow-hidden bg-gradient-to-br from-[#8a9df0]/30 via-[#a78bfa]/30 to-[#F995E1]/30 shrink-0">
                    {project.image ? (
                      <img src={getImageUrl(project.image)||""} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xl font-bold text-[#8a9df0] bg-gradient-to-br from-[#8a9df0]/20 to-[#F995E1]/20">
                        {project.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-1 flex-wrap">
                      <h2 className="text-2xl font-bold text-slate-800">{project.name}</h2>
                      <Badge className={`${project.status==="ACTIVE"?"bg-gradient-to-r from-emerald-400 to-green-500 text-white":"bg-slate-100 text-slate-600"} border-0`}>
                        {project.status}
                      </Badge>
                    </div>
                    {isOwner && (
                      <div className="flex gap-2 mt-2">
                        <label className="cursor-pointer">
                          <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                            const f = e.target.files?.[0]; if (!f) return;
                            const r = new FileReader(); 
                            r.onload = async () => { 
                              try { 
                                const res = await projectApi.updateImage(projectId, { image: r.result as string }); 
                                setProject((p: any) => p ? { ...p, image: res.project.image } : p); 
                                toast.success("Image updated"); 
                              } catch {} 
                            }; 
                            r.readAsDataURL(f);
                          }} />
                          <Button variant="outline" size="sm" className="rounded-xl border-[#8a9df0]/40 text-[#8a9df0] text-xs gap-1" asChild>
                            <span><Camera size={12} />Change Image</span>
                          </Button>
                        </label>
                      </div>
                    )}
                  </div>
                </div>
                {isOwner && (
                  <Link href={`/dashboard/projects/${projectId}/edit`}>
                    <Button className="bg-gradient-to-r from-[#8a9df0] to-[#F995E1] text-white rounded-xl text-sm gap-2">
                      Edit Project
                    </Button>
                  </Link>
                )}
              </div>

              {project.description && (
                <div className="mb-8 bg-white/40 rounded-2xl p-5 border border-white/60 w-full">
                  <h3 className="text-sm font-semibold text-slate-600 mb-2">About this project</h3>
                  <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-wrap break-words">{project.description}</p>
                </div>
              )}

              {project.repositories && project.repositories.length > 0 && (
                <div className="mb-8 w-full">
                  <div className="flex items-center gap-2 mb-3">
                    <GitBranch size={18} className="text-[#8a9df0]" />
                    <h3 className="text-lg font-bold text-slate-800">Repositories</h3>
                    <Badge className="bg-[#8a9df0]/10 text-[#8a9df0] border-0 text-xs">{project.repositories.length}</Badge>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {project.repositories.map((repo: string, i: number) => (
                      <a key={i} href={repo} target="_blank" rel="noopener noreferrer" 
                        className="flex items-center gap-2 bg-white/60 border border-white/70 rounded-xl px-4 py-2.5 text-sm text-[#8a9df0] hover:bg-white/80 transition-all">
                        <GitBranch size={14} />
                        <span className="truncate max-w-[250px]">{repo}</span>
                        <ExternalLink size={12} />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {project.documents && project.documents.length > 0 && (
                <div className="mb-8 w-full">
                  <div className="flex items-center gap-2 mb-3">
                    <Paperclip size={18} className="text-[#8a9df0]" />
                    <h3 className="text-lg font-bold text-slate-800">Documents</h3>
                    <Badge className="bg-[#8a9df0]/10 text-[#8a9df0] border-0 text-xs">{project.documents.length}</Badge>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {project.documents.map((doc: string, i: number) => (
                      <a key={i} href={getImageUrl(doc)||"#"} target="_blank" rel="noopener noreferrer" 
                        className="flex items-center gap-3 bg-white/40 rounded-2xl p-4 border border-white/60 hover:border-[#8a9df0]/30 hover:bg-white/60 transition-all group w-full">
                        <div className="w-10 h-10 rounded-xl bg-[#8a9df0]/10 flex items-center justify-center shrink-0">
                          <Download size={18} className="text-[#8a9df0]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-700 truncate">{getFileName(doc)}</p>
                          <p className="text-xs text-slate-400">Click to download</p>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <div className="border-t border-[#8a9df0]/20 pt-6 mb-8 w-full">
                <div className="flex items-center justify-between mb-4 w-full">
                  <div className="flex items-center gap-2">
                    <Users size={20} className="text-[#8a9df0]" />
                    <h3 className="text-lg font-bold text-slate-800">Project Members</h3>
                    <Badge className="bg-[#8a9df0]/10 text-[#8a9df0] border-0 text-xs">{members.length}</Badge>
                  </div>
                  {isOwner && (
                    <Button variant="outline" size="sm" onClick={() => { setShowSearch(!showSearch); if (!showSearch) fetchAllUsers(); }} 
                      className="rounded-xl border-[#8a9df0]/40 text-[#8a9df0] text-xs gap-1">
                      <UserPlus size={14} />Add Member
                    </Button>
                  )}
                </div>

                {isOwner && showSearch && (
                  <div className="mb-4 bg-white/40 rounded-2xl p-4 border border-[#8a9df0]/20 w-full" ref={searchRef}>
                    <div className="relative w-full">
                      <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 z-10" />
                      <Input value={searchQuery} 
                        onChange={(e) => { setSearchQuery(e.target.value); setShowUserDropdown(true); }} 
                        onFocus={() => setShowUserDropdown(true)} 
                        placeholder="Search by name or email..." 
                        className="pl-9 pr-8 bg-white/60 border border-white/70 rounded-xl h-10 text-sm w-full" />
                      {searchQuery && <button onClick={() => { setSearchQuery(""); setShowUserDropdown(false); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"><X size={14} /></button>}
                    </div>
                    {showUserDropdown && (
                      <div className="mt-2 bg-white rounded-2xl border border-white/70 shadow-xl max-h-48 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] w-full">
                        {loadingUsers ? (
                          <div className="flex justify-center py-4">
                            <Loader2 className="h-4 w-4 animate-spin text-[#8a9df0]" />
                          </div>
                        ) : (
                          allUsers.filter(u => !searchQuery.trim() || `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(searchQuery.toLowerCase())).map(u => (
                            <button key={u.id} onClick={() => { handleSelectUser(u); setShowUserDropdown(false); }} 
                              className="w-full flex items-center gap-3 p-3 hover:bg-[#8a9df0]/5 text-left border-b border-slate-100 last:border-0">
                              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#8a9df0]/20 to-[#F995E1]/20 flex items-center justify-center text-[#8a9df0] font-bold text-xs shrink-0">
                                {u.firstName?.[0]}{u.lastName?.[0]}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium">{u.firstName} {u.lastName}</p>
                                <p className="text-xs text-slate-400 truncate">{u.email}</p>
                              </div>
                              <Badge className="bg-[#8a9df0]/10 text-[#8a9df0] border-0 text-[10px]">{u.role}</Badge>
                            </button>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                )}

                <div className="space-y-2 w-full">
                  {members.map((member: any) => (
                    <div key={member.id} className="flex items-center justify-between bg-white/40 rounded-2xl p-3 border border-white/60 w-full">
                      <div className="flex items-center gap-3 min-w-0">
                        {member.user.profileImage ? (
                          <img src={getImageUrl(member.user.profileImage)} alt="" className="w-9 h-9 rounded-xl object-cover ring-2 ring-white shrink-0" />
                        ) : (
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#8a9df0]/20 to-[#F995E1]/20 flex items-center justify-center text-[#8a9df0] font-bold text-sm shrink-0">
                            {member.user.firstName?.[0]}{member.user.lastName?.[0]}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-medium text-sm text-slate-700 truncate">{member.user.firstName} {member.user.lastName}</p>
                          <p className="text-xs text-slate-400 truncate">{member.user.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge className="bg-[#8a9df0]/10 text-[#8a9df0] border-0 text-xs">{member.user.role}</Badge>
                        {isOwner && member.user.role !== "OWNER" && (
                          <Button variant="ghost" size="icon" onClick={() => handleRemoveMember(member.userId)} className="text-slate-400 hover:text-red-500 rounded-lg">
                            <Trash2 size={14} />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#8a9df0]/20 pt-6 mb-8 w-full">
                <div className="flex items-center justify-between mb-4 w-full">
                  <div className="flex items-center gap-2">
                    <Activity size={20} className="text-[#8a9df0]" />
                    <h3 className="text-lg font-bold text-slate-800">Recent Tasks</h3>
                    <Badge className="bg-[#8a9df0]/10 text-[#8a9df0] border-0 text-xs">{recentTasks.length}</Badge>
                  </div>
                  <Link href={`/dashboard/daily-tasks/new?projectId=${projectId}`}>
                    <Button variant="outline" size="sm" className="rounded-xl border-[#8a9df0]/40 text-[#8a9df0] text-xs gap-1">
                      <Plus size={14} />Add Task
                    </Button>
                  </Link>
                </div>
                {recentTasks.length === 0 ? (
                  <div className="text-center py-8 bg-white/30 rounded-2xl w-full">
                    <Activity size={36} className="text-[#8a9df0]/30 mx-auto mb-2" />
                    <p className="text-sm text-slate-400">No tasks yet</p>
                  </div>
                ) : (
                  <div className="space-y-2 w-full">
                    {recentTasks.map((task: any) => (
                      <Link key={task.id} href={`/dashboard/daily-tasks/${task.id}`} 
                        className="flex items-center justify-between bg-white/40 rounded-2xl p-4 border border-white/60 hover:border-[#8a9df0]/30 transition-all w-full">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-xs font-mono font-bold text-[#8a9df0] bg-[#8a9df0]/10 px-2 py-1 rounded-lg shrink-0">#{task.taskNumber}</span>
                          <div className="min-w-0">
                            <p className="font-medium text-sm text-slate-700 truncate">{task.title}</p>
                            <p className="text-xs text-slate-400 truncate">{task.user?.firstName} {task.user?.lastName}</p>
                          </div>
                        </div>
                        <Badge className={`text-xs border-0 shrink-0 ${task.status==="DONE"?"bg-green-100 text-green-700":"bg-blue-100 text-blue-700"}`}>{task.status}</Badge>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="border-t border-[#8a9df0]/20 pt-6 mb-8 w-full">
                <div className="flex items-center justify-between mb-4 w-full">
                  <div className="flex items-center gap-2">
                    <Ticket size={20} className="text-purple-500" />
                    <h3 className="text-lg font-bold text-slate-800">Recent Tickets</h3>
                    <Badge className="bg-purple-100 text-purple-600 border-0 text-xs">{recentTickets.length}</Badge>
                  </div>
                  <Link href={`/dashboard/tickets/new`}>
                    <Button variant="outline" size="sm" className="rounded-xl border-purple-300 text-purple-600 text-xs gap-1">
                      <Plus size={14} />New Ticket
                    </Button>
                  </Link>
                </div>
                {recentTickets.length === 0 ? (
                  <div className="text-center py-8 bg-white/30 rounded-2xl w-full">
                    <Ticket size={36} className="text-purple-300 mx-auto mb-2" />
                    <p className="text-sm text-slate-400">No tickets yet</p>
                  </div>
                ) : (
                  <div className="space-y-2 w-full">
                    {recentTickets.map((ticket: any) => (
                      <Link key={ticket.id} href={`/dashboard/tickets/${ticket.id}`} 
                        className="flex items-center justify-between bg-white/40 rounded-2xl p-4 border border-white/60 hover:border-purple-200 transition-all w-full">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-xs font-mono font-bold text-purple-500 bg-purple-50 px-2 py-1 rounded-lg shrink-0">#{ticket.ticketNumber}</span>
                          <div className="min-w-0">
                            <p className="font-medium text-sm text-slate-700 truncate">{ticket.title}</p>
                            <p className="text-xs text-slate-400 truncate">{ticket.requester?.firstName} {ticket.requester?.lastName}</p>
                          </div>
                        </div>
                        <Badge className={`text-xs border-0 shrink-0 ${
                          ticket.status==="PENDING"?"bg-yellow-100 text-yellow-700":
                          ticket.status==="DONE"?"bg-green-100 text-green-700":
                          ticket.status==="IN_PROGRESS"?"bg-orange-100 text-orange-700":
                          "bg-blue-100 text-blue-700"
                        }`}>{ticket.status}</Badge>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="border-t border-[#8a9df0]/20 pt-6 w-full">
                <div className="flex items-center justify-between mb-4 w-full">
                  <div className="flex items-center gap-2">
                    <AlertCircle size={20} className="text-red-400" />
                    <h3 className="text-lg font-bold text-slate-800">Recent Issues</h3>
                    <Badge className="bg-red-50 text-red-600 border-0 text-xs">{recentIssues.length}</Badge>
                  </div>
                  <Link href={`/dashboard/issues/new`}>
                    <Button variant="outline" size="sm" className="rounded-xl border-red-200 text-red-500 text-xs gap-1">
                      <Plus size={14} />New Issue
                    </Button>
                  </Link>
                </div>
                {recentIssues.length === 0 ? (
                  <div className="text-center py-8 bg-white/30 rounded-2xl w-full">
                    <AlertCircle size={36} className="text-red-200 mx-auto mb-2" />
                    <p className="text-sm text-slate-400">No issues yet</p>
                  </div>
                ) : (
                  <div className="space-y-2 w-full">
                    {recentIssues.map((issue: any) => (
                      <Link key={issue.id} href={`/dashboard/issues/${issue.id}`} 
                        className="flex items-center justify-between bg-white/40 rounded-2xl p-4 border border-white/60 hover:border-red-200 transition-all w-full">
                        <div className="flex items-center gap-3 min-w-0">
                          <AlertCircle size={16} className="text-red-400 shrink-0" />
                          <div className="min-w-0">
                            <p className="font-medium text-sm text-slate-700 truncate max-w-[300px]">{issue.issue}</p>
                            <p className="text-xs text-slate-400 truncate">{issue.user?.firstName} {issue.user?.lastName}</p>
                          </div>
                        </div>
                        <Badge className={`text-xs border-0 shrink-0 ${
                          issue.status==="OPEN"?"bg-red-100 text-red-700":
                          issue.status==="RESOLVED"?"bg-green-100 text-green-700":
                          "bg-yellow-100 text-yellow-700"
                        }`}>{issue.status}</Badge>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

            </div>
          </div>
        </div>
      </div>

      {showRoleModal && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowRoleModal(false)} />
          <div className="relative bg-white rounded-3xl shadow-2xl border border-white/60 w-full max-w-md p-6">
            <button onClick={() => setShowRoleModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"><X size={20} /></button>
            <div className="text-center mb-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#8a9df0]/20 to-[#F995E1]/20 flex items-center justify-center text-[#8a9df0] font-bold text-xl mx-auto mb-3">
                {selectedUser.firstName?.[0]}{selectedUser.lastName?.[0]}
              </div>
              <h3 className="text-lg font-bold">{selectedUser.firstName} {selectedUser.lastName}</h3>
              <p className="text-sm text-slate-400">{selectedUser.email}</p>
            </div>
            <p className="text-sm font-semibold mb-4 text-center">Assign a technical role</p>
            <div className="grid grid-cols-2 gap-2 mb-6">
              {technicalRoles.map((role: any) => (
                <button key={role.id} onClick={() => setSelectedRoleId(selectedRoleId === role.id ? "" : role.id)}
                  className={`p-3 rounded-xl border-2 text-sm font-medium transition-all ${
                    selectedRoleId === role.id ? "border-[#8a9df0] bg-[#8a9df0]/10 text-[#8a9df0]" : "border-slate-200 text-slate-600 hover:border-[#8a9df0]/30"
                  }`}>
                  {role.name}
                </button>
              ))}
            </div>
            <div className="flex gap-3">
              <Button variant="ghost" onClick={() => setShowRoleModal(false)} className="flex-1 rounded-xl">Cancel</Button>
              <Button onClick={handleAddMember} disabled={addingMember} className="flex-1 bg-gradient-to-r from-[#8a9df0] to-[#F995E1] text-white rounded-xl">
                {addingMember ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add Member"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
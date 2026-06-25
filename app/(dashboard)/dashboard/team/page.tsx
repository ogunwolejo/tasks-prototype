"use client";

import { useEffect, useState } from "react";
import { authApi } from "@/services/auth.service";
import { projectApi } from "@/services/project.service";
import { useUserStore } from "@/stores/useUserStore";
import { getImageUrl } from "@/lib/helpers";
import { Badge } from "@/components/ui/badge";
import {
  Loader2, Mail, Phone, Camera, MessageCircle, Briefcase, Code, Globe, ArrowLeft, Users,
  Sparkles, Star, Shield, Crown, Calendar, FolderKanban, Tag, X,
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

export default function TeamPage() {
  const { user: currentUser } = useUserStore();
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<any>(null);
  const [showModal, setShowModal] = useState<"projects" | "roles" | null>(null);
  const [modalData, setModalData] = useState<any[]>([]);
  const [allProjects, setAllProjects] = useState<any[]>([]);

  useEffect(() => { fetchMembers(); fetchAllProjects(); }, []);

  const fetchMembers = async () => {
    try { 
      setLoading(true); 
      const users = await authApi.getAllUsers(); 
      setMembers(users); 
    } catch (error: any) { 
      toast.error(error?.response?.data?.message || "Failed to load team");
    } finally { 
      setLoading(false); 
    }
  };

  const fetchAllProjects = async () => {
    try {
      const res = await projectApi.getAll(1, 100);
      setAllProjects(res.data);
    } catch {}
  };

  const getMemberProjectCount = (memberId: string) => {
    return allProjects.filter((p: any) => 
      p.members?.some((m: any) => m.userId === memberId)
    ).length;
  };

  const getMemberProjects = (memberId: string) => {
    return allProjects.filter((p: any) => 
      p.members?.some((m: any) => m.userId === memberId)
    );
  };

  const handleShowProjects = (member: any) => {
    const projects = getMemberProjects(member.id);
    setModalData(projects);
    setShowModal("projects");
  };

  const handleShowRoles = (member: any) => {
    setModalData(member.technicalRoles || []);
    setShowModal("roles");
  };

  const getRoleBadge = (role: string) => {
    if (role === "OWNER") return <Badge className="bg-gradient-to-r from-amber-400 to-orange-500 text-white border-0 gap-1"><Crown size={10} />Owner</Badge>;
    if (role === "SUPPORTER") return <Badge className="bg-gradient-to-r from-[#c73e8d] to-[#F995E1] text-white border-0 gap-1"><Shield size={10} />Supporter</Badge>;
    return <Badge className="bg-gradient-to-r from-[#8a9df0] to-[#a78bfa] text-white border-0 gap-1"><Star size={10} />Employee</Badge>;
  };

  if (selected && !showModal) {
    const projectCount = getMemberProjectCount(selected.id);
    
    return (
      <div className="flex flex-col h-full w-full overflow-hidden">
        <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] w-full">
          <div className="w-full space-y-6">
            
            <button onClick={() => setSelected(null)} className="flex items-center gap-2 text-slate-500 hover:text-[#F995E1] transition-colors group">
              <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
              <span className="text-sm">Back to Team</span>
            </button>

            <div className="bg-white/50 backdrop-blur-xl border border-white/60 rounded-3xl p-6 sm:p-10 shadow-xl overflow-hidden relative w-full">
              <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-[#F995E1]/10 to-transparent rounded-full -translate-y-1/2 translate-x-1/4" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-[#8a9df0]/10 to-transparent rounded-full translate-y-1/2 -translate-x-1/4" />
              
              <div className="relative flex flex-col md:flex-row items-center md:items-start gap-8 w-full">
                <div className="relative shrink-0">
                  <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl border-4 border-white shadow-2xl overflow-hidden bg-gradient-to-br from-[#F995E1]/30 via-[#c73e8d]/30 to-[#8a9df0]/30">
                    {selected.profileImage ? (
                      <img src={getImageUrl(selected.profileImage) || ""} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl font-bold text-white bg-gradient-to-br from-[#F995E1] via-[#c73e8d] to-[#8a9df0]">
                        {selected.firstName?.[0]}{selected.lastName?.[0]}
                      </div>
                    )}
                  </div>
                  <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-white shadow-lg flex items-center justify-center border-2 border-[#F995E1]/30">
                    <Sparkles size={14} className="text-[#F995E1]" />
                  </div>
                </div>

                <div className="flex-1 text-center md:text-left w-full">
                  <h2 className="text-2xl sm:text-3xl font-bold text-slate-800">
                    {selected.firstName} {selected.lastName}
                  </h2>
                  <p className="text-slate-500 flex items-center justify-center md:justify-start gap-2 mt-1.5">
                    <Mail size={14} className="text-[#F995E1]" />{selected.email}
                  </p>
                  
                  <div className="flex items-center justify-center md:justify-start gap-2 mt-4 flex-wrap">
                    {getRoleBadge(selected.role)}
                    <Badge className={`${selected.status === "ACTIVE" ? "bg-gradient-to-r from-emerald-400 to-green-500 text-white" : "bg-slate-100 text-slate-600"} border-0 text-xs`}>
                      {selected.status}
                    </Badge>
                    {selected.dateOfBirth && (
                      <Badge className="bg-[#F995E1]/10 text-[#c73e8d] border-0 text-xs gap-1">
                        <Calendar size={10} />
                        {new Date(selected.dateOfBirth).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      </Badge>
                    )}
                  </div>

                  {selected.phoneNumber && (
                    <div className="flex items-center justify-center md:justify-start gap-1.5 mt-4 text-sm text-slate-600">
                      <div className="p-1.5 bg-[#F995E1]/10 rounded-lg"><Phone size={14} className="text-[#F995E1]" /></div>
                      <span>{selected.phoneNumber}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-center md:justify-start gap-3 mt-5 flex-wrap">
                    {selected.instagram && (
                      <a href={`https://instagram.com/${selected.instagram.replace("@", "")}`} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#E4405F]/10 to-[#F995E1]/10 border border-[#E4405F]/20 text-[#E4405F] hover:scale-105 hover:shadow-lg transition-all text-sm font-medium">
                        <Camera size={15} />Instagram
                      </a>
                    )}
                    {selected.telegram && (
                      <a href={`https://t.me/${selected.telegram.replace("@", "")}`} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#26A5E4]/10 to-[#8a9df0]/10 border border-[#26A5E4]/20 text-[#26A5E4] hover:scale-105 hover:shadow-lg transition-all text-sm font-medium">
                        <MessageCircle size={15} />Telegram
                      </a>
                    )}
                    {selected.linkedin && (
                      <a href={selected.linkedin.startsWith("http") ? selected.linkedin : `https://${selected.linkedin}`} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#0A66C2]/10 to-[#8a9df0]/10 border border-[#0A66C2]/20 text-[#0A66C2] hover:scale-105 hover:shadow-lg transition-all text-sm font-medium">
                        <Briefcase size={15} />LinkedIn
                      </a>
                    )}
                    {selected.github && (
                      <a href={`https://github.com/${selected.github.replace("github.com/", "").replace("https://github.com/", "")}`} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-slate-700/10 to-[#F995E1]/10 border border-slate-700/20 text-slate-700 hover:scale-105 hover:shadow-lg transition-all text-sm font-medium">
                        <Code size={15} />GitHub
                      </a>
                    )}
                    {selected.portfolio && (
                      <a href={selected.portfolio.startsWith("http") ? selected.portfolio : `https://${selected.portfolio}`} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#F995E1]/10 to-[#c73e8d]/10 border border-[#F995E1]/20 text-[#c73e8d] hover:scale-105 hover:shadow-lg transition-all text-sm font-medium">
                        <Globe size={15} />Portfolio
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
              <button onClick={() => handleShowProjects(selected)}
                className="bg-gradient-to-br from-[#F995E1]/10 to-[#c73e8d]/5 rounded-2xl p-5 border border-[#F995E1]/20 text-center hover:shadow-lg hover:border-[#F995E1]/40 transition-all cursor-pointer group w-full">
                <FolderKanban size={22} className="text-[#F995E1] mx-auto mb-2 group-hover:scale-110 transition-transform" />
                <p className="text-2xl font-bold text-[#c73e8d]">{projectCount}</p>
                <p className="text-xs text-slate-500 mt-1">Assigned Projects</p>
              </button>
              
              <button onClick={() => handleShowRoles(selected)}
                className="bg-gradient-to-br from-emerald-400/10 to-green-500/5 rounded-2xl p-5 border border-emerald-400/20 text-center hover:shadow-lg hover:border-emerald-400/40 transition-all cursor-pointer group w-full">
                <Tag size={22} className="text-emerald-500 mx-auto mb-2 group-hover:scale-110 transition-transform" />
                <p className="text-2xl font-bold text-emerald-600">{selected.technicalRoles?.length || 0}</p>
                <p className="text-xs text-slate-500 mt-1">Technical Roles</p>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] w-full">
        <div className="w-full space-y-8">
          
          <div className="text-center w-full">
            <h2 className="text-3xl font-bold text-slate-800">Diagonally Team</h2>
            <p className="text-slate-400 mt-2">Meet the amazing people behind our platform.</p>
          </div>

          {loading ? (
            <div className="flex justify-center py-20 w-full">
              <Loader2 className="h-10 w-10 animate-spin text-[#F995E1]" />
            </div>
          ) : members.length === 0 ? (
            <div className="bg-gradient-to-br from-[#F995E1]/5 via-[#E3D7FF]/10 to-[#8a9df0]/5 rounded-3xl p-16 text-center border-2 border-dashed border-[#F995E1]/20 w-full">
              <Users className="h-16 w-16 text-[#F995E1]/30 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-600">No team members yet</h3>
              <p className="text-slate-400 mt-2">Invite people to join your team.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 w-full">
              {members.map((m) => (
                <button key={m.id} onClick={() => setSelected(m)}
                  className="group relative bg-white/50 backdrop-blur-sm rounded-2xl p-6 border-2 border-white/60 hover:border-[#F995E1]/40 hover:shadow-2xl hover:shadow-[#F995E1]/20 hover:-translate-y-1 transition-all duration-300 text-left overflow-hidden w-full">
                  
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#F995E1] via-[#c73e8d] to-[#8a9df0] opacity-0 group-hover:opacity-100 transition-opacity rounded-t-2xl" />

                  <div className="flex flex-col items-center text-center w-full">
                    <div className="relative mb-4">
                      <div className="w-20 h-20 rounded-2xl border-3 border-white shadow-xl overflow-hidden bg-gradient-to-br from-[#F995E1]/30 via-[#c73e8d]/30 to-[#8a9df0]/30 group-hover:scale-105 group-hover:shadow-2xl transition-all duration-300">
                        {m.profileImage ? (
                          <img src={getImageUrl(m.profileImage) || ""} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-white bg-gradient-to-br from-[#F995E1] via-[#c73e8d] to-[#8a9df0]">
                            {m.firstName?.[0]}{m.lastName?.[0]}
                          </div>
                        )}
                      </div>
                      {m.role === "OWNER" && (
                        <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-amber-400 shadow-lg flex items-center justify-center">
                          <Crown size={12} className="text-white" />
                        </div>
                      )}
                      {m.role === "SUPPORTER" && (
                        <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-[#F995E1] shadow-lg flex items-center justify-center">
                          <Shield size={12} className="text-white" />
                        </div>
                      )}
                    </div>

                    <h3 className="font-bold text-slate-800 text-lg group-hover:text-[#c73e8d] transition-colors">
                      {m.firstName} {m.lastName}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                      <Mail size={11} />{m.email}
                    </p>

                    <div className="mt-3">{getRoleBadge(m.role)}</div>

                    <div className="flex items-center gap-2 mt-4 flex-wrap justify-center">
                      {m.instagram && <span className="w-8 h-8 rounded-lg bg-[#E4405F]/10 flex items-center justify-center"><Camera size={14} className="text-[#E4405F]" /></span>}
                      {m.telegram && <span className="w-8 h-8 rounded-lg bg-[#26A5E4]/10 flex items-center justify-center"><MessageCircle size={14} className="text-[#26A5E4]" /></span>}
                      {m.linkedin && <span className="w-8 h-8 rounded-lg bg-[#0A66C2]/10 flex items-center justify-center"><Briefcase size={14} className="text-[#0A66C2]" /></span>}
                      {m.github && <span className="w-8 h-8 rounded-lg bg-slate-700/10 flex items-center justify-center"><Code size={14} className="text-slate-700" /></span>}
                      {m.portfolio && <span className="w-8 h-8 rounded-lg bg-[#F995E1]/10 flex items-center justify-center"><Globe size={14} className="text-[#F995E1]" /></span>}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {showModal && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowModal(null)} />
          <div className="relative bg-white rounded-3xl shadow-2xl border border-white/60 w-full max-w-lg max-h-[80vh] overflow-hidden flex flex-col">
            
            <div className="p-5 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F995E1]/20 to-[#c73e8d]/20 flex items-center justify-center text-[#F995E1] font-bold text-sm shrink-0">
                  {selected.firstName?.[0]}{selected.lastName?.[0]}
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-slate-800 truncate">{selected.firstName} {selected.lastName}</h3>
                  <p className="text-xs text-slate-400">{showModal === "projects" ? "Assigned Projects" : "Technical Roles"}</p>
                </div>
              </div>
              <button onClick={() => setShowModal(null)} className="p-2 hover:bg-slate-100 rounded-xl transition-colors shrink-0">
                <X size={18} className="text-slate-400" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] p-5">
              {modalData.length === 0 ? (
                <div className="text-center py-12">
                  {showModal === "projects" ? (
                    <FolderKanban size={40} className="text-slate-300 mx-auto mb-3" />
                  ) : (
                    <Tag size={40} className="text-slate-300 mx-auto mb-3" />
                  )}
                  <p className="text-sm text-slate-500">
                    {showModal === "projects" ? "No projects assigned" : "No technical roles"}
                  </p>
                </div>
              ) : showModal === "projects" ? (
                <div className="grid gap-3">
                  {modalData.map((project: any) => (
                    <Link key={project.id} href={`/dashboard/projects/${project.id}`}
                      onClick={() => setShowModal(null)}
                      className="flex items-center gap-4 bg-white/60 border border-white/70 rounded-2xl p-4 hover:border-[#F995E1]/40 hover:shadow-md transition-all group">
                      <div className="w-12 h-12 rounded-xl border-2 border-white shadow-sm overflow-hidden bg-gradient-to-br from-[#F995E1]/20 to-[#8a9df0]/20 flex items-center justify-center shrink-0">
                        {project.image ? (
                          <img src={getImageUrl(project.image) || ""} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-lg font-bold text-[#c73e8d]">{project.name.charAt(0)}</span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-700 group-hover:text-[#c73e8d] transition-colors truncate">{project.name}</p>
                        <p className="text-xs text-slate-400 truncate">{project.description || "No description"}</p>
                      </div>
                      <Badge className={`text-xs border-0 shrink-0 ${project.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-600"}`}>
                        {project.status}
                      </Badge>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {modalData.map((tr: any) => (
                    <Badge key={tr.technicalRole.id} className="bg-gradient-to-r from-[#F995E1]/20 to-[#c73e8d]/20 text-[#c73e8d] border border-[#F995E1]/30 text-sm px-4 py-2 font-medium">
                      {tr.technicalRole.name}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
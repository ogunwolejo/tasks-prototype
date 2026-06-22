"use client";

import { useEffect, useState } from "react";
import { authApi } from "@/services/auth.service";
import { useUserStore } from "@/stores/useUserStore";
import { getImageUrl } from "@/lib/helpers";
import { Badge } from "@/components/ui/badge";
import {
  Loader2, Mail, Phone, MapPin, Camera, MessageCircle, Briefcase, Code, Globe, ArrowLeft, Users,
  Sparkles, Star, Shield, Crown,
} from "lucide-react";

export default function TeamPage() {
  const { user: currentUser } = useUserStore();
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<any>(null);

  useEffect(() => { fetchMembers(); }, []);

  const fetchMembers = async () => {
    try { setLoading(true); const users = await authApi.getAllUsers(); setMembers(users); }
    catch { console.error("Failed to load team"); }
    finally { setLoading(false); }
  };

  const getRoleBadge = (role: string) => {
    if (role === "OWNER") return <Badge className="bg-gradient-to-r from-amber-400 to-orange-500 text-white border-0 gap-1"><Crown size={10} />Owner</Badge>;
    if (role === "SUPPORTER") return <Badge className="bg-gradient-to-r from-purple-400 to-violet-500 text-white border-0 gap-1"><Shield size={10} />Supporter</Badge>;
    return <Badge className="bg-gradient-to-r from-[#8a9df0] to-[#a78bfa] text-white border-0 gap-1"><Star size={10} />Employee</Badge>;
  };

  if (selected) {
    return (
      <div className="flex flex-col h-full">
        <div className="flex-1 overflow-y-auto">
          <div className="w-full">
            <button onClick={() => setSelected(null)} className="flex items-center gap-2 text-muted-foreground hover:text-[#8a9df0] transition-colors group mb-8">
              <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
              <span>Back to Team</span>
            </button>

            <div className="bg-gradient-to-br from-white/70 via-white/50 to-[#E3D7FF]/20 backdrop-blur-xl rounded-3xl p-6 sm:p-10 border-2 border-white/60 shadow-xl shadow-purple-200/30">
              <div className="flex flex-col md:flex-row items-center md:items-start gap-8 mb-10">
                <div className="relative">
                  <div className="w-32 h-32 rounded-3xl border-4 border-white shadow-2xl overflow-hidden bg-gradient-to-br from-[#8a9df0]/40 via-[#a78bfa]/40 to-[#F995E1]/40">
                    {selected.profileImage ? (
                      <img src={getImageUrl(selected.profileImage) || ""} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl font-bold text-white bg-gradient-to-br from-[#8a9df0] via-[#a78bfa] to-[#F995E1]">
                        {selected.firstName?.[0]}{selected.lastName?.[0]}
                      </div>
                    )}
                  </div>
                  <div className="absolute -bottom-3 -right-3 w-10 h-10 rounded-full bg-white shadow-lg flex items-center justify-center border-2 border-white">
                    <Sparkles size={18} className="text-[#8a9df0]" />
                  </div>
                </div>

                <div className="flex-1 text-center md:text-left">
                  <h2 className="text-3xl font-bold text-foreground">{selected.firstName} {selected.lastName}</h2>
                  <p className="text-muted-foreground flex items-center justify-center md:justify-start gap-2 mt-2">
                    <Mail size={15} />{selected.email}
                  </p>
                  <div className="flex items-center justify-center md:justify-start gap-2 mt-4">
                    {getRoleBadge(selected.role)}
                    <Badge className={`${selected.status === "ACTIVE" ? "bg-gradient-to-r from-emerald-400 to-green-500 text-white" : "bg-muted text-muted-foreground"} border-0`}>
                      {selected.status}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mt-5">
                    {selected.phoneNumber && (
                      <span className="text-sm text-muted-foreground flex items-center gap-1.5 bg-white/40 rounded-full px-4 py-2 border border-white/60">
                        <Phone size={14} />{selected.phoneNumber}
                      </span>
                    )}
                    {selected.country && (
                      <span className="text-sm text-muted-foreground flex items-center gap-1.5 bg-white/40 rounded-full px-4 py-2 border border-white/60">
                        <MapPin size={14} />{selected.country}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-center md:justify-start gap-4 mt-5">
                    {selected.instagram && (
                      <a href={`https://instagram.com/${selected.instagram.replace("@", "")}`} target="_blank"
                        className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#E4405F]/10 to-[#E4405F]/5 border border-[#E4405F]/20 flex items-center justify-center text-[#E4405F] hover:scale-110 hover:shadow-lg hover:shadow-[#E4405F]/20 transition-all">
                        <Camera size={18} />
                      </a>
                    )}
                    {selected.telegram && (
                      <a href={`https://t.me/${selected.telegram.replace("@", "")}`} target="_blank"
                        className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#26A5E4]/10 to-[#26A5E4]/5 border border-[#26A5E4]/20 flex items-center justify-center text-[#26A5E4] hover:scale-110 hover:shadow-lg hover:shadow-[#26A5E4]/20 transition-all">
                        <MessageCircle size={18} />
                      </a>
                    )}
                    {selected.linkedin && (
                      <a href={selected.linkedin.startsWith("http") ? selected.linkedin : `https://${selected.linkedin}`} target="_blank"
                        className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0A66C2]/10 to-[#0A66C2]/5 border border-[#0A66C2]/20 flex items-center justify-center text-[#0A66C2] hover:scale-110 hover:shadow-lg hover:shadow-[#0A66C2]/20 transition-all">
                        <Briefcase size={18} />
                      </a>
                    )}
                    {selected.github && (
                      <a href={`https://github.com/${selected.github.replace("github.com/", "")}`} target="_blank"
                        className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-700/10 to-slate-700/5 border border-slate-700/20 flex items-center justify-center text-slate-700 hover:scale-110 hover:shadow-lg hover:shadow-slate-700/20 transition-all">
                        <Code size={18} />
                      </a>
                    )}
                    {selected.portfolio && (
                      <a href={selected.portfolio} target="_blank"
                        className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#8a9df0]/10 to-[#8a9df0]/5 border border-[#8a9df0]/20 flex items-center justify-center text-[#8a9df0] hover:scale-110 hover:shadow-lg hover:shadow-[#8a9df0]/20 transition-all">
                        <Globe size={18} />
                      </a>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gradient-to-br from-[#8a9df0]/5 to-[#E3D7FF]/5 rounded-2xl p-5 border border-white/60 text-center">
                  <p className="text-3xl font-bold text-[#8a9df0]">0</p>
                  <p className="text-xs text-muted-foreground mt-1">Active Tasks</p>
                </div>
                <div className="bg-gradient-to-br from-[#F995E1]/5 to-[#E3D7FF]/5 rounded-2xl p-5 border border-white/60 text-center">
                  <p className="text-3xl font-bold text-[#F995E1]">0</p>
                  <p className="text-xs text-muted-foreground mt-1">Projects</p>
                </div>
                <div className="bg-gradient-to-br from-emerald-400/5 to-green-500/5 rounded-2xl p-5 border border-white/60 text-center">
                  <p className="text-3xl font-bold text-emerald-500">{selected.technicalRoles?.length || 0}</p>
                  <p className="text-xs text-muted-foreground mt-1">Technical Roles</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto">
        <div className="w-full">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-slate-800">Diagonally Team</h2>
            <p className="text-muted-foreground mt-2 text-lg">Meet the amazing people behind our platform.</p>
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="h-10 w-10 animate-spin text-[#8a9df0]" />
            </div>
          ) : members.length === 0 ? (
            <div className="bg-gradient-to-br from-[#8a9df0]/5 via-[#E3D7FF]/10 to-[#F995E1]/5 rounded-3xl p-16 text-center border-2 border-dashed border-[#8a9df0]/20">
              <Users className="h-16 w-16 text-[#8a9df0]/30 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-600">No team members yet</h3>
              <p className="text-slate-400 mt-2">Invite people to join your team.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {members.map((m) => (
                <button key={m.id} onClick={() => setSelected(m)}
                  className="group relative bg-gradient-to-br from-white/70 via-white/50 to-[#E3D7FF]/20 backdrop-blur-xl rounded-2xl p-6 border-2 border-white/60 hover:border-[#8a9df0]/40 hover:shadow-2xl hover:shadow-purple-200/40 hover:-translate-y-1 transition-all duration-300 text-left overflow-hidden">
                  
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#8a9df0] via-[#a78bfa] to-[#F995E1] opacity-0 group-hover:opacity-100 transition-opacity rounded-t-2xl" />

                  <div className="flex flex-col items-center text-center">
                    <div className="relative mb-4">
                      <div className="w-20 h-20 rounded-2xl border-3 border-white shadow-xl overflow-hidden bg-gradient-to-br from-[#8a9df0]/30 via-[#a78bfa]/30 to-[#F995E1]/30 group-hover:scale-105 group-hover:shadow-2xl group-hover:shadow-purple-300/30 transition-all duration-300">
                        {m.profileImage ? (
                          <img src={getImageUrl(m.profileImage) || ""} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-white bg-gradient-to-br from-[#8a9df0] via-[#a78bfa] to-[#F995E1]">
                            {m.firstName?.[0]}{m.lastName?.[0]}
                          </div>
                        )}
                      </div>
                      {m.role === "OWNER" && (
                        <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-amber-400 shadow-lg flex items-center justify-center">
                          <Crown size={12} className="text-white" />
                        </div>
                      )}
                    </div>

                    <h3 className="font-bold text-foreground text-lg group-hover:text-[#8a9df0] transition-colors">
                      {m.firstName} {m.lastName}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                      <Mail size={11} />{m.email}
                    </p>

                    <div className="mt-3">{getRoleBadge(m.role)}</div>

                    <div className="flex items-center gap-1.5 mt-4">
                      {m.instagram && (
                        <span className="w-8 h-8 rounded-lg bg-[#E4405F]/10 flex items-center justify-center">
                          <Camera size={14} className="text-[#E4405F]" />
                        </span>
                      )}
                      {m.telegram && (
                        <span className="w-8 h-8 rounded-lg bg-[#26A5E4]/10 flex items-center justify-center">
                          <MessageCircle size={14} className="text-[#26A5E4]" />
                        </span>
                      )}
                      {m.linkedin && (
                        <span className="w-8 h-8 rounded-lg bg-[#0A66C2]/10 flex items-center justify-center">
                          <Briefcase size={14} className="text-[#0A66C2]" />
                        </span>
                      )}
                      {m.github && (
                        <span className="w-8 h-8 rounded-lg bg-slate-700/10 flex items-center justify-center">
                          <Code size={14} className="text-slate-700" />
                        </span>
                      )}
                      {m.portfolio && (
                        <span className="w-8 h-8 rounded-lg bg-[#8a9df0]/10 flex items-center justify-center">
                          <Globe size={14} className="text-[#8a9df0]" />
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
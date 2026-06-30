"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { authApi } from "@/services/auth.service";
import { useUserStore } from "@/stores/useUserStore";
import { getImageUrl } from "@/lib/helpers";
import { toast } from "sonner";
import {
  Loader2, Monitor, Smartphone, Globe, Shield, Clock, Trash2, LogOut,
  User, Settings, ArrowRight, Laptop, Tablet, Server,
} from "lucide-react";

export default function SessionsPage() {
  const router = useRouter();
  const { user, clearUser } = useUserStore();
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [revoking, setRevoking] = useState<string | null>(null);
  const [revokingAll, setRevokingAll] = useState(false);

  useEffect(() => { fetchSessions(); }, []);

  const fetchSessions = async () => {
    try {
      setLoading(true);
      const data = await authApi.getSessions();
      setSessions(data);
    } catch {
      toast.error("Failed to load sessions");
    } finally {
      setLoading(false);
    }
  };

const handleRevoke = async (sessionId: string, isCurrent: boolean) => {
    const message = isCurrent
      ? "This is your current session. Revoking it will log you out from this device too. Continue?"
      : "Are you sure you want to revoke this session? The device will be logged out.";
    
    if (!confirm(message)) return;
    
    try {
      setRevoking(sessionId);
      await authApi.revokeSession(sessionId);
      
      if (isCurrent) {
        // اول cookie ها و localStorage رو پاک کن
        clearUser();
        document.cookie.split(";").forEach((c) => {
          document.cookie = c
            .replace(/^ +/, "")
            .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
        });
        toast.success("Session revoked. Redirecting to login...");
        // با تاخیر redirect کن
        setTimeout(() => {
          window.location.href = "/auth/login";
        }, 500);
      } else {
        toast.success("Session revoked successfully");
        fetchSessions();
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to revoke session");
    } finally {
      setRevoking(null);
    }
  };

 const handleRevokeAll = async () => {
    if (!confirm("Are you sure you want to revoke ALL sessions? You will be logged out from all devices.")) return;
    
    try {
      setRevokingAll(true);
      for (const session of sessions) {
        try {
          await authApi.revokeSession(session.id);
        } catch {}
      }
      clearUser();
      document.cookie.split(";").forEach((c) => {
        document.cookie = c
          .replace(/^ +/, "")
          .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
      });
      toast.success("All sessions revoked. Redirecting to login...");
      setTimeout(() => {
        window.location.href = "/auth/login";
      }, 500);
    } catch (error: any) {
      toast.error("Failed to revoke all sessions");
    } finally {
      setRevokingAll(false);
    }
  };

  const getDeviceIcon = (device: string) => {
    const d = device.toLowerCase();
    if (d.includes('windows') || d.includes('mac') || d.includes('linux')) return <Monitor size={18} className="text-[#8a9df0]" />;
    if (d.includes('android')) return <Smartphone size={18} className="text-[#F995E1]" />;
    if (d.includes('iphone') || d.includes('ipad')) return <Tablet size={18} className="text-[#c73e8d]" />;
    if (d.includes('chrome') || d.includes('firefox') || d.includes('safari')) return <Globe size={18} className="text-emerald-500" />;
    return <Laptop size={18} className="text-slate-500" />;
  };

  const getDeviceBg = (device: string) => {
    const d = device.toLowerCase();
    if (d.includes('windows') || d.includes('mac') || d.includes('linux')) return "bg-[#8a9df0]/10";
    if (d.includes('android')) return "bg-[#F995E1]/10";
    if (d.includes('iphone') || d.includes('ipad')) return "bg-[#c73e8d]/10";
    if (d.includes('chrome') || d.includes('firefox') || d.includes('safari')) return "bg-emerald-50";
    return "bg-slate-100";
  };

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] w-full">
        <div className="w-full space-y-8">
          
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Settings</h2>
            <p className="text-sm text-slate-400 mt-1">Manage your account settings and active sessions.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 w-full">
            <div className="bg-gradient-to-br from-[#8a9df0]/5 to-[#E3D7FF]/10 rounded-2xl p-6 border border-white/60 hover:shadow-lg transition-all cursor-default w-full">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-[#8a9df0]/10 rounded-xl shrink-0">
                  <Monitor size={22} className="text-[#8a9df0]" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800">Active Sessions</h3>
                  <p className="text-xs text-slate-400">{sessions.length} device(s) connected</p>
                </div>
              </div>
              <p className="text-sm text-slate-500">Manage your active sessions across all devices.</p>
            </div>

            <button 
              onClick={() => router.push("/dashboard/profile")}
              className="bg-gradient-to-br from-[#F995E1]/5 to-[#c73e8d]/10 rounded-2xl p-6 border border-white/60 hover:shadow-lg hover:border-[#F995E1]/30 transition-all text-left group w-full"
            >
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-[#F995E1]/10 rounded-xl shrink-0">
                    <User size={22} className="text-[#F995E1]" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">My Profile</h3>
                    <p className="text-xs text-slate-400">View and edit your profile</p>
                  </div>
                </div>
                <ArrowRight size={18} className="text-slate-300 group-hover:text-[#F995E1] group-hover:translate-x-1 transition-all shrink-0" />
              </div>
            </button>
          </div>

          <div className="bg-white/50 backdrop-blur-xl border border-white/60 rounded-3xl p-6 sm:p-8 shadow-xl w-full">
            <div className="flex items-center justify-between gap-3 mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-[#8a9df0]/20 to-[#E3D7FF]/30 rounded-xl text-[#8a9df0] shrink-0">
                  <Shield size={18} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800">Active Sessions</h3>
                  <p className="text-xs text-slate-400">These are the devices currently logged into your account.</p>
                </div>
              </div>
              {sessions.length > 1 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRevokeAll}
                  disabled={revokingAll}
                  className="text-red-500 border-red-200 hover:bg-red-50 rounded-xl h-8 text-xs gap-1.5 shrink-0"
                >
                  {revokingAll ? (
                    <Loader2 size={12} className="animate-spin" />
                  ) : (
                    <LogOut size={12} />
                  )}
                  Logout All
                </Button>
              )}
            </div>

            {loading ? (
              <div className="flex justify-center py-12 w-full">
                <Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" />
              </div>
            ) : sessions.length === 0 ? (
              <div className="text-center py-12 w-full">
                <Monitor size={40} className="text-slate-300 mx-auto mb-3" />
                <p className="text-sm text-slate-500">No active sessions found</p>
              </div>
            ) : (
              <div className="overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] w-full">
                <table className="w-full min-w-[600px]">
                  <thead>
                    <tr className="border-b border-slate-100">
                      <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Device</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden sm:table-cell">IP Address</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden md:table-cell">Signed In</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden md:table-cell">Expires</th>
                      <th className="text-right py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sessions.map((session) => (
                      <tr key={session.id} className="border-b border-slate-50 hover:bg-white/30 transition-colors">
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-9 h-9 rounded-xl ${getDeviceBg(session.device)} flex items-center justify-center shrink-0`}>
                              {getDeviceIcon(session.device)}
                            </div>
                            <div>
                              <p className="text-sm font-medium text-slate-700 flex items-center gap-2">
                                {session.device}
                                {session.isCurrent && (
                                  <Badge className="bg-green-100 text-green-700 border-0 text-[10px] px-1.5 py-0">Current</Badge>
                                )}
                              </p>
                              <p className="text-xs text-slate-400 sm:hidden">{session.ip}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4 hidden sm:table-cell">
                          <code className="text-sm text-slate-500 bg-slate-50 px-2 py-1 rounded-lg">{session.ip}</code>
                        </td>
                        <td className="py-4 px-4 hidden md:table-cell">
                          <div className="flex items-center gap-1.5 text-xs text-slate-500">
                            <Clock size={12} />
                            {new Date(session.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                            <span className="text-slate-400">
                              {new Date(session.createdAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-4 hidden md:table-cell">
                          <span className="text-xs text-slate-400">
                            {new Date(session.expiresAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRevoke(session.id, session.isCurrent)}
                            disabled={revoking === session.id}
                            className="text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl h-8 w-8 p-0"
                            title={session.isCurrent ? "Revoke current session" : "Revoke this session"}
                          >
                            {revoking === session.id ? (
                              <Loader2 size={14} className="animate-spin" />
                            ) : (
                              <Trash2 size={14} />
                            )}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="bg-amber-50/50 border border-amber-200 rounded-2xl p-5 w-full">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-amber-100 rounded-xl shrink-0">
                <Shield size={18} className="text-amber-600" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-amber-800">Session Management</h4>
                <p className="text-xs text-amber-600 mt-1">
                  You are currently logged in on {sessions.length} device(s). 
                  Click the trash icon to revoke any session. 
                  Revoking your current session will log you out from this device.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
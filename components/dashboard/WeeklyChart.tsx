"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { dashboardApi } from "@/services/dashboard.service";
import { WeeklyChartData } from "@/types/dashboard.types";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Loader2, Ticket, CheckCircle2, AlertCircle, Clock, User, FolderKanban } from "lucide-react";
import { createPortal } from "react-dom";

const COLORS = ["#8a9df0", "#F995E1", "#a78bfa"];

const CustomTooltip = ({ active, payload, label }: any) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => { 
    setMounted(true); 
    return () => setMounted(false); 
  }, []);

  if (!active || !payload || !payload.length || !mounted) return null;

  const data = payload[0].payload;

  const tooltipContent = (
    <div 
      className="bg-white/98 backdrop-blur-2xl rounded-2xl border border-white/60 shadow-2xl w-[360px] max-h-[500px] overflow-hidden flex flex-col"
      style={{ 
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        zIndex: 9999,
        pointerEvents: 'auto',
      }}
    >
      <div className="flex items-center justify-between p-4 border-b border-slate-100 shrink-0">
        <div className="flex items-center gap-2">
          <Clock size={16} className="text-[#8a9df0]" />
          <span className="font-bold text-slate-800">{label}</span>
        </div>
        <span className="text-xs text-slate-400">{data.date}</span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-slate-200 [&::-webkit-scrollbar-thumb]:rounded-full">
        
        <div className="grid grid-cols-3 gap-3">
          {payload.map((item: any, index: number) => (
            <div key={index} className="bg-slate-50 rounded-xl p-3 text-center">
              <div className="w-3 h-3 rounded-full mx-auto mb-1.5" style={{ backgroundColor: item.color }} />
              <p className="text-xl font-bold text-slate-800">{item.value}</p>
              <p className="text-[10px] text-slate-500">{item.name}</p>
            </div>
          ))}
        </div>

        {data.taskDetails && data.taskDetails.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle2 size={14} className="text-[#8a9df0]" />
              <span className="text-xs font-semibold text-slate-700">Tasks ({data.taskDetails.length})</span>
            </div>
            <div className="space-y-2">
              {data.taskDetails.map((task: any, i: number) => (
                task.id ? (
                  <Link 
                    key={i} 
                    href={`/dashboard/daily-tasks/${task.id}`}
                    className="block bg-blue-50/50 rounded-xl p-3 text-xs border border-blue-100/50 hover:bg-blue-100/50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-[#5a6fc0] text-[11px]">#{task.taskNumber}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                        task.status === "DONE" ? "bg-green-100 text-green-700" :
                        task.status === "IN_PROGRESS" ? "bg-blue-100 text-blue-700" :
                        task.status === "TODO" ? "bg-slate-100 text-slate-600" :
                        task.status === "SUSPENDED" ? "bg-yellow-100 text-yellow-700" :
                        task.status === "STOPPED" ? "bg-red-100 text-red-700" :
                        "bg-yellow-100 text-yellow-700"
                      }`}>{task.status}</span>
                    </div>
                    <p className="text-slate-700 mt-1.5 font-medium">{task.title}</p>
                    <div className="flex items-center gap-2 mt-1.5 text-slate-500 text-[10px]">
                      <FolderKanban size={10} />
                      <span className="truncate">{task.projectName}</span>
                      <span className="text-slate-300">•</span>
                      <User size={10} />
                      <span className="truncate">{task.userName || "Unassigned"}</span>
                    </div>
                  </Link>
                ) : (
                  <div key={i} className="bg-blue-50/50 rounded-xl p-3 text-xs border border-blue-100/50">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-[#5a6fc0] text-[11px]">#{task.taskNumber}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                        task.status === "DONE" ? "bg-green-100 text-green-700" :
                        task.status === "IN_PROGRESS" ? "bg-blue-100 text-blue-700" :
                        task.status === "TODO" ? "bg-slate-100 text-slate-600" :
                        task.status === "SUSPENDED" ? "bg-yellow-100 text-yellow-700" :
                        task.status === "STOPPED" ? "bg-red-100 text-red-700" :
                        "bg-yellow-100 text-yellow-700"
                      }`}>{task.status}</span>
                    </div>
                    <p className="text-slate-700 mt-1.5 font-medium">{task.title}</p>
                    <div className="flex items-center gap-2 mt-1.5 text-slate-500 text-[10px]">
                      <FolderKanban size={10} />
                      <span className="truncate">{task.projectName}</span>
                      <span className="text-slate-300">•</span>
                      <User size={10} />
                      <span className="truncate">{task.userName || "Unassigned"}</span>
                    </div>
                  </div>
                )
              ))}
            </div>
          </div>
        )}

        {data.ticketDetails && data.ticketDetails.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Ticket size={14} className="text-[#a78bfa]" />
              <span className="text-xs font-semibold text-slate-700">Tickets ({data.ticketDetails.length})</span>
            </div>
            <div className="space-y-2">
              {data.ticketDetails.map((ticket: any, i: number) => (
                ticket.id ? (
                  <Link 
                    key={i} 
                    href={`/dashboard/tickets/${ticket.id}`}
                    className="block bg-purple-50/50 rounded-xl p-3 text-xs border border-purple-100/50 hover:bg-purple-100/50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-purple-600 text-[11px]">#{ticket.ticketNumber}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                        ticket.status === "PENDING" ? "bg-yellow-100 text-yellow-700" :
                        ticket.status === "DONE" ? "bg-green-100 text-green-700" :
                        ticket.status === "IN_PROGRESS" ? "bg-orange-100 text-orange-700" :
                        ticket.status === "ASSIGNED" ? "bg-blue-100 text-blue-700" :
                        ticket.status === "ACCEPTED" ? "bg-purple-100 text-purple-700" :
                        ticket.status === "REJECTED" ? "bg-red-100 text-red-700" :
                        ticket.status === "CANCELLED" ? "bg-slate-100 text-slate-600" :
                        "bg-slate-100 text-slate-600"
                      }`}>{ticket.status}</span>
                    </div>
                    <p className="text-slate-700 mt-1.5 font-medium">{ticket.title}</p>
                    <div className="flex items-center gap-2 mt-1.5 text-slate-500 text-[10px]">
                      <FolderKanban size={10} />
                      <span className="truncate">{ticket.projectName}</span>
                      <span className="text-slate-300">•</span>
                      <User size={10} />
                      <span className="truncate">{ticket.assigneeName}</span>
                    </div>
                  </Link>
                ) : (
                  <div key={i} className="bg-purple-50/50 rounded-xl p-3 text-xs border border-purple-100/50">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-purple-600 text-[11px]">#{ticket.ticketNumber}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                        ticket.status === "PENDING" ? "bg-yellow-100 text-yellow-700" :
                        ticket.status === "DONE" ? "bg-green-100 text-green-700" :
                        ticket.status === "IN_PROGRESS" ? "bg-orange-100 text-orange-700" :
                        ticket.status === "ASSIGNED" ? "bg-blue-100 text-blue-700" :
                        ticket.status === "ACCEPTED" ? "bg-purple-100 text-purple-700" :
                        ticket.status === "REJECTED" ? "bg-red-100 text-red-700" :
                        ticket.status === "CANCELLED" ? "bg-slate-100 text-slate-600" :
                        "bg-slate-100 text-slate-600"
                      }`}>{ticket.status}</span>
                    </div>
                    <p className="text-slate-700 mt-1.5 font-medium">{ticket.title}</p>
                    <div className="flex items-center gap-2 mt-1.5 text-slate-500 text-[10px]">
                      <FolderKanban size={10} />
                      <span className="truncate">{ticket.projectName}</span>
                      <span className="text-slate-300">•</span>
                      <User size={10} />
                      <span className="truncate">{ticket.assigneeName}</span>
                    </div>
                  </div>
                )
              ))}
            </div>
          </div>
        )}

        {data.issueDetails && data.issueDetails.length > 0 ? (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle size={14} className="text-[#F995E1]" />
              <span className="text-xs font-semibold text-slate-700">Issues ({data.issueDetails.length})</span>
            </div>
            <div className="space-y-2">
              {data.issueDetails.map((issue: any, i: number) => (
                issue.id ? (
                  <Link 
                    key={i} 
                    href={`/dashboard/issues/${issue.id}`}
                    className="block bg-pink-50/50 rounded-xl p-3 text-xs border border-pink-100/50 hover:bg-pink-100/50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-slate-700 truncate flex-1">{issue.issue}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                        issue.status === "OPEN" ? "bg-red-100 text-red-700" :
                        issue.status === "RESOLVED" ? "bg-green-100 text-green-700" :
                        issue.status === "BLOCKED" ? "bg-yellow-100 text-yellow-700" :
                        "bg-yellow-100 text-yellow-700"
                      }`}>{issue.status}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1.5 text-slate-500 text-[10px]">
                      <FolderKanban size={10} />
                      <span className="truncate">{issue.projectName}</span>
                      <span className="text-slate-300">•</span>
                      <User size={10} />
                      <span className="truncate">{issue.userName || "Unknown"}</span>
                    </div>
                  </Link>
                ) : (
                  <div key={i} className="bg-pink-50/50 rounded-xl p-3 text-xs border border-pink-100/50">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-slate-700 truncate flex-1">{issue.issue}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                        issue.status === "OPEN" ? "bg-red-100 text-red-700" :
                        issue.status === "RESOLVED" ? "bg-green-100 text-green-700" :
                        issue.status === "BLOCKED" ? "bg-yellow-100 text-yellow-700" :
                        "bg-yellow-100 text-yellow-700"
                      }`}>{issue.status}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1.5 text-slate-500 text-[10px]">
                      <FolderKanban size={10} />
                      <span className="truncate">{issue.projectName}</span>
                      <span className="text-slate-300">•</span>
                      <User size={10} />
                      <span className="truncate">{issue.userName || "Unknown"}</span>
                    </div>
                  </div>
                )
              ))}
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle size={14} className="text-[#F995E1]" />
              <span className="text-xs font-semibold text-slate-700">Issues (0)</span>
            </div>
            <p className="text-xs text-slate-400 text-center py-4">No issues found for this day</p>
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(tooltipContent, document.body);
};

export function WeeklyChart() {
  const [data, setData] = useState<WeeklyChartData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try { 
      setLoading(true); 
      setData(await dashboardApi.getWeeklyChart());
    }
    catch { console.error("Failed to fetch weekly chart"); }
    finally { setLoading(false); }
  };

  if (loading) {
    return (
      <div className="bg-white/40 rounded-3xl w-full p-6 border border-white/60 h-80 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" />
      </div>
    );
  }

  return (
    <div className="bg-white/40 rounded-3xl w-full p-6 border border-white/60 overflow-hidden">
      <h3 className="text-lg font-bold text-slate-800 mb-4">This Week Overview</h3>
      <div className="w-full overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <div className="min-w-[300px] w-full">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="day" tick={{ fill: "#64748b", fontSize: 12 }} />
              <YAxis tick={{ fill: "#64748b", fontSize: 12 }} />
              <Tooltip 
                content={<CustomTooltip />}
                cursor={{ fill: 'rgba(138, 157, 240, 0.1)' }}
              />
              <Legend />
              <Bar dataKey="tasks" name="Tasks" fill={COLORS[0]} radius={[8, 8, 0, 0]} />
              <Bar dataKey="issues" name="Issues" fill={COLORS[1]} radius={[8, 8, 0, 0]} />
              <Bar dataKey="tickets" name="Tickets" fill={COLORS[2]} radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
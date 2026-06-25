"use client";

import { useEffect, useState } from "react";
import { dashboardApi } from "@/services/dashboard.service";
import { WeeklyChartData } from "@/types/dashboard.types";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Loader2, Ticket, CheckCircle2, AlertCircle, Clock, User, FolderKanban, X } from "lucide-react";
import { createPortal } from "react-dom";

const COLORS = ["#8a9df0", "#F995E1", "#a78bfa"];

const CustomTooltip = ({ active, payload, label }: any) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); return () => setMounted(false); }, []);

  if (!active || !payload || !payload.length || !mounted) return null;

  const data = payload[0].payload;

  const tooltipContent = (
    <div 
      className="bg-white/98 backdrop-blur-2xl rounded-2xl border border-white/60 shadow-2xl w-[320px] max-h-[400px] overflow-hidden flex flex-col"
      style={{ 
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        zIndex: 9999,
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-slate-100 shrink-0">
        <div className="flex items-center gap-2">
          <Clock size={14} className="text-[#8a9df0]" />
          <span className="font-bold text-slate-800 text-sm">{label}</span>
        </div>
        <span className="text-xs text-slate-400">{data.date}</span>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        
        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-2">
          {payload.map((item: any, index: number) => (
            <div key={index} className="bg-slate-50 rounded-xl p-2 text-center">
              <div className="w-2.5 h-2.5 rounded-full mx-auto mb-1" style={{ backgroundColor: item.color }} />
              <p className="text-lg font-bold text-slate-800">{item.value}</p>
              <p className="text-[10px] text-slate-500">{item.name}</p>
            </div>
          ))}
        </div>

        {/* Tasks */}
        {data.taskDetails && data.taskDetails.length > 0 && (
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <CheckCircle2 size={12} className="text-[#8a9df0]" />
              <span className="text-[11px] font-semibold text-slate-700">Tasks ({data.taskDetails.length})</span>
            </div>
            <div className="space-y-1">
              {data.taskDetails.slice(0, 5).map((task: any, i: number) => (
                <div key={i} className="bg-blue-50/50 rounded-lg p-2 text-[11px] border border-blue-100/50">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-[#5a6fc0] text-[10px]">#{task.taskNumber}</span>
                    <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-medium ${
                      task.status === "DONE" ? "bg-green-100 text-green-700" :
                      task.status === "IN_PROGRESS" ? "bg-blue-100 text-blue-700" :
                      task.status === "TODO" ? "bg-slate-100 text-slate-600" :
                      "bg-yellow-100 text-yellow-700"
                    }`}>{task.status}</span>
                  </div>
                  <p className="text-slate-700 mt-0.5 truncate font-medium">{task.title}</p>
                  <div className="flex items-center gap-1.5 mt-0.5 text-slate-500 text-[10px]">
                    <FolderKanban size={9} />
                    <span className="truncate">{task.projectName}</span>
                    <span className="text-slate-300">•</span>
                    <User size={9} />
                    <span className="truncate">{task.userName || "Unassigned"}</span>
                  </div>
                </div>
              ))}
              {data.taskDetails.length > 5 && (
                <p className="text-[10px] text-slate-400 text-center">+{data.taskDetails.length - 5} more</p>
              )}
            </div>
          </div>
        )}

        {/* Tickets */}
        {data.ticketDetails && data.ticketDetails.length > 0 && (
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <Ticket size={12} className="text-[#a78bfa]" />
              <span className="text-[11px] font-semibold text-slate-700">Tickets ({data.ticketDetails.length})</span>
            </div>
            <div className="space-y-1">
              {data.ticketDetails.slice(0, 5).map((ticket: any, i: number) => (
                <div key={i} className="bg-purple-50/50 rounded-lg p-2 text-[11px] border border-purple-100/50">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-purple-600 text-[10px]">#{ticket.ticketNumber}</span>
                    <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-medium ${
                      ticket.status === "PENDING" ? "bg-yellow-100 text-yellow-700" :
                      ticket.status === "DONE" ? "bg-green-100 text-green-700" :
                      ticket.status === "IN_PROGRESS" ? "bg-orange-100 text-orange-700" :
                      ticket.status === "ASSIGNED" ? "bg-blue-100 text-blue-700" :
                      ticket.status === "ACCEPTED" ? "bg-purple-100 text-purple-700" :
                      "bg-slate-100 text-slate-600"
                    }`}>{ticket.status}</span>
                  </div>
                  <p className="text-slate-700 mt-0.5 truncate font-medium">{ticket.title}</p>
                  <div className="flex items-center gap-1.5 mt-0.5 text-slate-500 text-[10px]">
                    <FolderKanban size={9} />
                    <span className="truncate">{ticket.projectName}</span>
                    <span className="text-slate-300">•</span>
                    <User size={9} />
                    <span className="truncate">{ticket.assigneeName}</span>
                  </div>
                </div>
              ))}
              {data.ticketDetails.length > 5 && (
                <p className="text-[10px] text-slate-400 text-center">+{data.ticketDetails.length - 5} more</p>
              )}
            </div>
          </div>
        )}

        {/* Issues */}
        {data.issueDetails && data.issueDetails.length > 0 && (
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <AlertCircle size={12} className="text-[#F995E1]" />
              <span className="text-[11px] font-semibold text-slate-700">Issues ({data.issueDetails.length})</span>
            </div>
            <div className="space-y-1">
              {data.issueDetails.slice(0, 5).map((issue: any, i: number) => (
                <div key={i} className="bg-pink-50/50 rounded-lg p-2 text-[11px] border border-pink-100/50">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-slate-700 truncate flex-1">{issue.issue}</span>
                    <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-medium ${
                      issue.status === "OPEN" ? "bg-red-100 text-red-700" :
                      issue.status === "RESOLVED" ? "bg-green-100 text-green-700" :
                      "bg-yellow-100 text-yellow-700"
                    }`}>{issue.status}</span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5 text-slate-500 text-[10px]">
                    <FolderKanban size={9} />
                    <span className="truncate">{issue.projectName}</span>
                    <span className="text-slate-300">•</span>
                    <User size={9} />
                    <span className="truncate">{issue.userName || "Unknown"}</span>
                  </div>
                </div>
              ))}
              {data.issueDetails.length > 5 && (
                <p className="text-[10px] text-slate-400 text-center">+{data.issueDetails.length - 5} more</p>
              )}
            </div>
          </div>
        )}

        {(!data.taskDetails || data.taskDetails.length === 0) && 
         (!data.ticketDetails || data.ticketDetails.length === 0) && 
         (!data.issueDetails || data.issueDetails.length === 0) && (
          <p className="text-xs text-slate-400 text-center py-4">No items for this day</p>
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
    try { setLoading(true); setData(await dashboardApi.getWeeklyChart()); }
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
              <Tooltip content={<CustomTooltip />} />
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
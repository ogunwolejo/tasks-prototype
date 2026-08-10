"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { dashboardApi } from "@/services/dashboard.service";
import { WeeklyChartData } from "@/types/dashboard.types";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend, ResponsiveContainer } from "recharts";
import { Loader2, Ticket, CheckCircle2, AlertCircle, Clock, User, FolderKanban, X } from "lucide-react";
import { createPortal } from "react-dom";

const COLORS = ["#8a9df0", "#F995E1", "#a78bfa"];

const DetailModal = ({ data, onClose }: { data: any, onClose: () => void }) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => { 
    setMounted(true); 
    document.body.style.overflow = "hidden";
    return () => {
      setMounted(false);
      document.body.style.overflow = "auto";
    }; 
  }, []);

  if (!data || !mounted) return null;

  const modalContent = (
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/20 backdrop-blur-sm transition-opacity"
      onClick={onClose}
    >
      <div 
        className="bg-white/98 backdrop-blur-2xl rounded-2xl border border-white/60 shadow-2xl w-[360px] max-h-[80vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-2">
            <Clock size={16} className="text-[#8a9df0]" />
            <span className="font-bold text-slate-800">{data.day}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400">{data.date}</span>
            <button 
              onClick={onClose}
              className="p-1 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-slate-50 rounded-xl p-3 text-center border border-slate-100">
              <div className="w-3 h-3 rounded-full mx-auto mb-1.5" style={{ backgroundColor: COLORS[0] }} />
              <p className="text-xl font-bold text-slate-800">{data.tasks || 0}</p>
              <p className="text-[10px] text-slate-500">Tasks</p>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 text-center border border-slate-100">
              <div className="w-3 h-3 rounded-full mx-auto mb-1.5" style={{ backgroundColor: COLORS[1] }} />
              <p className="text-xl font-bold text-slate-800">{data.issues || 0}</p>
              <p className="text-[10px] text-slate-500">Issues</p>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 text-center border border-slate-100">
              <div className="w-3 h-3 rounded-full mx-auto mb-1.5" style={{ backgroundColor: COLORS[2] }} />
              <p className="text-xl font-bold text-slate-800">{data.tickets || 0}</p>
              <p className="text-[10px] text-slate-500">Tickets</p>
            </div>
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
                        <span className="truncate">
                          Created by: {issue.userName || "Unknown"}
                        </span>
                      </div>
                      
                      {issue.resolvedByName && (
                        <div className="flex items-center gap-2 mt-1 text-green-600 text-[10px]">
                          <CheckCircle2 size={10} />
                          <span className="truncate">
                            Resolved by: {issue.resolvedByName}
                          </span>
                        </div>
                      )}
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
                        <span className="truncate">
                          Created by: {issue.userName || "Unknown"}
                        </span>
                      </div>
                      
                      {issue.resolvedByName && (
                        <div className="flex items-center gap-2 mt-1 text-green-600 text-[10px]">
                          <CheckCircle2 size={10} />
                          <span className="truncate">
                            Resolved by: {issue.resolvedByName}
                          </span>
                        </div>
                      )}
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
    </div>
  );

  return createPortal(modalContent, document.body);
};

export function WeeklyChart() {
  const [data, setData] = useState<WeeklyChartData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDayData, setSelectedDayData] = useState<any>(null);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try { 
      setLoading(true); 
      setData(await dashboardApi.getWeeklyChart());
    }
    catch { console.error("Failed to fetch weekly chart"); }
    finally { setLoading(false); }
  };

  const handleBarClick = (barData: any) => {
    setSelectedDayData(barData.payload);
  };

  if (loading) {
    return (
      <div className="bg-white/40 rounded-3xl w-full p-6 border border-white/60 h-80 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" />
      </div>
    );
  }

  return (
    <>
      <div className="bg-white/40 rounded-3xl w-full p-6 border border-white/60 overflow-hidden relative">
        <h3 className="text-lg font-bold text-slate-800 mb-4">This Week Overview</h3>
        <p className="text-xs text-slate-500 mb-2">Click on any bar to see detailed info</p>
        <div className="w-full overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          <div className="min-w-[300px] w-full">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={data} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" tick={{ fill: "#64748b", fontSize: 12 }} />
                <YAxis tick={{ fill: "#64748b", fontSize: 12 }} />
                <Legend />
                <Bar dataKey="tasks" name="Tasks" fill={COLORS[0]} radius={[8, 8, 0, 0]} onClick={handleBarClick} cursor="pointer" />
                <Bar dataKey="issues" name="Issues" fill={COLORS[1]} radius={[8, 8, 0, 0]} onClick={handleBarClick} cursor="pointer" />
                <Bar dataKey="tickets" name="Tickets" fill={COLORS[2]} radius={[8, 8, 0, 0]} onClick={handleBarClick} cursor="pointer" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <DetailModal data={selectedDayData} onClose={() => setSelectedDayData(null)} />
    </>
  );
}
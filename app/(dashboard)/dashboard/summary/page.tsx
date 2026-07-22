"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { summaryApi } from "@/services/summary.service";
import { authApi } from "@/services/auth.service";
import { projectApi } from "@/services/project.service";
import { SummaryResponse, SummaryTask, SummaryTicket, SummaryIssue } from "@/types/summary.types";
import { useUserStore } from "@/stores/useUserStore";
import { toast } from "sonner";
import { withRoleGuard } from "@/components/auth/withRoleGuard";
import {
  Loader2, X, User, FolderKanban,
  CheckCircle2, AlertCircle, Ticket, ChevronLeft, ChevronRight,
  Filter, Calendar, ChevronDown,
} from "lucide-react";

const TASK_STATUSES = ["TODO", "IN_PROGRESS", "DONE", "SUSPENDED", "STOPPED"];
const TICKET_STATUSES = ["PENDING", "ASSIGNED", "ACCEPTED", "IN_PROGRESS", "DONE", "REJECTED", "CANCELLED"];
const ISSUE_STATUSES = ["OPEN", "RESOLVED", "BLOCKED"];

const statusBaseColors: Record<string, string> = {
  TODO: "bg-[#E3D7FF] text-[#5a4e8c] border-[#C8BFF4]",
  IN_PROGRESS: "bg-[#C0DAFD] text-[#4a6fa5] border-[#A3C6F9]",
  DONE: "bg-[#C5F2D0] text-[#3d7a4a] border-[#A3E4B8]",
  SUSPENDED: "bg-[#FDF0C8] text-[#8a7430] border-[#F9E4A0]",
  STOPPED: "bg-[#FDD4D4] text-[#8c3d3d] border-[#F9B0B0]",
  PENDING: "bg-[#FDF0C8] text-[#8a7430] border-[#F9E4A0]",
  ASSIGNED: "bg-[#F995E1]/20 text-[#c73e8d] border-[#F995E1]/30",
  ACCEPTED: "bg-[#E3D7FF] text-[#5a4e8c] border-[#C8BFF4]",
  IN_PROGRESS_TICKET: "bg-[#FDE0C8] text-[#8c5a30] border-[#F9C8A0]",
  REJECTED: "bg-[#FDD4D4] text-[#8c3d3d] border-[#F9B0B0]",
  CANCELLED: "bg-[#E8E8E8] text-[#5c5c5c] border-[#D0D0D0]",
  OPEN: "bg-[#FDD4D4] text-[#8c3d3d] border-[#F9B0B0]",
  RESOLVED: "bg-[#C5F2D0] text-[#3d7a4a] border-[#A3E4B8]",
  BLOCKED: "bg-[#FDE0C8] text-[#8c5a30] border-[#F9C8A0]",
};

const selectedStatusColors: Record<string, string> = {
  TODO: "bg-[#E3D7FF] text-[#5a4e8c] border-[#a78bfa] ring-2 ring-[#C8BFF4] shadow-md",
  IN_PROGRESS: "bg-[#C0DAFD] text-[#4a6fa5] border-[#8a9df0] ring-2 ring-[#A3C6F9] shadow-md",
  DONE: "bg-[#C5F2D0] text-[#3d7a4a] border-[#4ade80] ring-2 ring-[#A3E4B8] shadow-md",
  SUSPENDED: "bg-[#FDF0C8] text-[#8a7430] border-[#facc15] ring-2 ring-[#F9E4A0] shadow-md",
  STOPPED: "bg-[#FDD4D4] text-[#8c3d3d] border-[#f87171] ring-2 ring-[#F9B0B0] shadow-md",
  PENDING: "bg-[#FDF0C8] text-[#8a7430] border-[#facc15] ring-2 ring-[#F9E4A0] shadow-md",
  ASSIGNED: "bg-[#C0DAFD] text-[#4a6fa5] border-[#8a9df0] ring-2 ring-[#A3C6F9] shadow-md",
  ACCEPTED: "bg-[#E3D7FF] text-[#5a4e8c] border-[#a78bfa] ring-2 ring-[#C8BFF4] shadow-md",
  IN_PROGRESS_TICKET: "bg-[#FDE0C8] text-[#8c5a30] border-[#f97316] ring-2 ring-[#F9C8A0] shadow-md",
  REJECTED: "bg-[#FDD4D4] text-[#8c3d3d] border-[#f87171] ring-2 ring-[#F9B0B0] shadow-md",
  CANCELLED: "bg-[#E8E8E8] text-[#5c5c5c] border-[#9ca3af] ring-2 ring-[#D0D0D0] shadow-md",
  OPEN: "bg-[#FDD4D4] text-[#8c3d3d] border-[#f87171] ring-2 ring-[#F9B0B0] shadow-md",
  RESOLVED: "bg-[#C5F2D0] text-[#3d7a4a] border-[#4ade80] ring-2 ring-[#A3E4B8] shadow-md",
  BLOCKED: "bg-[#FDE0C8] text-[#8c5a30] border-[#f97316] ring-2 ring-[#F9C8A0] shadow-md",
};

const tabActiveStyles = {
  tasks: "bg-gradient-to-r from-emerald-400 to-green-500 text-white border-transparent shadow-md",
  tickets: "bg-gradient-to-r from-[#a78bfa] to-[#8a9df0] text-white border-transparent shadow-md",
  issues: "bg-gradient-to-r from-[#F995E1] to-[#c73e8d] text-white border-transparent shadow-md",
};

const sectionBgColors = {
  tasks: "bg-emerald-50/40 border-emerald-100/50",
  tickets: "bg-purple-50/40 border-purple-100/50",
  issues: "bg-red-50/40 border-red-100/50",
};

const sectionTitleColors = {
  tasks: "text-emerald-700",
  tickets: "text-purple-700",
  issues: "text-[#c73e8d]",
};

const sectionIconBg = {
  tasks: "bg-emerald-100 text-emerald-600",
  tickets: "bg-purple-100 text-purple-600",
  issues: "bg-[#F995E1]/20 text-[#c73e8d]",
};

const inputCls =
  "bg-white/60 border border-white/70 rounded-xl h-11 text-sm shadow-sm hover:border-[#8a9df0]/30 focus-visible:ring-[#8a9df0]/30 focus-visible:border-[#8a9df0]/50 transition-all placeholder:text-slate-300 w-full";

function CustomCalendar({
  value,
  onChange,
  disabled,
  iconColor = "text-[#F995E1]",
}: {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  iconColor?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [viewDate, setViewDate] = useState(() => {
    if (value) {
      const [y, m, d] = value.split('-').map(Number);
      return new Date(y, m - 1, d);
    }
    return new Date();
  });
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});
  const inputRef = useRef<HTMLDivElement>(null);
  const calendarRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (value) {
      const [y, m, d] = value.split('-').map(Number);
      setViewDate(new Date(y, m - 1, d));
    }
  }, [value]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  
  const selectedDate = value ? (() => {
    const [y, m, d] = value.split('-').map(Number);
    return new Date(y, m - 1, d);
  })() : null;

  const updatePosition = () => {
    if (inputRef.current) {
      const rect = inputRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      const calendarHeight = 340;
      
      let top: number;
      if (spaceBelow >= calendarHeight || spaceBelow >= spaceAbove) {
        top = rect.bottom + 6;
      } else {
        top = rect.top - calendarHeight - 6;
      }
      
      setDropdownStyle({
        position: 'fixed',
        top: Math.max(8, Math.min(top, window.innerHeight - calendarHeight - 8)),
        left: Math.max(8, Math.min(rect.left, window.innerWidth - 296)),
        width: 288,
        zIndex: 9999,
      });
    }
  };

  useEffect(() => {
    if (isOpen) {
      updatePosition();
      window.addEventListener("scroll", updatePosition, true);
      window.addEventListener("resize", updatePosition);
    }
    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [isOpen]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (calendarRef.current && !calendarRef.current.contains(e.target as Node) && inputRef.current && !inputRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [isOpen]);

  const handleDateSelect = (day: number) => {
    const selected = new Date(year, month, day);
    const formatted = `${selected.getFullYear()}-${String(selected.getMonth() + 1).padStart(2, '0')}-${String(selected.getDate()).padStart(2, '0')}`;
    onChange(formatted);
    setIsOpen(false);
  };

  const days = [];
  for (let i = 0; i < firstDayOfMonth; i++) days.push(<div key={`e-${i}`} className="h-9" />);
  for (let d = 1; d <= daysInMonth; d++) {
    days.push(
      <button key={d} type="button" onClick={() => handleDateSelect(d)}
        className={`h-9 rounded-lg text-sm font-medium transition-all
          ${isSelected(d) ? "bg-gradient-to-r from-[#8a9df0] to-[#F995E1] text-white shadow-md" :
            isToday(d) ? "bg-[#8a9df0]/10 text-[#8a9df0] ring-1 ring-[#8a9df0]/30" :
            "text-slate-600 hover:bg-[#8a9df0]/10 hover:text-[#8a9df0]"}`}>
        {d}
      </button>
    );
  }

  function isSelected(day: number) { 
    if (!selectedDate) return false;
    return selectedDate.getFullYear() === year && 
           selectedDate.getMonth() === month && 
           selectedDate.getDate() === day; 
  }
  
  function isToday(day: number) { 
    const today = new Date();
    return today.getFullYear() === year && 
           today.getMonth() === month && 
           today.getDate() === day; 
  }

  const calendar = (
    <div ref={calendarRef} style={dropdownStyle} className="bg-white/95 backdrop-blur-xl rounded-2xl border border-white/70 shadow-2xl p-4">
      <div className="flex items-center justify-between mb-4">
        <button type="button" onClick={() => setViewDate(new Date(year, month - 1, 1))} className="p-1.5 rounded-lg hover:bg-[#8a9df0]/10 text-slate-500 hover:text-[#8a9df0] transition-colors"><ChevronDown size={16} className="rotate-90" /></button>
        <h3 className="font-semibold text-slate-700 text-sm">{months[month]} {year}</h3>
        <button type="button" onClick={() => setViewDate(new Date(year, month + 1, 1))} className="p-1.5 rounded-lg hover:bg-[#8a9df0]/10 text-slate-500 hover:text-[#8a9df0] transition-colors"><ChevronDown size={16} className="-rotate-90" /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 mb-2">{["Su","Mo","Tu","We","Th","Fr","Sa"].map(d => <div key={d} className="h-8 flex items-center justify-center text-xs font-medium text-slate-400">{d}</div>)}</div>
      <div className="grid grid-cols-7 gap-1">{days}</div>
      <div className="mt-3 pt-3 border-t border-slate-100 flex justify-between">
        <button type="button" onClick={() => { onChange(""); setIsOpen(false); }} className="text-xs text-slate-400 hover:text-slate-600 transition-colors">Clear</button>
        <button type="button" onClick={() => {
          const today = new Date();
          const formatted = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
          onChange(formatted);
          setViewDate(new Date(today.getFullYear(), today.getMonth(), 1));
          setIsOpen(false);
        }} className="text-xs text-[#8a9df0] hover:text-[#7b8fe0] font-medium transition-colors">Today</button>
      </div>
    </div>
  );

  return (
    <div ref={inputRef} className="relative w-full">
      <div className="relative w-full">
        <Input 
          value={value} 
          readOnly 
          placeholder="Select date" 
          disabled={disabled} 
          onClick={() => !disabled && setIsOpen(!isOpen)} 
          className={`${inputCls} pl-9 pr-10 cursor-pointer w-full`} 
        />
        <Calendar size={15} className={`absolute left-3 top-1/2 -translate-y-1/2 ${iconColor} pointer-events-none`} />
        {value && (
          <button 
            type="button" 
            onClick={(e) => { e.stopPropagation(); onChange(""); }} 
            className="absolute right-9 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
          >
            ×
          </button>
        )}
        <ChevronDown 
          size={14} 
          className={`absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none transition-transform ${isOpen ? "rotate-180" : ""}`} 
        />
      </div>
      {isOpen && mounted && createPortal(calendar, document.body)}
    </div>
  );
}

function SummaryPage() {
  const { user } = useUserStore();
  const isOwner = user?.role === "OWNER";

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<SummaryResponse | null>(null);
  const [employees, setEmployees] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);

  const [userSearch, setUserSearch] = useState("");
  const [projectSearch, setProjectSearch] = useState("");
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showProjectDropdown, setShowProjectDropdown] = useState(false);
  const userRef = useRef<HTMLDivElement>(null);
  const projectRef = useRef<HTMLDivElement>(null);

  const [selectedUsers, setSelectedUsers] = useState<any[]>([]);
  const [selectedProjects, setSelectedProjects] = useState<any[]>([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedTaskStatuses, setSelectedTaskStatuses] = useState<string[]>([]);
  const [selectedTicketStatuses, setSelectedTicketStatuses] = useState<string[]>([]);
  const [selectedIssueStatuses, setSelectedIssueStatuses] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [activeTab, setActiveTab] = useState<"tasks" | "tickets" | "issues">("tasks");

  useEffect(() => { if (!isOwner) return; fetchInitialData(); }, []);
  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (userRef.current && !userRef.current.contains(e.target as Node)) setShowUserDropdown(false);
      if (projectRef.current && !projectRef.current.contains(e.target as Node)) setShowProjectDropdown(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const fetchInitialData = async () => {
    try { setLoading(true); const [emps, projs] = await Promise.all([authApi.getAllUsers(), projectApi.getAll(1, 100)]); setEmployees(emps); setProjects(projs.data || []); await fetchSummary(); }
    catch { toast.error("Failed to load data"); }
    finally { setLoading(false); }
  };

  const fetchSummary = async () => {
    try { setLoading(true); const params: any = { page, limit: 20 }; if (selectedUsers.length) params.userIds = selectedUsers.map(u => u.id).join(","); if (selectedProjects.length) params.projectIds = selectedProjects.map(p => p.id).join(","); if (startDate) params.startDate = startDate; if (endDate) params.endDate = endDate; if (selectedTaskStatuses.length) params.taskStatuses = selectedTaskStatuses.join(","); if (selectedTicketStatuses.length) params.ticketStatuses = selectedTicketStatuses.join(","); if (selectedIssueStatuses.length) params.issueStatuses = selectedIssueStatuses.join(","); setData(await summaryApi.getSummary(params)); }
    catch { toast.error("Failed to fetch summary"); }
    finally { setLoading(false); }
  };

  const toggleUser = (u: any) => {
    setSelectedUsers(prev =>
      prev.find(x => x.id === u.id)
        ? prev.filter(x => x.id !== u.id)
        : [...prev, u]
    );
    setPage(1);
    setShowUserDropdown(false);
  };

  const toggleProject = (p: any) => {
    setSelectedProjects(prev =>
      prev.find(x => x.id === p.id)
        ? prev.filter(x => x.id !== p.id)
        : [...prev, p]
    );
    setPage(1);
    setShowProjectDropdown(false);
  };

  const toggleStatus = (status: string, type: "task" | "ticket" | "issue") => {
    if (type === "task") setSelectedTaskStatuses(prev => prev.includes(status) ? prev.filter(s => s !== status) : [...prev, status]);
    else if (type === "ticket") setSelectedTicketStatuses(prev => prev.includes(status) ? prev.filter(s => s !== status) : [...prev, status]);
    else setSelectedIssueStatuses(prev => prev.includes(status) ? prev.filter(s => s !== status) : [...prev, status]);
    setPage(1);
  };
  const handleApply = () => { setPage(1); fetchSummary(); };
  const handlePageChange = (np: number) => { setPage(np); setTimeout(() => fetchSummary(), 0); };

  const filteredUsers = userSearch.trim() ? employees.filter(e => `${e.firstName} ${e.lastName} ${e.email}`.toLowerCase().includes(userSearch.toLowerCase())) : employees;
  const filteredProjects = projectSearch.trim() ? projects.filter((p: any) => p.name.toLowerCase().includes(projectSearch.toLowerCase())) : projects;

  const taskTP = data?.meta.taskTotalPages || 1;
  const ticketTP = data?.meta.ticketTotalPages || 1;
  const issueTP = data?.meta.issueTotalPages || 1;
  const curTP = activeTab === "tasks" ? taskTP : activeTab === "tickets" ? ticketTP : issueTP;

  const getStatusColor = (status: string, isSelected: boolean) => isSelected ? (selectedStatusColors[status] || "") : (statusBaseColors[status] || "bg-slate-50 text-slate-500 border-slate-200");

  const tabInactiveStyles = {
    tasks: "bg-white/50 border border-emerald-200 text-emerald-700 hover:bg-emerald-50",
    tickets: "bg-white/50 border border-purple-200 text-purple-700 hover:bg-purple-50",
    issues: "bg-white/50 border border-[#F995E1]/30 text-[#c73e8d] hover:bg-[#F995E1]/10",
  };

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] w-full">
        <div className="w-full space-y-6 px-4 sm:px-6 lg:px-8 py-4">

          <div>
            <h2 className="text-2xl font-bold text-slate-800">Summary</h2>
            <p className="text-sm text-slate-400 mt-1">Filter and view tasks, tickets, and issues across employees and projects.</p>
          </div>

          <div className="bg-white/40 backdrop-blur-sm rounded-3xl p-4 sm:p-6 border border-white/60 w-full space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1.5 w-full" ref={userRef}>
                <label className="text-xs font-medium text-slate-500 flex items-center gap-1.5"><User size={12} className="text-[#8a9df0]" />Employees</label>
                <div className="relative w-full">
                  <Input value={userSearch} onChange={e => { setUserSearch(e.target.value); setShowUserDropdown(true); }} onFocus={() => setShowUserDropdown(true)} placeholder="Search employees..." className={`${inputCls} focus:border-[#8a9df0]/50`} />
                  {showUserDropdown && (
                    <div className="absolute z-20 mt-1 w-full bg-white/95 backdrop-blur-xl rounded-2xl border border-white/70 shadow-xl max-h-48 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                      {filteredUsers.map(u => (
                        <button 
                          key={u.id} 
                          type="button" 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleUser(u);
                          }} 
                          className={`w-full text-left px-3 py-2 text-sm hover:bg-[#E3D7FF]/30 border-b border-slate-100 last:border-0 transition-colors ${selectedUsers.find(x => x.id === u.id) ? "bg-[#8a9df0]/10 text-[#8a9df0] font-medium" : ""}`}
                        >
                          {u.firstName} {u.lastName} <span className="text-slate-400 text-xs ml-1">({u.email})</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {selectedUsers.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {selectedUsers.map(u => (
                      <div key={u.id} className="flex items-center gap-1 bg-[#8a9df0]/15 text-[#8a9df0] border border-[#8a9df0]/20 rounded-full text-xs py-0.5 pl-2.5 pr-1">
                        <span>{u.firstName} {u.lastName}</span>
                        <button
                          type="button"
                          onClick={() => toggleUser(u)}
                          className="p-0.5 rounded-full hover:bg-red-100 hover:text-red-500 transition-colors"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-1.5 w-full" ref={projectRef}>
                <label className="text-xs font-medium text-slate-500 flex items-center gap-1.5"><FolderKanban size={12} className="text-cyan-500" />Projects</label>
                <div className="relative w-full">
                  <Input value={projectSearch} onChange={e => { setProjectSearch(e.target.value); setShowProjectDropdown(true); }} onFocus={() => setShowProjectDropdown(true)} placeholder="Search projects..." className={`${inputCls} focus:border-cyan-400/50`} />
                  {showProjectDropdown && (
                    <div className="absolute z-20 mt-1 w-full bg-white/95 backdrop-blur-xl rounded-2xl border border-white/70 shadow-xl max-h-48 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                      {filteredProjects.map((p: any) => (
                        <button 
                          key={p.id} 
                          type="button" 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleProject(p);
                          }} 
                          className={`w-full text-left px-3 py-2 text-sm hover:bg-cyan-50 border-b border-slate-100 last:border-0 transition-colors ${selectedProjects.find(x => x.id === p.id) ? "bg-cyan-50 text-cyan-600 font-medium" : ""}`}
                        >
                          {p.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {selectedProjects.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {selectedProjects.map((p: any) => (
                      <div key={p.id} className="flex items-center gap-1 bg-cyan-50 text-cyan-600 border border-cyan-200 rounded-full text-xs py-0.5 pl-2.5 pr-1">
                        <span>{p.name}</span>
                        <button
                          type="button"
                          onClick={() => toggleProject(p)}
                          className="p-0.5 rounded-full hover:bg-red-100 hover:text-red-500 transition-colors"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-1.5 w-full">
                <label className="text-xs font-medium text-slate-500 flex items-center gap-1.5"><Calendar size={12} className="text-[#F995E1]" />Start Date</label>
                <CustomCalendar value={startDate} onChange={setStartDate} iconColor="text-[#F995E1]" />
              </div>

              <div className="space-y-1.5 w-full">
                <label className="text-xs font-medium text-slate-500 flex items-center gap-1.5"><Calendar size={12} className="text-[#F995E1]" />End Date</label>
                <CustomCalendar value={endDate} onChange={setEndDate} iconColor="text-[#F995E1]" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className={`space-y-2 rounded-2xl p-4 border ${sectionBgColors.tasks}`}>
                <div className="flex items-center gap-2"><div className={`p-1 rounded-lg ${sectionIconBg.tasks}`}><CheckCircle2 size={12} /></div><label className={`text-xs font-semibold ${sectionTitleColors.tasks}`}>Task Status</label></div>
                <div className="flex flex-wrap gap-1.5">
                  {TASK_STATUSES.map(s => {
                    const isSelected = selectedTaskStatuses.includes(s);
                    return <Badge key={s} onClick={() => toggleStatus(s, "task")} className={`cursor-pointer border text-[11px] py-1 px-2.5 transition-all duration-200 ${getStatusColor(s, isSelected)}`}>{s.replace(/_/g, " ")}</Badge>;
                  })}
                </div>
              </div>

              <div className={`space-y-2 rounded-2xl p-4 border ${sectionBgColors.tickets}`}>
                <div className="flex items-center gap-2"><div className={`p-1 rounded-lg ${sectionIconBg.tickets}`}><Ticket size={12} /></div><label className={`text-xs font-semibold ${sectionTitleColors.tickets}`}>Ticket Status</label></div>
                <div className="flex flex-wrap gap-1.5">
                  {TICKET_STATUSES.map(s => {
                    const isSelected = selectedTicketStatuses.includes(s);
                    return <Badge key={s} onClick={() => toggleStatus(s, "ticket")} className={`cursor-pointer border text-[11px] py-1 px-2.5 transition-all duration-200 ${getStatusColor(s, isSelected)}`}>{s.replace(/_/g, " ")}</Badge>;
                  })}
                </div>
              </div>

              <div className={`space-y-2 rounded-2xl p-4 border ${sectionBgColors.issues}`}>
                <div className="flex items-center gap-2"><div className={`p-1 rounded-lg ${sectionIconBg.issues}`}><AlertCircle size={12} /></div><label className={`text-xs font-semibold ${sectionTitleColors.issues}`}>Issue Status</label></div>
                <div className="flex flex-wrap gap-1.5">
                  {ISSUE_STATUSES.map(s => {
                    const isSelected = selectedIssueStatuses.includes(s);
                    return <Badge key={s} onClick={() => toggleStatus(s, "issue")} className={`cursor-pointer border text-[11px] py-1 px-2.5 transition-all duration-200 ${getStatusColor(s, isSelected)}`}>{s.replace(/_/g, " ")}</Badge>;
                  })}
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button onClick={handleApply} className="bg-gradient-to-r from-[#8a9df0] via-[#a78bfa] to-[#F995E1] text-white rounded-xl h-10 text-sm gap-2 shadow-md hover:shadow-lg hover:opacity-95 transition-all"><Filter size={14} />Apply Filters</Button>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-12 w-full"><Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" /></div>
          ) : !data ? null : (
            <div className="bg-white/40 backdrop-blur-sm rounded-3xl p-4 sm:p-6 border border-white/60 w-full">
              <div className="flex items-center gap-2 sm:gap-3 mb-5 flex-wrap">
                {(["tasks", "tickets", "issues"] as const).map(tab => {
                  const count = tab === "tasks" ? data.meta.totalTasks : tab === "tickets" ? data.meta.totalTickets : data.meta.totalIssues;
                  const Icon = tab === "tasks" ? CheckCircle2 : tab === "tickets" ? Ticket : AlertCircle;
                  return (
                    <Button key={tab} variant={activeTab === tab ? "default" : "outline"} onClick={() => { setActiveTab(tab); setPage(1); }}
                      className={`rounded-xl text-xs sm:text-sm gap-2 capitalize transition-all duration-300 h-9 sm:h-10 px-3 sm:px-4 ${activeTab === tab ? tabActiveStyles[tab] : tabInactiveStyles[tab]}`}>
                      <Icon size={14} />{tab} <span className="font-bold">({count})</span>
                    </Button>
                  );
                })}
              </div>

              {activeTab === "tasks" && (
                data.tasks.length === 0 ? (
                  <div className="flex flex-col items-center py-12 text-slate-400"><CheckCircle2 size={40} className="text-emerald-300 mb-3" /><p className="text-sm">No tasks found</p></div>
                ) : (
                  <div className="space-y-2">
                    {data.tasks.map((task: SummaryTask) => (
                      <Link key={task.id} href={`/dashboard/daily-tasks/${task.id}`} className="block w-full">
                        <div className="bg-white/50 backdrop-blur-sm rounded-2xl p-3 sm:p-4 border border-white/60 hover:border-emerald-200/50 hover:shadow-sm transition-all w-full cursor-pointer">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 w-full">
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm text-slate-800 truncate">{task.title}</p>
                              <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-slate-400">
                                <span className="flex items-center gap-1"><User size={10} className="text-[#8a9df0]" />{task.user.firstName} {task.user.lastName}</span>
                                {task.project && <span className="flex items-center gap-1"><FolderKanban size={10} className="text-cyan-500" />{task.project.name}</span>}
                                <div className="flex items-center gap-1">
                                  <Calendar size={10} className="text-[#F995E1]" />
                                  {task.taskDates?.slice(0, 3).map((date, i) => (
                                    <span key={i} className="bg-[#F995E1]/10 text-[#c73e8d] px-1 rounded text-[10px]">
                                      {new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                                    </span>
                                  ))}
                                  {task.taskDates?.length > 3 && (
                                    <span className="text-slate-400 text-[10px]">+{task.taskDates.length - 3}</span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <Badge className={`${statusBaseColors[task.status] || ""} border text-[11px] shrink-0`}>{task.status.replace(/_/g, " ")}</Badge>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )
              )}

              {activeTab === "tickets" && (
                data.tickets.length === 0 ? (
                  <div className="flex flex-col items-center py-12 text-slate-400"><Ticket size={40} className="text-purple-300 mb-3" /><p className="text-sm">No tickets found</p></div>
                ) : (
                  <div className="space-y-2">
                    {data.tickets.map((ticket: SummaryTicket) => (
                      <Link key={ticket.id} href={`/dashboard/tickets/${ticket.id}`} className="block w-full">
                        <div className="bg-white/50 backdrop-blur-sm rounded-2xl p-3 sm:p-4 border border-white/60 hover:border-purple-200/50 hover:shadow-sm transition-all w-full cursor-pointer">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 w-full">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2"><span className="text-[11px] font-mono font-bold text-[#a78bfa] bg-purple-50 px-1.5 py-0.5 rounded shrink-0">#{ticket.ticketNumber}</span><p className="font-medium text-sm text-slate-800 truncate">{ticket.title}</p></div>
                              <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-slate-400">
                                <span className="flex items-center gap-1"><User size={10} className="text-[#8a9df0]" />{ticket.requester.firstName} {ticket.requester.lastName}</span>
                                {ticket.assignee && <span className="flex items-center gap-1">→ <User size={10} className="text-amber-500" />{ticket.assignee.firstName} {ticket.assignee.lastName}</span>}
                                {ticket.project && <span className="flex items-center gap-1"><FolderKanban size={10} className="text-cyan-500" />{ticket.project.name}</span>}
                              </div>
                            </div>
                            <Badge className={`${statusBaseColors[ticket.status] || ""} border text-[11px] shrink-0`}>{ticket.status.replace(/_/g, " ")}</Badge>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )
              )}

              {activeTab === "issues" && (
                data.issues.length === 0 ? (
                  <div className="flex flex-col items-center py-12 text-slate-400"><AlertCircle size={40} className="text-[#F995E1]/40 mb-3" /><p className="text-sm">No issues found</p></div>
                ) : (
                  <div className="space-y-2">
                    {data.issues.map((issue: SummaryIssue) => (
                      <Link key={issue.id} href={`/dashboard/issues/${issue.id}`} className="block w-full">
                        <div className="bg-white/50 backdrop-blur-sm rounded-2xl p-3 sm:p-4 border border-white/60 hover:border-[#F995E1]/30 hover:shadow-sm transition-all w-full cursor-pointer">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 w-full">
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm text-slate-800 truncate">{issue.issue}</p>
                              <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-slate-400">
                                <span className="flex items-center gap-1"><User size={10} className="text-[#8a9df0]" />{issue.user.firstName} {issue.user.lastName}</span>
                                {issue.project && <span className="flex items-center gap-1"><FolderKanban size={10} className="text-cyan-500" />{issue.project.name}</span>}
                                <span className="flex items-center gap-1"><Calendar size={10} className="text-[#F995E1]" />{new Date(issue.issueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
                              </div>
                            </div>
                            <Badge className={`${statusBaseColors[issue.status] || ""} border text-[11px] shrink-0`}>{issue.status.replace(/_/g, " ")}</Badge>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )
              )}

              {curTP > 1 && (
                <div className="flex items-center justify-center gap-3 pt-5">
                  <Button variant="outline" size="sm" onClick={() => handlePageChange(page - 1)} disabled={page === 1} className="rounded-xl border-[#8a9df0]/30 text-[#8a9df0] hover:bg-[#8a9df0]/10 h-8 text-xs"><ChevronLeft size={14} /></Button>
                  <span className="text-xs text-slate-500 font-medium">Page {page} of {curTP}</span>
                  <Button variant="outline" size="sm" onClick={() => handlePageChange(page + 1)} disabled={page === curTP} className="rounded-xl border-[#8a9df0]/30 text-[#8a9df0] hover:bg-[#8a9df0]/10 h-8 text-xs"><ChevronRight size={14} /></Button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default withRoleGuard(SummaryPage, {
  allowedRoles: ["OWNER"],
});
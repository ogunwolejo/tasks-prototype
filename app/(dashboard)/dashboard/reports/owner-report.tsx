"use client";

import { useEffect, useState, useRef } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { api } from "@/lib/axios";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { authApi } from "@/services/auth.service";
import { weeklyReportApi, WeeklyReportData } from "@/services/weekly-report.service";
import { useUserStore } from "@/stores/useUserStore";
import { getImageUrl } from "@/lib/helpers";
import { toast } from "sonner";
import {
  Loader2, Search, X, User, FileText, Download, Calendar,
  CheckCircle2, Clock, AlertCircle, Ticket, PlayCircle,
  ChevronDown, Target, FolderKanban, TrendingUp, Users, Send,
} from "lucide-react";
import { createPortal } from "react-dom";

const inputCls = "bg-white/60 border border-white/70 rounded-xl h-11 text-sm shadow-sm hover:border-[#8a9df0]/30 focus-visible:ring-[#8a9df0]/30 focus-visible:border-[#8a9df0]/50 transition-all placeholder:text-slate-300 w-full";

const taskStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    TODO: "bg-slate-100 text-slate-700", IN_PROGRESS: "bg-blue-100 text-blue-700", DONE: "bg-green-100 text-green-700",
    SUSPENDED: "bg-yellow-100 text-yellow-700", STOPPED: "bg-red-100 text-red-700",
  };
  return colors[status] || "bg-slate-100 text-slate-700";
};

const ticketStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    PENDING: "bg-amber-100 text-amber-700", ASSIGNED: "bg-blue-100 text-blue-700", ACCEPTED: "bg-purple-100 text-purple-700",
    IN_PROGRESS: "bg-orange-100 text-orange-700", DONE: "bg-green-100 text-green-700",
    REJECTED: "bg-red-100 text-red-700", CANCELLED: "bg-slate-100 text-slate-600",
  };
  return colors[status] || "bg-slate-100 text-slate-700";
};

const issueStatusColor = (status: string) => {
  const colors: Record<string, string> = { OPEN: "bg-red-100 text-red-700", RESOLVED: "bg-green-100 text-green-700", BLOCKED: "bg-yellow-100 text-yellow-700" };
  return colors[status] || "bg-slate-100 text-slate-700";
};

const PRESET_PERIODS = [
  { label: "This Week", getValue: () => {
    const now = new Date(); const day = now.getDay();
    const start = new Date(now); start.setDate(now.getDate() - day + (day === 0 ? -6 : 1));
    const end = new Date(now); end.setDate(start.getDate() + 6);
    return { start: formatDate(start), end: formatDate(end) };
  }},
  { label: "Last Week", getValue: () => {
    const now = new Date(); const day = now.getDay();
    const lastMonday = new Date(now); lastMonday.setDate(now.getDate() - day - 6);
    const lastSunday = new Date(lastMonday); lastSunday.setDate(lastMonday.getDate() + 6);
    return { start: formatDate(lastMonday), end: formatDate(lastSunday) };
  }},
  { label: "This Month", getValue: () => {
    const now = new Date();
    return { start: formatDate(new Date(now.getFullYear(), now.getMonth(), 1)), end: formatDate(new Date(now.getFullYear(), now.getMonth() + 1, 0)) };
  }},
  { label: "Last Month", getValue: () => {
    const now = new Date();
    return { start: formatDate(new Date(now.getFullYear(), now.getMonth() - 1, 1)), end: formatDate(new Date(now.getFullYear(), now.getMonth(), 0)) };
  }},
];

function formatDate(date: Date): string { return date.toISOString().split("T")[0]; }

function CustomCalendar({ value, onChange, disabled, iconColor = "text-[#F995E1]" }: { value: string; onChange: (value: string) => void; disabled?: boolean; iconColor?: string; }) {
  const [isOpen, setIsOpen] = useState(false);
  const [viewDate, setViewDate] = useState(() => { if (value) { const [y, m, d] = value.split('-').map(Number); return new Date(y, m - 1, d); } return new Date(); });
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});
  const inputRef = useRef<HTMLDivElement>(null);
  const calendarRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  useEffect(() => { if (value) { const [y, m, d] = value.split('-').map(Number); setViewDate(new Date(y, m - 1, d)); } }, [value]);

  const year = viewDate.getFullYear(); const month = viewDate.getMonth();
  const months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const daysInMonth = new Date(year, month + 1, 0).getDate(); const firstDayOfMonth = new Date(year, month, 1).getDay();
  const selectedDate = value ? (() => { const [y, m, d] = value.split('-').map(Number); return new Date(y, m - 1, d); })() : null;

  const updatePosition = () => {
    if (inputRef.current) {
      const rect = inputRef.current.getBoundingClientRect(); const calendarHeight = 340;
      const top = (window.innerHeight - rect.bottom >= calendarHeight || window.innerHeight - rect.bottom >= rect.top) ? rect.bottom + 6 : rect.top - calendarHeight - 6;
      setDropdownStyle({ position: 'fixed', top: Math.max(8, Math.min(top, window.innerHeight - calendarHeight - 8)), left: Math.max(8, Math.min(rect.left, window.innerWidth - 296)), width: 288, zIndex: 9999 });
    }
  };
  useEffect(() => { if (isOpen) { updatePosition(); window.addEventListener("scroll", updatePosition, true); window.addEventListener("resize", updatePosition); } return () => { window.removeEventListener("scroll", updatePosition, true); window.removeEventListener("resize", updatePosition); }; }, [isOpen]);
  useEffect(() => { const handler = (e: MouseEvent) => { if (calendarRef.current && !calendarRef.current.contains(e.target as Node) && inputRef.current && !inputRef.current.contains(e.target as Node)) setIsOpen(false); }; if (isOpen) document.addEventListener("mousedown", handler); return () => document.removeEventListener("mousedown", handler); }, [isOpen]);

  const handleDateSelect = (day: number) => { const selected = new Date(year, month, day); onChange(`${selected.getFullYear()}-${String(selected.getMonth() + 1).padStart(2, '0')}-${String(selected.getDate()).padStart(2, '0')}`); setIsOpen(false); };
  const days = []; for (let i = 0; i < firstDayOfMonth; i++) days.push(<div key={`e-${i}`} className="h-9" />);
  for (let d = 1; d <= daysInMonth; d++) { days.push(<button key={d} type="button" onClick={() => handleDateSelect(d)} className={`h-9 rounded-lg text-sm font-medium transition-all ${selectedDate && selectedDate.getFullYear() === year && selectedDate.getMonth() === month && selectedDate.getDate() === d ? "bg-gradient-to-r from-[#8a9df0] to-[#F995E1] text-white shadow-md" : new Date().getFullYear() === year && new Date().getMonth() === month && new Date().getDate() === d ? "bg-[#8a9df0]/10 text-[#8a9df0] ring-1 ring-[#8a9df0]/30" : "text-slate-600 hover:bg-[#8a9df0]/10 hover:text-[#8a9df0]"}`}>{d}</button>); }

  const calendar = (
    <div ref={calendarRef} style={dropdownStyle} className="bg-white/95 backdrop-blur-xl rounded-2xl border border-white/70 shadow-2xl p-4">
      <div className="flex items-center justify-between mb-4"><button type="button" onClick={() => setViewDate(new Date(year, month - 1, 1))} className="p-1.5 rounded-lg hover:bg-[#8a9df0]/10 text-slate-500"><ChevronDown size={16} className="rotate-90" /></button><h3 className="font-semibold text-slate-700 text-sm">{months[month]} {year}</h3><button type="button" onClick={() => setViewDate(new Date(year, month + 1, 1))} className="p-1.5 rounded-lg hover:bg-[#8a9df0]/10 text-slate-500"><ChevronDown size={16} className="-rotate-90" /></button></div>
      <div className="grid grid-cols-7 gap-1 mb-2">{["Su","Mo","Tu","We","Th","Fr","Sa"].map(d => <div key={d} className="h-8 flex items-center justify-center text-xs font-medium text-slate-400">{d}</div>)}</div>
      <div className="grid grid-cols-7 gap-1">{days}</div>
      <div className="mt-3 pt-3 border-t border-slate-100 flex justify-between"><button type="button" onClick={() => { onChange(""); setIsOpen(false); }} className="text-xs text-slate-400 hover:text-slate-600">Clear</button><button type="button" onClick={() => { const t = new Date(); onChange(`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`); setViewDate(new Date(t.getFullYear(), t.getMonth(), 1)); setIsOpen(false); }} className="text-xs text-[#8a9df0] hover:text-[#7b8fe0] font-medium">Today</button></div>
    </div>
  );
  return (<div ref={inputRef} className="relative w-full"><div className="relative w-full"><Input value={value} readOnly placeholder="Select date" disabled={disabled} onClick={() => !disabled && setIsOpen(!isOpen)} className={`${inputCls} pl-9 pr-10 cursor-pointer w-full text-xs`} /><Calendar size={15} className={`absolute left-3 top-1/2 -translate-y-1/2 ${iconColor} pointer-events-none`} />{value && <button type="button" onClick={(e) => { e.stopPropagation(); onChange(""); }} className="absolute right-9 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">×</button>}<ChevronDown size={14} className={`absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none transition-transform ${isOpen ? "rotate-180" : ""}`} /></div>{isOpen && mounted && createPortal(calendar, document.body)}</div>);
}

function ReportView({ report }: { report: WeeklyReportData }) {
  return (
    <div className="bg-white/50 backdrop-blur-xl border border-white/60 rounded-3xl p-6 sm:p-8 shadow-xl w-full">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#8a9df0]/20 to-[#F995E1]/20 flex items-center justify-center ring-2 ring-white shadow-lg overflow-hidden">
            {report.employee.profileImage ? <img src={getImageUrl(report.employee.profileImage)} alt="" className="w-full h-full object-cover" /> : <User size={24} className="text-[#8a9df0]" />}
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-800">{report.employee.firstName} {report.employee.lastName}</h3>
            <p className="text-sm text-slate-400">{report.employee.email} • {report.employee.role}</p>
            <p className="text-xs text-slate-400 mt-0.5">{new Date(report.period.startDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })} - {new Date(report.period.endDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</p>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
        {[
          { label: "Total Tasks", value: report.summary.totalTasks, icon: Target, color: "text-[#8a9df0]", bg: "from-[#8a9df0]/10 to-[#E3D7FF]/10" },
          { label: "Completed", value: report.summary.completedTasks, icon: CheckCircle2, color: "text-green-500", bg: "from-green-100 to-emerald-50" },
          { label: "Total Issues", value: report.summary.totalIssues, icon: AlertCircle, color: "text-red-500", bg: "from-red-100 to-orange-50" },
          { label: "Resolved Issues", value: report.summary.resolvedIssues, icon: CheckCircle2, color: "text-emerald-500", bg: "from-emerald-100 to-green-50" },
          { label: "Total Tickets", value: report.summary.totalTickets, icon: Ticket, color: "text-purple-500", bg: "from-purple-100 to-violet-50" },
          { label: "Completed Tickets", value: report.summary.completedTickets, icon: CheckCircle2, color: "text-sky-500", bg: "from-sky-100 to-blue-50" },
        ].map((card) => { const Icon = card.icon; return (<div key={card.label} className={`bg-gradient-to-br ${card.bg} rounded-2xl p-4 border border-white/60 w-full`}><Icon size={20} className={`${card.color} mb-2`} /><p className="text-xl font-bold text-slate-800">{card.value}</p><p className="text-[10px] text-slate-500">{card.label}</p></div>); })}
      </div>
      {report.tasks.length > 0 && (
        <div className="mb-8"><h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2"><Target size={14} className="text-[#8a9df0]" />Tasks ({report.tasks.length})</h4><div className="space-y-2">{report.tasks.slice(0, 5).map((task: any) => (<div key={task.id} className="bg-white/40 rounded-2xl p-4 border border-white/60 w-full"><div className="flex items-start justify-between gap-3"><div className="flex-1 min-w-0"><div className="flex items-center gap-2 mb-1"><span className="text-xs font-mono text-[#8a9df0] bg-[#8a9df0]/10 px-2 py-0.5 rounded">#{task.taskNumber}</span><span className="font-medium text-sm text-slate-800 truncate">{task.title}</span></div><p className="text-xs text-slate-500 line-clamp-2">{task.description}</p>{task.project && <div className="flex items-center gap-1.5 mt-1.5"><FolderKanban size={10} className="text-cyan-500" /><span className="text-[10px] text-slate-400">{task.project.name}</span></div>}</div><Badge className={`${taskStatusColor(task.status)} border-0 text-[10px] shrink-0`}>{task.status.replace(/_/g, " ")}</Badge></div></div>))}{report.tasks.length > 5 && <p className="text-[10px] text-slate-400 text-center">+{report.tasks.length - 5} more tasks</p>}</div></div>
      )}
      {report.tickets.length > 0 && (
        <div className="mb-8"><h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2"><Ticket size={14} className="text-purple-500" />Tickets ({report.tickets.length})</h4><div className="space-y-2">{report.tickets.slice(0, 5).map((ticket: any) => (<div key={ticket.id} className="bg-white/40 rounded-2xl p-4 border border-white/60 w-full"><div className="flex items-start justify-between gap-3"><div className="flex-1 min-w-0"><div className="flex items-center gap-2 mb-1"><span className="text-xs font-mono text-purple-500 bg-purple-50 px-2 py-0.5 rounded">#{ticket.ticketNumber}</span><span className="font-medium text-sm text-slate-800 truncate">{ticket.title}</span></div><p className="text-xs text-slate-500 line-clamp-2">{ticket.description}</p><div className="flex items-center gap-2 mt-1.5">{ticket.project && <span className="text-[10px] text-slate-400 flex items-center gap-1"><FolderKanban size={10} className="text-cyan-500" />{ticket.project.name}</span>}{ticket.requester && <span className="text-[10px] text-slate-400">by {ticket.requester.firstName} {ticket.requester.lastName}</span>}</div></div><Badge className={`${ticketStatusColor(ticket.status)} border-0 text-[10px] shrink-0`}>{ticket.status.replace(/_/g, " ")}</Badge></div></div>))}{report.tickets.length > 5 && <p className="text-[10px] text-slate-400 text-center">+{report.tickets.length - 5} more tickets</p>}</div></div>
      )}
      {report.issues.length > 0 && (
        <div className="mb-8"><h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2"><AlertCircle size={14} className="text-red-500" />Issues ({report.issues.length})</h4><div className="space-y-2">{report.issues.slice(0, 5).map((issue: any) => (<div key={issue.id} className="bg-white/40 rounded-2xl p-4 border border-white/60 w-full"><div className="flex items-start justify-between gap-3"><div className="flex-1 min-w-0"><p className="font-medium text-sm text-slate-800 truncate">{issue.issue}</p><p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{issue.impact}</p>{issue.project && <div className="flex items-center gap-1.5 mt-1.5"><FolderKanban size={10} className="text-cyan-500" /><span className="text-[10px] text-slate-400">{issue.project.name}</span></div>}</div><Badge className={`${issueStatusColor(issue.status)} border-0 text-[10px] shrink-0`}>{issue.status}</Badge></div></div>))}{report.issues.length > 5 && <p className="text-[10px] text-slate-400 text-center">+{report.issues.length - 5} more issues</p>}</div></div>
      )}
      {report.tasks.length === 0 && report.tickets.length === 0 && report.issues.length === 0 && <div className="text-center py-8 text-slate-400"><p className="text-sm">No data found for this period</p></div>}
    </div>
  );
}

function ReportsPage() {
  const { user } = useUserStore();
  const isOwner = user?.role === "OWNER";

  const [employees, setEmployees] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEmployees, setSelectedEmployees] = useState<any[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showPresetDropdown, setShowPresetDropdown] = useState(false);
  const [startDate, setStartDate] = useState(PRESET_PERIODS[0].getValue().start);
  const [endDate, setEndDate] = useState(PRESET_PERIODS[0].getValue().end);
  const [reports, setReports] = useState<WeeklyReportData[]>([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [submittingOwn, setSubmittingOwn] = useState(false);
  const [activePreset, setActivePreset] = useState("This Week");
  const [activeTab, setActiveTab] = useState<"generate" | "archived">("generate");
  const [archivedReports, setArchivedReports] = useState<any[]>([]);
  const [loadingArchived, setLoadingArchived] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const presetRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (isOwner) fetchEmployees(); }, []);
  useEffect(() => { if (activeTab === "archived") fetchArchivedReports(); }, [activeTab]);
  useEffect(() => { const handler = (e: MouseEvent) => { if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setShowDropdown(false); if (presetRef.current && !presetRef.current.contains(e.target as Node)) setShowPresetDropdown(false); }; document.addEventListener("mousedown", handler); return () => document.removeEventListener("mousedown", handler); }, []);

  const fetchEmployees = async () => { try { setLoading(true); const emps = await authApi.getAllUsers(); setEmployees(emps.filter((e: any) => e.role !== "OWNER")); } catch { toast.error("Failed to load employees"); } finally { setLoading(false); } };
  const fetchArchivedReports = async () => { try { setLoadingArchived(true); const response = await api.get("/weekly-reports/archived"); setArchivedReports(response.data); } catch { toast.error("Failed to load archived reports"); } finally { setLoadingArchived(false); } };

  const filteredEmployees = searchQuery.trim() ? employees.filter((e: any) => `${e.firstName} ${e.lastName} ${e.email}`.toLowerCase().includes(searchQuery.toLowerCase()) && !selectedEmployees.find(s => s.id === e.id)) : employees.filter((e: any) => !selectedEmployees.find(s => s.id === e.id));
  const handleSelectEmployee = (emp: any) => { setSelectedEmployees(prev => [...prev, emp]); setSearchQuery(""); setShowDropdown(false); };
  const handleRemoveEmployee = (emp: any) => { setSelectedEmployees(prev => prev.filter(e => e.id !== emp.id)); };
  const handlePreset = (preset: typeof PRESET_PERIODS[0]) => { const { start, end } = preset.getValue(); setStartDate(start); setEndDate(end); setActivePreset(preset.label); setShowPresetDropdown(false); };

  const handleGenerate = async () => {
    if (selectedEmployees.length === 0) return toast.error("Please select at least one employee");
    if (!startDate || !endDate) return toast.error("Please select date range");
    try { setGenerating(true); const results = await Promise.all(selectedEmployees.map(emp => weeklyReportApi.generate(emp.id, startDate, endDate))); setReports(results); toast.success(`Reports generated for ${results.length} employee(s)`); }
    catch (error: any) { toast.error(error.response?.data?.message || "Failed to generate reports"); }
    finally { setGenerating(false); }
  };

  const handleSubmitMyReport = async () => {
    try { setSubmittingOwn(true); const result = await weeklyReportApi.submitMyReport(startDate, endDate); setReports([result]); toast.success("Report submitted and sent to owner!"); }
    catch (error: any) { toast.error(error.response?.data?.message || "Failed to submit report"); }
    finally { setSubmittingOwn(false); }
  };

  const handleDownloadAllPDF = () => {
    if (reports.length === 0) return;
    const doc = new jsPDF(); const pageWidth = doc.internal.pageSize.getWidth(); let y = 20; let first = true;
    reports.forEach((report) => {
      if (!first) { doc.addPage(); y = 20; } first = false;
      doc.setFontSize(18); doc.setTextColor(30,41,59); doc.text("Employee Performance Report", pageWidth/2, y, { align: "center" });
      y += 10; doc.setFontSize(12); doc.setTextColor(100,116,139); doc.text(`${report.employee.firstName} ${report.employee.lastName} - ${report.employee.role}`, pageWidth/2, y, { align: "center" });
      y += 7; doc.setFontSize(10); doc.text(`${new Date(report.period.startDate).toLocaleDateString("en-US",{month:"short",day:"numeric"})} - ${new Date(report.period.endDate).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}`, pageWidth/2, y, { align: "center" });
      y += 12; doc.setFontSize(11); doc.setTextColor(71,85,105); doc.text(`Total Tasks: ${report.summary.totalTasks}  |  Completed: ${report.summary.completedTasks}`, 14, y); y += 6;
      doc.text(`Total Issues: ${report.summary.totalIssues}  |  Resolved: ${report.summary.resolvedIssues}`, 14, y); y += 6;
      doc.text(`Total Tickets: ${report.summary.totalTickets}  |  Completed: ${report.summary.completedTickets}`, 14, y);
      if (report.tasks.length > 0) { y += 12; doc.setFontSize(13); doc.setTextColor(30,41,59); doc.text("Tasks", 14, y); y += 6;
        autoTable(doc, { startY: y, head: [["Title","Description","Result","How to Test","Status","Project"]], body: report.tasks.map((t:any) => [t.title,t.description,t.result,t.howToTest,t.status.replace(/_/g," "),t.project?.name||"N/A"]), styles: { fontSize:8, cellPadding:3 }, headStyles: { fillColor:[138,157,240], textColor:255 }, alternateRowStyles: { fillColor:[248,250,252] } });
        y = (doc as any).lastAutoTable.finalY + 8;
      }
      if (report.tickets.length > 0) { if (y>240) { doc.addPage(); y=20; } doc.setFontSize(13); doc.setTextColor(30,41,59); doc.text("Tickets", 14, y); y += 6;
        autoTable(doc, { startY: y, head: [["Title","Description","Status","Requester","Project"]], body: report.tickets.map((t:any) => [t.title,t.description,t.status.replace(/_/g," "),t.requester?`${t.requester.firstName} ${t.requester.lastName}`:"N/A",t.project?.name||"N/A"]), styles: { fontSize:8, cellPadding:3 }, headStyles: { fillColor:[167,139,250], textColor:255 }, alternateRowStyles: { fillColor:[248,250,252] } });
        y = (doc as any).lastAutoTable.finalY + 8;
      }
      if (report.issues.length > 0) { if (y>240) { doc.addPage(); y=20; } doc.setFontSize(13); doc.setTextColor(30,41,59); doc.text("Issues", 14, y); y += 6;
        autoTable(doc, { startY: y, head: [["Issue","Location","Impact","Solution","Status","Project"]], body: report.issues.map((i:any) => [i.issue,i.location,i.impact,i.solution,i.status,i.project?.name||"N/A"]), styles: { fontSize:8, cellPadding:3 }, headStyles: { fillColor:[249,149,225], textColor:255 }, alternateRowStyles: { fillColor:[248,250,252] } });
        y = (doc as any).lastAutoTable.finalY + 8;
      }
    });
    doc.save(reports.length === 1 ? `${reports[0].employee.firstName}_${reports[0].employee.lastName}_Report.pdf` : `Employee_Reports_${reports.length}_employees.pdf`);
  };

  if (!isOwner) {
    return (
      <div className="flex flex-col h-full w-full overflow-hidden">
        <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] w-full">
          <div className="w-full space-y-6 px-4 sm:px-6 lg:px-8 py-4">
            <div><h2 className="text-2xl font-bold text-slate-800">My Weekly Report</h2><p className="text-sm text-slate-400 mt-1">Submit your weekly tasks, tickets, and issues report to the owner.</p></div>
            <div className="bg-white/40 backdrop-blur-sm rounded-3xl p-6 sm:p-8 border border-white/60 w-full space-y-5 text-center">
              <div className="p-4 bg-gradient-to-br from-[#8a9df0]/10 to-[#F995E1]/10 rounded-2xl inline-block"><Send size={40} className="text-[#8a9df0]" /></div>
              <div><h3 className="text-lg font-bold text-slate-800">Submit This Week's Report</h3><p className="text-sm text-slate-500 mt-2 max-w-md mx-auto">Click the button below to automatically compile all your tasks, tickets, and issues from this week and send them to the owner for review.</p></div>
              <Button onClick={handleSubmitMyReport} disabled={submittingOwn} className="bg-gradient-to-r from-[#8a9df0] via-[#a78bfa] to-[#F995E1] text-white rounded-xl h-12 text-sm gap-2 shadow-md hover:shadow-lg hover:opacity-95 transition-all px-8">
                {submittingOwn ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />} Submit My Weekly Report
              </Button>
            </div>
            {reports.length > 0 && (
              <div className="space-y-6">
                <div className="flex items-center justify-between"><p className="text-sm text-slate-500">Report submitted successfully</p><Button variant="outline" size="sm" onClick={handleDownloadAllPDF} className="rounded-xl border-[#8a9df0]/40 text-[#8a9df0] hover:bg-[#8a9df0]/10 h-9 text-xs gap-1.5"><Download size={14} />Download PDF</Button></div>
                {reports.map((report) => <ReportView key={report.employee.id} report={report} />)}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] w-full">
        <div className="w-full space-y-6 px-4 sm:px-6 lg:px-8 py-4">
          <div><h2 className="text-2xl font-bold text-slate-800">Employee Reports</h2><p className="text-sm text-slate-400 mt-1">Generate weekly or monthly performance reports for employees.</p></div>
          <div className="flex items-center gap-3 mb-4">
            <Badge onClick={() => setActiveTab("generate")} className={`cursor-pointer border text-sm py-2 px-4 transition-all ${activeTab === "generate" ? "bg-gradient-to-r from-[#8a9df0] to-[#F995E1] text-white border-transparent shadow-md" : "bg-white/50 border-slate-200 text-slate-500 hover:bg-white/80"}`}>Generate Report</Badge>
            <Badge onClick={() => setActiveTab("archived")} className={`cursor-pointer border text-sm py-2 px-4 transition-all ${activeTab === "archived" ? "bg-gradient-to-r from-[#8a9df0] to-[#F995E1] text-white border-transparent shadow-md" : "bg-white/50 border-slate-200 text-slate-500 hover:bg-white/80"}`}>Archived Reports</Badge>
          </div>
          {activeTab === "generate" && (
            <>
              <div className="bg-white/40 backdrop-blur-sm rounded-3xl p-4 sm:p-6 border border-white/60 w-full space-y-5">
                <div className="space-y-1.5 w-full" ref={presetRef}>
                  <label className="text-xs font-medium text-slate-500 flex items-center gap-1.5"><Calendar size={12} className="text-[#F995E1]" />Period</label>
                  <div className="relative w-full"><button type="button" onClick={() => setShowPresetDropdown(!showPresetDropdown)} className="w-full h-11 bg-white/60 border border-white/70 rounded-xl px-4 flex items-center justify-between text-sm text-slate-700 hover:border-[#8a9df0]/30 transition-all shadow-sm"><span>{activePreset}</span><ChevronDown size={14} className={`text-slate-400 transition-transform ${showPresetDropdown ? "rotate-180" : ""}`} /></button>
                    {showPresetDropdown && (<div className="absolute z-20 mt-1 w-full bg-white/95 backdrop-blur-xl rounded-2xl border border-white/70 shadow-xl">{PRESET_PERIODS.map((preset) => (<button key={preset.label} type="button" onClick={() => handlePreset(preset)} className={`w-full text-left px-4 py-2.5 text-sm hover:bg-[#E3D7FF]/30 border-b border-slate-100 last:border-0 transition-colors ${activePreset === preset.label ? "bg-[#8a9df0]/10 text-[#8a9df0] font-medium" : ""}`}>{preset.label}</button>))}</div>)}
                  </div>
                  <div className="flex items-center gap-2 mt-2"><div className="flex-1"><CustomCalendar value={startDate} onChange={(val) => { setStartDate(val); if (val) setActivePreset("Custom"); }} /></div><span className="text-slate-300 text-sm shrink-0">to</span><div className="flex-1"><CustomCalendar value={endDate} onChange={(val) => { setEndDate(val); if (val) setActivePreset("Custom"); }} /></div></div>
                </div>
                <div className="space-y-1.5 w-full" ref={dropdownRef}>
                  <label className="text-xs font-medium text-slate-500 flex items-center gap-1.5"><Users size={12} className="text-[#8a9df0]" />Employees</label>
                  <div className="relative w-full"><Input value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setShowDropdown(true); }} onFocus={() => setShowDropdown(true)} placeholder="Search employees..." className={`${inputCls} focus:border-[#8a9df0]/50`} />
                    {showDropdown && (<div className="absolute z-20 mt-1 w-full bg-white/95 backdrop-blur-xl rounded-2xl border border-white/70 shadow-xl max-h-48 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">{filteredEmployees.length === 0 ? <p className="text-center text-sm text-slate-400 py-4">No employees found</p> : filteredEmployees.map((e: any) => (<button key={e.id} type="button" onClick={() => handleSelectEmployee(e)} className="w-full text-left px-3 py-2.5 text-sm hover:bg-[#E3D7FF]/30 border-b border-slate-100 last:border-0 transition-colors"><div className="flex items-center gap-3">{e.profileImage ? <img src={getImageUrl(e.profileImage)} alt="" className="w-8 h-8 rounded-lg object-cover" /> : <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#8a9df0]/20 to-[#F995E1]/20 flex items-center justify-center"><User size={14} className="text-[#8a9df0]" /></div>}<div className="flex-1 min-w-0"><p className="font-medium truncate">{e.firstName} {e.lastName}</p><p className="text-xs text-slate-400 truncate">{e.email}</p></div><Badge className="bg-[#8a9df0]/10 text-[#8a9df0] border-0 text-[10px]">{e.role}</Badge></div></button>))}</div>)}
                  </div>
                  {selectedEmployees.length > 0 && (<div className="flex flex-wrap gap-1.5 mt-2">{selectedEmployees.map((emp) => (<div key={emp.id} className="flex items-center gap-1 bg-[#8a9df0]/15 text-[#8a9df0] border border-[#8a9df0]/20 rounded-full text-xs py-0.5 pl-2.5 pr-1"><span>{emp.firstName} {emp.lastName}</span><button type="button" onClick={() => handleRemoveEmployee(emp)} className="p-0.5 rounded-full hover:bg-red-100 hover:text-red-500 transition-colors"><X size={12} /></button></div>))}</div>)}
                </div>
                <div className="flex justify-end pt-2"><Button onClick={handleGenerate} disabled={generating || selectedEmployees.length === 0} className="bg-gradient-to-r from-[#8a9df0] via-[#a78bfa] to-[#F995E1] text-white rounded-xl h-10 text-sm gap-2 shadow-md hover:shadow-lg hover:opacity-95 transition-all">{generating ? <Loader2 size={14} className="animate-spin" /> : <FileText size={14} />}Generate Report{selectedEmployees.length > 1 ? ` (${selectedEmployees.length})` : ""}</Button></div>
              </div>
              {reports.length > 0 && (<div className="space-y-6"><div className="flex items-center justify-between"><p className="text-sm text-slate-500">{reports.length} report(s) generated</p><Button variant="outline" size="sm" onClick={handleDownloadAllPDF} className="rounded-xl border-[#8a9df0]/40 text-[#8a9df0] hover:bg-[#8a9df0]/10 h-9 text-xs gap-1.5"><Download size={14} />Download All PDF</Button></div>{reports.map((report) => <ReportView key={report.employee.id} report={report} />)}</div>)}
            </>
          )}
          {activeTab === "archived" && (
            <div className="bg-white/50 backdrop-blur-xl border border-white/60 rounded-3xl p-6 sm:p-8 shadow-xl w-full">
              <h3 className="text-lg font-bold text-slate-800 mb-4">Archived Weekly Reports</h3>
              {loadingArchived ? <div className="flex justify-center py-8"><Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" /></div> : archivedReports.length === 0 ? <p className="text-sm text-slate-400 text-center py-8">No archived reports found</p> : (
                <div className="space-y-3">{archivedReports.map((r: any) => (<div key={r.id} className="bg-white/40 rounded-2xl p-4 border border-white/60 flex items-center justify-between gap-4 flex-wrap"><div className="flex items-center gap-3"><FileText size={20} className="text-[#8a9df0]" /><div><p className="font-medium text-sm text-slate-700">{r.title}</p><p className="text-xs text-slate-400">{new Date(r.period.startDate).toLocaleDateString("en-US",{month:"short",day:"numeric"})} - {new Date(r.period.endDate).toLocaleDateString("en-US",{month:"short",day:"numeric"})} | {r.employee?.firstName} {r.employee?.lastName}</p></div></div><Button variant="outline" size="sm" onClick={() => { if (r.data) { setReports([r.data]); setActiveTab("generate"); } }} className="rounded-xl border-[#8a9df0]/40 text-[#8a9df0] hover:bg-[#8a9df0]/10 h-8 text-xs">View Report</Button></div>))}</div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ReportsPage;
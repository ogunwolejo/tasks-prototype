"use client";

import { useEffect, useState, useRef } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { authApi } from "@/services/auth.service";
import { weeklyReportApi, WeeklyReportData } from "@/services/weekly-report.service";
import { useUserStore } from "@/stores/useUserStore";
import { getImageUrl } from "@/lib/helpers";
import { toast } from "sonner";
import { withRoleGuard } from "@/components/auth/withRoleGuard";
import {
  Loader2, Search, X, User, FileText, Download, Calendar,
  CheckCircle2, Clock, AlertCircle, Ticket, PlayCircle,
  ChevronDown, Target, FolderKanban, TrendingUp,
} from "lucide-react";

const inputCls = "bg-white/60 border border-white/70 rounded-xl h-11 text-sm shadow-sm hover:border-[#8a9df0]/30 focus-visible:ring-[#8a9df0]/30 focus-visible:border-[#8a9df0]/50 transition-all placeholder:text-slate-300 w-full";

const taskStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    TODO: "bg-slate-100 text-slate-700",
    IN_PROGRESS: "bg-blue-100 text-blue-700",
    DONE: "bg-green-100 text-green-700",
    SUSPENDED: "bg-yellow-100 text-yellow-700",
    STOPPED: "bg-red-100 text-red-700",
  };
  return colors[status] || "bg-slate-100 text-slate-700";
};

const ticketStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    PENDING: "bg-amber-100 text-amber-700",
    ASSIGNED: "bg-blue-100 text-blue-700",
    ACCEPTED: "bg-purple-100 text-purple-700",
    IN_PROGRESS: "bg-orange-100 text-orange-700",
    DONE: "bg-green-100 text-green-700",
    REJECTED: "bg-red-100 text-red-700",
    CANCELLED: "bg-slate-100 text-slate-600",
  };
  return colors[status] || "bg-slate-100 text-slate-700";
};

const issueStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    OPEN: "bg-red-100 text-red-700",
    RESOLVED: "bg-green-100 text-green-700",
    BLOCKED: "bg-yellow-100 text-yellow-700",
  };
  return colors[status] || "bg-slate-100 text-slate-700";
};

const getPerformanceBadge = (score: string) => {
  const config: Record<string, string> = {
    "Excellent": "bg-gradient-to-r from-emerald-400 to-green-500 text-white",
    "Good": "bg-gradient-to-r from-blue-400 to-sky-500 text-white",
    "Fair": "bg-gradient-to-r from-yellow-400 to-amber-500 text-white",
    "Needs Improvement": "bg-gradient-to-r from-red-400 to-rose-500 text-white",
    "N/A": "bg-slate-100 text-slate-600",
  };
  return config[score] || "bg-slate-100 text-slate-600";
};

const PRESET_PERIODS = [
  { label: "This Week", getValue: () => {
    const now = new Date();
    const day = now.getDay();
    const start = new Date(now);
    start.setDate(now.getDate() - day + (day === 0 ? -6 : 1));
    const end = new Date(now);
    end.setDate(start.getDate() + 6);
    return { start: formatDate(start), end: formatDate(end) };
  }},
  { label: "Last Week", getValue: () => {
    const now = new Date();
    const day = now.getDay();
    const lastMonday = new Date(now);
    lastMonday.setDate(now.getDate() - day - 6);
    const lastSunday = new Date(lastMonday);
    lastSunday.setDate(lastMonday.getDate() + 6);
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

function formatDate(date: Date): string {
  return date.toISOString().split("T")[0];
}

function ReportsPage() {
  const { user } = useUserStore();
  const [employees, setEmployees] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [startDate, setStartDate] = useState(PRESET_PERIODS[0].getValue().start);
  const [endDate, setEndDate] = useState(PRESET_PERIODS[0].getValue().end);
  const [report, setReport] = useState<WeeklyReportData | null>(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [activePreset, setActivePreset] = useState("This Week");
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => { fetchEmployees(); }, []);
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const fetchEmployees = async () => {
    try { setLoading(true); const emps = await authApi.getAllUsers(); setEmployees(emps.filter((e: any) => e.role !== "OWNER")); }
    catch { toast.error("Failed to load employees"); }
    finally { setLoading(false); }
  };

  const filteredEmployees = searchQuery.trim()
    ? employees.filter((e: any) => `${e.firstName} ${e.lastName} ${e.email}`.toLowerCase().includes(searchQuery.toLowerCase()))
    : employees;

  const handleSelectEmployee = (emp: any) => {
    setSelectedEmployee(emp);
    setSearchQuery(`${emp.firstName} ${emp.lastName}`);
    setShowDropdown(false);
  };

  const handlePreset = (preset: typeof PRESET_PERIODS[0]) => {
    const { start, end } = preset.getValue();
    setStartDate(start);
    setEndDate(end);
    setActivePreset(preset.label);
  };

  const handleGenerate = async () => {
    if (!selectedEmployee) return toast.error("Please select an employee");
    if (!startDate || !endDate) return toast.error("Please select date range");
    try {
      setGenerating(true);
      const data = await weeklyReportApi.generate(selectedEmployee.id, startDate, endDate);
      setReport(data);
      toast.success("Report generated successfully");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to generate report");
    } finally { setGenerating(false); }
  };

  const handleDownloadPDF = () => {
    if (!report) return;
    
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    let y = 20;

    doc.setFontSize(18);
    doc.setTextColor(30, 41, 59);
    doc.text("Employee Performance Report", pageWidth / 2, y, { align: "center" });
    
    y += 10;
    doc.setFontSize(12);
    doc.setTextColor(100, 116, 139);
    doc.text(`${report.employee.firstName} ${report.employee.lastName} - ${report.employee.role}`, pageWidth / 2, y, { align: "center" });
    
    y += 7;
    doc.setFontSize(10);
    doc.text(`${new Date(report.period.startDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })} - ${new Date(report.period.endDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`, pageWidth / 2, y, { align: "center" });
    
    y += 8;
    doc.setFontSize(14);
    doc.setTextColor(30, 41, 59);
    doc.text(`Performance: ${report.summary.performanceScore}`, pageWidth / 2, y, { align: "center" });

    y += 12;
    doc.setFontSize(11);
    doc.setTextColor(71, 85, 105);
    doc.text(`Total Tasks: ${report.summary.totalTasks}  |  Completed: ${report.summary.completedTasks}`, 14, y);
    y += 6;
    doc.text(`Total Issues: ${report.summary.totalIssues}  |  Resolved: ${report.summary.resolvedIssues}`, 14, y);
    y += 6;
    doc.text(`Total Tickets: ${report.summary.totalTickets}  |  Completed: ${report.summary.completedTickets}`, 14, y);

    if (report.tasks.length > 0) {
      y += 12;
      doc.setFontSize(13);
      doc.setTextColor(30, 41, 59);
      doc.text("Tasks", 14, y);
      y += 6;
      
      const taskRows = report.tasks.map((t: any) => [
        t.title,
        t.description,
        t.result,
        t.howToTest,
        t.status.replace(/_/g, " "),
        t.project?.name || "N/A",
      ]);
      
      autoTable(doc, {
        startY: y,
        head: [["Title", "Description", "Result", "How to Test", "Status", "Project"]],
        body: taskRows,
        styles: { fontSize: 8, cellPadding: 3 },
        headStyles: { fillColor: [138, 157, 240], textColor: 255 },
        alternateRowStyles: { fillColor: [248, 250, 252] },
      });
      y = (doc as any).lastAutoTable.finalY + 8;
    }

    if (report.tickets.length > 0) {
      if (y > 240) { doc.addPage(); y = 20; }
      doc.setFontSize(13);
      doc.setTextColor(30, 41, 59);
      doc.text("Tickets", 14, y);
      y += 6;
      
      const ticketRows = report.tickets.map((t: any) => [
        t.title,
        t.description,
        t.status.replace(/_/g, " "),
        t.requester ? `${t.requester.firstName} ${t.requester.lastName}` : "N/A",
        t.project?.name || "N/A",
      ]);
      
      autoTable(doc, {
        startY: y,
        head: [["Title", "Description", "Status", "Requester", "Project"]],
        body: ticketRows,
        styles: { fontSize: 8, cellPadding: 3 },
        headStyles: { fillColor: [167, 139, 250], textColor: 255 },
        alternateRowStyles: { fillColor: [248, 250, 252] },
      });
      y = (doc as any).lastAutoTable.finalY + 8;
    }

    if (report.issues.length > 0) {
      if (y > 240) { doc.addPage(); y = 20; }
      doc.setFontSize(13);
      doc.setTextColor(30, 41, 59);
      doc.text("Issues", 14, y);
      y += 6;
      
      const issueRows = report.issues.map((i: any) => [
        i.issue,
        i.location,
        i.impact,
        i.solution,
        i.status,
        i.project?.name || "N/A",
      ]);
      
      autoTable(doc, {
        startY: y,
        head: [["Issue", "Location", "Impact", "Solution", "Status", "Project"]],
        body: issueRows,
        styles: { fontSize: 8, cellPadding: 3 },
        headStyles: { fillColor: [249, 149, 225], textColor: 255 },
        alternateRowStyles: { fillColor: [248, 250, 252] },
      });
      y = (doc as any).lastAutoTable.finalY + 8;
    }

    if (y > 260) { doc.addPage(); y = 20; }
    y += 10;
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(`Generated on ${new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })} at ${new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}`, pageWidth / 2, y, { align: "center" });

    doc.save(`${report.employee.firstName}_${report.employee.lastName}_Report.pdf`);
  };

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] w-full">
        <div className="w-full space-y-6 px-4 sm:px-6 lg:px-8 py-4">

          <div>
            <h2 className="text-2xl font-bold text-slate-800">Employee Reports</h2>
            <p className="text-sm text-slate-400 mt-1">Generate weekly or monthly performance reports for employees.</p>
          </div>

          <div className="bg-white/40 backdrop-blur-sm rounded-3xl p-4 sm:p-6 border border-white/60 w-full space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5 w-full" ref={dropdownRef}>
                <label className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                  <User size={12} className="text-[#8a9df0]" />Employee
                </label>
                <div className="relative w-full">
                  <Input
                    value={searchQuery}
                    onChange={(e) => { setSearchQuery(e.target.value); setShowDropdown(true); }}
                    onFocus={() => setShowDropdown(true)}
                    placeholder="Search employees..."
                    className={`${inputCls} focus:border-[#8a9df0]/50`}
                  />
                  {showDropdown && (
                    <div className="absolute z-20 mt-1 w-full bg-white/95 backdrop-blur-xl rounded-2xl border border-white/70 shadow-xl max-h-48 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                      {filteredEmployees.map((e: any) => (
                        <button
                          key={e.id}
                          type="button"
                          onClick={() => handleSelectEmployee(e)}
                          className={`w-full text-left px-3 py-2.5 text-sm hover:bg-[#E3D7FF]/30 border-b border-slate-100 last:border-0 transition-colors ${selectedEmployee?.id === e.id ? "bg-[#8a9df0]/10 text-[#8a9df0] font-medium" : ""}`}
                        >
                          <div className="flex items-center gap-3">
                            {e.profileImage ? (
                              <img src={getImageUrl(e.profileImage)} alt="" className="w-8 h-8 rounded-lg object-cover" />
                            ) : (
                              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#8a9df0]/20 to-[#F995E1]/20 flex items-center justify-center">
                                <User size={14} className="text-[#8a9df0]" />
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="font-medium truncate">{e.firstName} {e.lastName}</p>
                              <p className="text-xs text-slate-400 truncate">{e.email}</p>
                            </div>
                            <Badge className="bg-[#8a9df0]/10 text-[#8a9df0] border-0 text-[10px]">{e.role}</Badge>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {selectedEmployee && (
                  <div className="flex items-center gap-2 mt-2">
                    <Badge className="bg-[#8a9df0]/15 text-[#8a9df0] border border-[#8a9df0]/20 gap-1.5 text-xs py-1 px-2.5">
                      {selectedEmployee.firstName} {selectedEmployee.lastName}
                      <X size={10} className="cursor-pointer hover:text-red-500 transition-colors" onClick={() => { setSelectedEmployee(null); setSearchQuery(""); }} />
                    </Badge>
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                  <Calendar size={12} className="text-[#F995E1]" />Period
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_PERIODS.map((preset) => (
                    <Badge
                      key={preset.label}
                      onClick={() => handlePreset(preset)}
                      className={`cursor-pointer border text-xs py-1.5 px-3 transition-all ${
                        activePreset === preset.label
                          ? "bg-gradient-to-r from-[#8a9df0] to-[#F995E1] text-white border-transparent shadow-md"
                          : "bg-white/50 border-slate-200 text-slate-500 hover:bg-white/80"
                      }`}
                    >
                      {preset.label}
                    </Badge>
                  ))}
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <Input type="date" value={startDate} onChange={(e) => { setStartDate(e.target.value); setActivePreset(""); }} className={`${inputCls} text-xs`} />
                  <span className="text-slate-300 text-sm">to</span>
                  <Input type="date" value={endDate} onChange={(e) => { setEndDate(e.target.value); setActivePreset(""); }} className={`${inputCls} text-xs`} />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button
                onClick={handleGenerate}
                disabled={generating || !selectedEmployee}
                className="bg-gradient-to-r from-[#8a9df0] via-[#a78bfa] to-[#F995E1] text-white rounded-xl h-10 text-sm gap-2 shadow-md hover:shadow-lg hover:opacity-95 transition-all"
              >
                {generating ? <Loader2 size={14} className="animate-spin" /> : <FileText size={14} />}
                Generate Report
              </Button>
            </div>
          </div>

          {report && (
            <div className="bg-white/50 backdrop-blur-xl border border-white/60 rounded-3xl p-6 sm:p-8 shadow-xl w-full" id="report-content">
              
              <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#8a9df0]/20 to-[#F995E1]/20 flex items-center justify-center ring-2 ring-white shadow-lg overflow-hidden">
                    {report.employee.profileImage ? (
                      <img src={getImageUrl(report.employee.profileImage)} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <User size={24} className="text-[#8a9df0]" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-800">{report.employee.firstName} {report.employee.lastName}</h3>
                    <p className="text-sm text-slate-400">{report.employee.email} • {report.employee.role}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {new Date(report.period.startDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })} - {new Date(report.period.endDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge className={`${getPerformanceBadge(report.summary.performanceScore)} px-3 py-1.5 text-sm font-semibold shadow-md`}>
                    <TrendingUp size={14} className="mr-1" />{report.summary.performanceScore}
                  </Badge>
                  <Button variant="outline" size="sm" onClick={handleDownloadPDF} className="rounded-xl border-[#8a9df0]/40 text-[#8a9df0] hover:bg-[#8a9df0]/10 h-9 text-xs gap-1.5">
                    <Download size={14} />Download
                  </Button>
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
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <div key={card.label} className={`bg-gradient-to-br ${card.bg} rounded-2xl p-4 border border-white/60 w-full`}>
                      <Icon size={20} className={`${card.color} mb-2`} />
                      <p className="text-xl font-bold text-slate-800">{card.value}</p>
                      <p className="text-[10px] text-slate-500">{card.label}</p>
                    </div>
                  );
                })}
              </div>

              {report.tasks.length > 0 && (
                <div className="mb-8">
                  <h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                    <Target size={14} className="text-[#8a9df0]" />Tasks ({report.tasks.length})
                  </h4>
                  <div className="space-y-2">
                    {report.tasks.map((task: any) => (
                      <div key={task.id} className="bg-white/40 rounded-2xl p-4 border border-white/60 w-full">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xs font-mono text-[#8a9df0] bg-[#8a9df0]/10 px-2 py-0.5 rounded">#{task.taskNumber}</span>
                              <span className="font-medium text-sm text-slate-800 truncate">{task.title}</span>
                            </div>
                            <p className="text-xs text-slate-500 line-clamp-2">{task.description}</p>
                            {task.project && (
                              <div className="flex items-center gap-1.5 mt-1.5">
                                <FolderKanban size={10} className="text-cyan-500" />
                                <span className="text-[10px] text-slate-400">{task.project.name}</span>
                              </div>
                            )}
                          </div>
                          <Badge className={`${taskStatusColor(task.status)} border-0 text-[10px] shrink-0`}>{task.status.replace(/_/g, " ")}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {report.tickets.length > 0 && (
                <div className="mb-8">
                  <h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                    <Ticket size={14} className="text-purple-500" />Tickets ({report.tickets.length})
                  </h4>
                  <div className="space-y-2">
                    {report.tickets.map((ticket: any) => (
                      <div key={ticket.id} className="bg-white/40 rounded-2xl p-4 border border-white/60 w-full">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xs font-mono text-purple-500 bg-purple-50 px-2 py-0.5 rounded">#{ticket.ticketNumber}</span>
                              <span className="font-medium text-sm text-slate-800 truncate">{ticket.title}</span>
                            </div>
                            <p className="text-xs text-slate-500 line-clamp-2">{ticket.description}</p>
                            <div className="flex items-center gap-2 mt-1.5">
                              {ticket.project && <span className="text-[10px] text-slate-400 flex items-center gap-1"><FolderKanban size={10} className="text-cyan-500" />{ticket.project.name}</span>}
                              {ticket.requester && <span className="text-[10px] text-slate-400">by {ticket.requester.firstName} {ticket.requester.lastName}</span>}
                            </div>
                          </div>
                          <Badge className={`${ticketStatusColor(ticket.status)} border-0 text-[10px] shrink-0`}>{ticket.status.replace(/_/g, " ")}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {report.issues.length > 0 && (
                <div className="mb-8">
                  <h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                    <AlertCircle size={14} className="text-red-500" />Issues ({report.issues.length})
                  </h4>
                  <div className="space-y-2">
                    {report.issues.map((issue: any) => (
                      <div key={issue.id} className="bg-white/40 rounded-2xl p-4 border border-white/60 w-full">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm text-slate-800 truncate">{issue.issue}</p>
                            <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{issue.impact}</p>
                            {issue.project && (
                              <div className="flex items-center gap-1.5 mt-1.5">
                                <FolderKanban size={10} className="text-cyan-500" />
                                <span className="text-[10px] text-slate-400">{issue.project.name}</span>
                              </div>
                            )}
                          </div>
                          <Badge className={`${issueStatusColor(issue.status)} border-0 text-[10px] shrink-0`}>{issue.status}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {report.tasks.length === 0 && report.tickets.length === 0 && report.issues.length === 0 && (
                <div className="text-center py-12 text-slate-400">
                  <FileText size={40} className="text-slate-300 mx-auto mb-3" />
                  <p className="text-sm">No data found for this period</p>
                </div>
              )}

              <div className="border-t border-slate-100 pt-6 mt-6 text-center">
                <p className="text-[10px] text-slate-400">
                  Generated on {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })} at {new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default withRoleGuard(ReportsPage, {
  allowedRoles: ["OWNER"],
});
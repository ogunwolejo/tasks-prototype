"use client";

import { useEffect, useState } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { dailyTaskApi } from "@/services/daily-task.service";
import { dailyIssueApi } from "@/services/daily-issue.service";
import { supportTicketApi } from "@/services/support-ticket.service";
import { weeklyReportApi, WeeklyReportData } from "@/services/weekly-report.service";
import { useUserStore } from "@/stores/useUserStore";
import { getImageUrl } from "@/lib/helpers";
import { toast } from "sonner";
import {
  Loader2, Download,
  CheckCircle2, AlertCircle, Ticket,
  Target, FolderKanban, User, Send,
} from "lucide-react";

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

function getThisWeek(): { start: Date; end: Date; startStr: string; endStr: string } {
  const now = new Date();
  const day = now.getDay();
  
  const start = new Date(now);
  start.setDate(now.getDate() - day); 
  start.setHours(0, 0, 0, 0);
  
  const end = new Date(start);
  end.setDate(start.getDate() + 6); 
  end.setHours(23, 59, 59, 999);
  
  return { start, end, startStr: start.toISOString().split("T")[0], endStr: end.toISOString().split("T")[0] };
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
      {report.tasks.length > 0 && (<div className="mb-8"><h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2"><Target size={14} className="text-[#8a9df0]" />Tasks ({report.tasks.length})</h4><div className="space-y-2">{report.tasks.slice(0, 5).map((task: any) => (<div key={task.id} className="bg-white/40 rounded-2xl p-4 border border-white/60 w-full"><div className="flex items-start justify-between gap-3"><div className="flex-1 min-w-0"><div className="flex items-center gap-2 mb-1"><span className="text-xs font-mono text-[#8a9df0] bg-[#8a9df0]/10 px-2 py-0.5 rounded">#{task.taskNumber}</span><span className="font-medium text-sm text-slate-800 truncate">{task.title}</span></div><p className="text-xs text-slate-500 line-clamp-2">{task.description}</p>{task.project && <div className="flex items-center gap-1.5 mt-1.5"><FolderKanban size={10} className="text-cyan-500" /><span className="text-[10px] text-slate-400">{task.project.name}</span></div>}</div><Badge className={`${taskStatusColor(task.status)} border-0 text-[10px] shrink-0`}>{task.status.replace(/_/g, " ")}</Badge></div></div>))}{report.tasks.length > 5 && <p className="text-[10px] text-slate-400 text-center">+{report.tasks.length - 5} more tasks</p>}</div></div>)}
      {report.tickets.length > 0 && (<div className="mb-8"><h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2"><Ticket size={14} className="text-purple-500" />Tickets ({report.tickets.length})</h4><div className="space-y-2">{report.tickets.slice(0, 5).map((ticket: any) => (<div key={ticket.id} className="bg-white/40 rounded-2xl p-4 border border-white/60 w-full"><div className="flex items-start justify-between gap-3"><div className="flex-1 min-w-0"><div className="flex items-center gap-2 mb-1"><span className="text-xs font-mono text-purple-500 bg-purple-50 px-2 py-0.5 rounded">#{ticket.ticketNumber}</span><span className="font-medium text-sm text-slate-800 truncate">{ticket.title}</span></div><p className="text-xs text-slate-500 line-clamp-2">{ticket.description}</p><div className="flex items-center gap-2 mt-1.5">{ticket.project && <span className="text-[10px] text-slate-400 flex items-center gap-1"><FolderKanban size={10} className="text-cyan-500" />{ticket.project.name}</span>}{ticket.requester && <span className="text-[10px] text-slate-400">by {ticket.requester.firstName} {ticket.requester.lastName}</span>}</div></div><Badge className={`${ticketStatusColor(ticket.status)} border-0 text-[10px] shrink-0`}>{ticket.status.replace(/_/g, " ")}</Badge></div></div>))}{report.tickets.length > 5 && <p className="text-[10px] text-slate-400 text-center">+{report.tickets.length - 5} more tickets</p>}</div></div>)}
      {report.issues.length > 0 && (<div className="mb-8"><h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2"><AlertCircle size={14} className="text-red-500" />Issues ({report.issues.length})</h4><div className="space-y-2">{report.issues.slice(0, 5).map((issue: any) => (<div key={issue.id} className="bg-white/40 rounded-2xl p-4 border border-white/60 w-full"><div className="flex items-start justify-between gap-3"><div className="flex-1 min-w-0"><p className="font-medium text-sm text-slate-800 truncate">{issue.issue}</p><p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{issue.impact}</p>{issue.project && <div className="flex items-center gap-1.5 mt-1.5"><FolderKanban size={10} className="text-cyan-500" /><span className="text-[10px] text-slate-400">{issue.project.name}</span></div>}</div><Badge className={`${issueStatusColor(issue.status)} border-0 text-[10px] shrink-0`}>{issue.status}</Badge></div></div>))}{report.issues.length > 5 && <p className="text-[10px] text-slate-400 text-center">+{report.issues.length - 5} more issues</p>}</div></div>)}
      {report.tasks.length === 0 && report.tickets.length === 0 && report.issues.length === 0 && <div className="text-center py-8 text-slate-400"><p className="text-sm">No data found for this period</p></div>}
    </div>
  );
}

export default function EmployeeReportPage() {
  const { user } = useUserStore();
  const { start, end, startStr, endStr } = getThisWeek();

  const [myTasks, setMyTasks] = useState<any[]>([]);
  const [myIssues, setMyIssues] = useState<any[]>([]);
  const [myTickets, setMyTickets] = useState<any[]>([]);
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([]);
  const [selectedIssueIds, setSelectedIssueIds] = useState<string[]>([]);
  const [selectedTicketIds, setSelectedTicketIds] = useState<string[]>([]);
  const [loadingMyData, setLoadingMyData] = useState(true);
  const [submittingOwn, setSubmittingOwn] = useState(false);
  const [reports, setReports] = useState<WeeklyReportData[]>([]);

  useEffect(() => { fetchMyWeeklyData(); }, []);

const fetchMyWeeklyData = async () => {
    try {
      setLoadingMyData(true);
      
      const [tasksRes, issuesRes, ticketsRes] = await Promise.all([
        dailyTaskApi.getAll({ limit: 100 }),
        dailyIssueApi.getAll({ limit: 100 }),
        supportTicketApi.getMy(),
      ]);
      
      const allTasks: any[] = (tasksRes as any)?.data || tasksRes || [];
      const allIssues: any[] = (issuesRes as any)?.data || issuesRes || [];
      const ticketList: any[] = Array.isArray(ticketsRes) ? ticketsRes : ((ticketsRes as any)?.data || []);
      
      // FIXED: Filter tasks by taskDates array
      const tasks = allTasks.filter((t: any) => {
        if (!t.taskDates || t.taskDates.length === 0) return false;
        return t.taskDates.some((d: string) => {
          const date = new Date(d);
          return date >= start && date <= end;
        });
      });
      
      // FIXED: Filter issues by issueDates array (was using i.issueDate which doesn't exist)
      const issues = allIssues.filter((i: any) => {
        if (!i.issueDates || i.issueDates.length === 0) return false;
        return i.issueDates.some((d: string) => {
          const date = new Date(d);
          return date >= start && date <= end;
        });
      });
      
      // FIXED: Filter tickets by createdAt (registration date) instead of updatedAt
      const thisWeekTickets = ticketList.filter((t: any) => {
        const ticketDate = new Date(t.createdAt);
        return ticketDate >= start && ticketDate <= end;
      });
      
      setMyTasks(tasks);
      setMyIssues(issues);
      setMyTickets(thisWeekTickets);
      setSelectedTaskIds(tasks.map((t: any) => t.id));
      setSelectedIssueIds(issues.map((i: any) => i.id));
      setSelectedTicketIds(thisWeekTickets.map((t: any) => t.id));
    } catch (err: any) {
      console.error("Fetch error:", err);
      toast.error("Failed to load your weekly data");
    } finally {
      setLoadingMyData(false);
    }
  };
  const toggleSelection = (id: string, type: 'task' | 'issue' | 'ticket') => {
    if (type === 'task') setSelectedTaskIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
    else if (type === 'issue') setSelectedIssueIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
    else setSelectedTicketIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const selectAll = (type: 'task' | 'issue' | 'ticket') => {
    if (type === 'task') setSelectedTaskIds(myTasks.map(t => t.id));
    else if (type === 'issue') setSelectedIssueIds(myIssues.map(i => i.id));
    else setSelectedTicketIds(myTickets.map(t => t.id));
  };

  const deselectAll = (type: 'task' | 'issue' | 'ticket') => {
    if (type === 'task') setSelectedTaskIds([]);
    else if (type === 'issue') setSelectedIssueIds([]);
    else setSelectedTicketIds([]);
  };

  const handleSubmitMyReport = async () => {
    try { 
      setSubmittingOwn(true); 
      const result = await weeklyReportApi.submitMyReport(startStr, endStr, selectedTaskIds, selectedIssueIds, selectedTicketIds); 
      setReports([result]); 
      toast.success("Report submitted and sent to owner!"); 
    }
    catch (error: any) { toast.error(error.response?.data?.message || "Failed to submit report"); }
    finally { setSubmittingOwn(false); }
  };

  const handleDownloadPDF = () => {
    if (reports.length === 0) return;
    const doc = new jsPDF(); const pageWidth = doc.internal.pageSize.getWidth(); let y = 20;
    const report = reports[0];
    doc.setFontSize(18); doc.setTextColor(30,41,59); doc.text("Employee Performance Report", pageWidth/2, y, { align: "center" });
    y += 10; doc.setFontSize(12); doc.setTextColor(100,116,139); doc.text(`${report.employee.firstName} ${report.employee.lastName} - ${report.employee.role}`, pageWidth/2, y, { align: "center" });
    y += 7; doc.setFontSize(10); doc.text(`${new Date(report.period.startDate).toLocaleDateString("en-US",{month:"short",day:"numeric"})} - ${new Date(report.period.endDate).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}`, pageWidth/2, y, { align: "center" });
    y += 12; doc.setFontSize(11); doc.setTextColor(71,85,105); doc.text(`Total Tasks: ${report.summary.totalTasks}  |  Completed: ${report.summary.completedTasks}`, 14, y); y += 6;
    doc.text(`Total Issues: ${report.summary.totalIssues}  |  Resolved: ${report.summary.resolvedIssues}`, 14, y); y += 6;
    doc.text(`Total Tickets: ${report.summary.totalTickets}  |  Completed: ${report.summary.completedTickets}`, 14, y);
    if (report.tasks.length > 0) { y += 12; doc.setFontSize(13); doc.text("Tasks", 14, y); y += 6;
      autoTable(doc, { startY: y, head: [["Title","Description","Result","How to Test","Status","Project"]], body: report.tasks.map((t:any) => [t.title,t.description,t.result,t.howToTest,t.status.replace(/_/g," "),t.project?.name||"N/A"]), styles: { fontSize:8, cellPadding:3 }, headStyles: { fillColor:[138,157,240], textColor:255 } }); y = (doc as any).lastAutoTable.finalY + 8; }
    if (report.tickets.length > 0) { if (y>240) { doc.addPage(); y=20; } doc.setFontSize(13); doc.text("Tickets", 14, y); y += 6;
      autoTable(doc, { startY: y, head: [["Title","Description","Status","Requester","Project"]], body: report.tickets.map((t:any) => [t.title,t.description,t.status.replace(/_/g," "),t.requester?`${t.requester.firstName} ${t.requester.lastName}`:"N/A",t.project?.name||"N/A"]), styles: { fontSize:8, cellPadding:3 }, headStyles: { fillColor:[167,139,250], textColor:255 } }); y = (doc as any).lastAutoTable.finalY + 8; }
    if (report.issues.length > 0) { if (y>240) { doc.addPage(); y=20; } doc.setFontSize(13); doc.text("Issues", 14, y); y += 6;
      autoTable(doc, { startY: y, head: [["Issue","Location","Impact","Solution","Status","Project"]], body: report.issues.map((i:any) => [i.issue,i.location,i.impact,i.solution,i.status,i.project?.name||"N/A"]), styles: { fontSize:8, cellPadding:3 }, headStyles: { fillColor:[249,149,225], textColor:255 } }); y = (doc as any).lastAutoTable.finalY + 8; }
    doc.save(`${report.employee.firstName}_${report.employee.lastName}_Report.pdf`);
  };

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] w-full">
        <div className="w-full space-y-6 px-4 sm:px-6 lg:px-8 py-4">
          <div><h2 className="text-2xl font-bold text-slate-800">My Weekly Report</h2><p className="text-sm text-slate-400 mt-1">Select items to include in your weekly report. Uncheck any items you don't want to submit.</p></div>

          {loadingMyData ? (
            <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" /></div>
          ) : (
            <>
              <div className="bg-white/40 backdrop-blur-sm rounded-3xl p-4 sm:p-6 border border-white/60 w-full">
                <div className="flex items-center justify-between mb-4"><h3 className="font-semibold text-slate-700 flex items-center gap-2"><Target size={16} className="text-[#8a9df0]" />Tasks ({myTasks.length})</h3><div className="flex gap-2"><Button variant="ghost" size="sm" onClick={() => selectAll('task')} className="text-xs text-[#8a9df0] h-7">Select All</Button><Button variant="ghost" size="sm" onClick={() => deselectAll('task')} className="text-xs text-slate-400 h-7">Deselect All</Button></div></div>
                {myTasks.length === 0 ? <p className="text-sm text-slate-400 py-4 text-center">No tasks this week</p> : (
                  <div className="space-y-2 max-h-64 overflow-y-auto [&::-webkit-scrollbar]:hidden">
                    {myTasks.map((task: any) => (<label key={task.id} className="flex items-start gap-3 bg-white/50 rounded-xl p-3 border border-white/60 cursor-pointer hover:bg-white/80 transition-colors"><input type="checkbox" checked={selectedTaskIds.includes(task.id)} onChange={() => toggleSelection(task.id, 'task')} className="mt-0.5 accent-[#8a9df0] w-4 h-4" /><div className="flex-1 min-w-0"><div className="flex items-center gap-2"><span className="text-xs font-mono text-[#8a9df0] bg-[#8a9df0]/10 px-1.5 py-0.5 rounded">#{task.taskNumber}</span><span className="text-sm font-medium truncate">{task.title}</span></div><div className="flex items-center gap-2 mt-1"><Badge className={`${taskStatusColor(task.status)} border-0 text-[10px]`}>{task.status.replace(/_/g, " ")}</Badge>{task.project && <span className="text-[10px] text-slate-400">{task.project.name}</span>}</div></div></label>))}
                  </div>
                )}
              </div>

              <div className="bg-white/40 backdrop-blur-sm rounded-3xl p-4 sm:p-6 border border-white/60 w-full">
                <div className="flex items-center justify-between mb-4"><h3 className="font-semibold text-slate-700 flex items-center gap-2"><AlertCircle size={16} className="text-red-500" />Issues ({myIssues.length})</h3><div className="flex gap-2"><Button variant="ghost" size="sm" onClick={() => selectAll('issue')} className="text-xs text-[#8a9df0] h-7">Select All</Button><Button variant="ghost" size="sm" onClick={() => deselectAll('issue')} className="text-xs text-slate-400 h-7">Deselect All</Button></div></div>
                {myIssues.length === 0 ? <p className="text-sm text-slate-400 py-4 text-center">No issues this week</p> : (
                  <div className="space-y-2 max-h-64 overflow-y-auto [&::-webkit-scrollbar]:hidden">
                    {myIssues.map((issue: any) => (<label key={issue.id} className="flex items-start gap-3 bg-white/50 rounded-xl p-3 border border-white/60 cursor-pointer hover:bg-white/80 transition-colors"><input type="checkbox" checked={selectedIssueIds.includes(issue.id)} onChange={() => toggleSelection(issue.id, 'issue')} className="mt-0.5 accent-[#8a9df0] w-4 h-4" /><div className="flex-1 min-w-0"><p className="text-sm font-medium truncate">{issue.issue}</p><div className="flex items-center gap-2 mt-1"><Badge className={`${issueStatusColor(issue.status)} border-0 text-[10px]`}>{issue.status}</Badge>{issue.project && <span className="text-[10px] text-slate-400">{issue.project.name}</span>}</div></div></label>))}
                  </div>
                )}
              </div>

              <div className="bg-white/40 backdrop-blur-sm rounded-3xl p-4 sm:p-6 border border-white/60 w-full">
                <div className="flex items-center justify-between mb-4"><h3 className="font-semibold text-slate-700 flex items-center gap-2"><Ticket size={16} className="text-purple-500" />Tickets ({myTickets.length})</h3><div className="flex gap-2"><Button variant="ghost" size="sm" onClick={() => selectAll('ticket')} className="text-xs text-[#8a9df0] h-7">Select All</Button><Button variant="ghost" size="sm" onClick={() => deselectAll('ticket')} className="text-xs text-slate-400 h-7">Deselect All</Button></div></div>
                {myTickets.length === 0 ? <p className="text-sm text-slate-400 py-4 text-center">No tickets this week</p> : (
                  <div className="space-y-2 max-h-64 overflow-y-auto [&::-webkit-scrollbar]:hidden">
                    {myTickets.map((ticket: any) => (<label key={ticket.id} className="flex items-start gap-3 bg-white/50 rounded-xl p-3 border border-white/60 cursor-pointer hover:bg-white/80 transition-colors"><input type="checkbox" checked={selectedTicketIds.includes(ticket.id)} onChange={() => toggleSelection(ticket.id, 'ticket')} className="mt-0.5 accent-[#8a9df0] w-4 h-4" /><div className="flex-1 min-w-0"><div className="flex items-center gap-2"><span className="text-xs font-mono text-purple-500 bg-purple-50 px-1.5 py-0.5 rounded">#{ticket.ticketNumber}</span><span className="text-sm font-medium truncate">{ticket.title}</span></div><div className="flex items-center gap-2 mt-1"><Badge className={`${ticketStatusColor(ticket.status)} border-0 text-[10px]`}>{ticket.status.replace(/_/g, " ")}</Badge>{ticket.project && <span className="text-[10px] text-slate-400">{ticket.project.name}</span>}</div></div></label>))}
                  </div>
                )}
              </div>

              <div className="flex justify-between items-center">
                <p className="text-xs text-slate-400">{selectedTaskIds.length + selectedIssueIds.length + selectedTicketIds.length} items selected</p>
                <Button onClick={handleSubmitMyReport} disabled={submittingOwn || (selectedTaskIds.length === 0 && selectedIssueIds.length === 0 && selectedTicketIds.length === 0)} className="bg-gradient-to-r from-[#8a9df0] via-[#a78bfa] to-[#F995E1] text-white rounded-xl h-12 text-sm gap-2 shadow-md hover:shadow-lg hover:opacity-95 transition-all px-8">
                  {submittingOwn ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />} Submit Report
                </Button>
              </div>

              {reports.length > 0 && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between"><p className="text-sm text-slate-500">Report submitted successfully</p><Button variant="outline" size="sm" onClick={handleDownloadPDF} className="rounded-xl border-[#8a9df0]/40 text-[#8a9df0] hover:bg-[#8a9df0]/10 h-9 text-xs gap-1.5"><Download size={14} />Download PDF</Button></div>
                  {reports.map((report) => <ReportView key={report.employee.id} report={report} />)}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
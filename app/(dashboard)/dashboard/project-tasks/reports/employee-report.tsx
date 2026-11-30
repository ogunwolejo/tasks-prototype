"use client";
import { LatestFullReport } from "@/components/reports/LatestFullReport";
import { ReportView } from "@/components/reports/ReportView";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { dailyTaskApi } from "@/services/daily-task.service";
import { dailyIssueApi } from "@/services/daily-issue.service";
import { supportTicketApi } from "@/services/support-ticket.service";
import { weeklyReportApi, WeeklyReportData } from "@/services/weekly-report.service";
import { useUserStore } from "@/stores/useUserStore";
import {taskStatusColor,ticketStatusColor,issueStatusColor} from "@/components/reports/report-status";
import { toast } from "sonner";
import {
  Loader2, Download,
  AlertCircle, Ticket,
  Target, Send,
} from "lucide-react";
import { generateDocx } from "@/lib/generate-docx";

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
      
      const tasks = allTasks.filter((t: any) => {
        if (!t.taskDates || t.taskDates.length === 0) return false;
        return t.taskDates.some((d: string) => {
          const date = new Date(d);
          return date >= start && date <= end;
        });
      });
      
      const issues = allIssues.filter((i: any) => {
        if (!i.issueDates || i.issueDates.length === 0) return false;
        return i.issueDates.some((d: string) => {
          const date = new Date(d);
          return date >= start && date <= end;
        });
      });
      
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

  const handleDownloadDocx = async () => {
    if (reports.length === 0) return;
    const report = reports[0];
    const filename = `${report.employee.firstName}_${report.employee.lastName}_Report.docx`;
    await generateDocx(report, filename, true);
  };

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] w-full">
        <div className="w-full space-y-6 px-4 sm:px-6 lg:px-8 py-4">
          <LatestFullReport/>
          <div><h2 className="text-2xl font-bold text-slate-800">My Weekly Report</h2><p className="text-sm text-slate-400 mt-1">Select daily records to narrow each category. An empty selection includes the whole category. Project task metrics cover the full period.</p></div>

          {loadingMyData ? (
            <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" /></div>
          ) : (
            <>
              <div className="bg-white/40 backdrop-blur-sm rounded-3xl p-4 sm:p-6 border border-white/60 w-full">
                <div className="flex items-center justify-between mb-4"><h3 className="font-semibold text-slate-700 flex items-center gap-2"><Target size={16} className="text-[#8a9df0]" />Daily work logs ({myTasks.length})</h3><div className="flex gap-2"><Button variant="ghost" size="sm" onClick={() => selectAll('task')} className="text-xs text-[#8a9df0] h-7">Select All</Button><Button variant="ghost" size="sm" onClick={() => deselectAll('task')} className="text-xs text-slate-400 h-7">Deselect All</Button></div></div>
                {myTasks.length === 0 ? <p className="text-sm text-slate-400 py-4 text-center">No daily work logs this week</p> : (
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
                <Button onClick={handleSubmitMyReport} disabled={submittingOwn} className="bg-gradient-to-r from-[#8a9df0] via-[#a78bfa] to-[#F995E1] text-white rounded-xl h-12 text-sm gap-2 shadow-md hover:shadow-lg hover:opacity-95 transition-all px-8">
                  {submittingOwn ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />} Submit Report
                </Button>
              </div>

              {reports.length > 0 && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between"><p className="text-sm text-slate-500">Report submitted successfully</p><Button variant="outline" size="sm" onClick={handleDownloadDocx} className="rounded-xl border-[#8a9df0]/40 text-[#8a9df0] hover:bg-[#8a9df0]/10 h-9 text-xs gap-1.5"><Download size={14} />Download DOCX</Button></div>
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
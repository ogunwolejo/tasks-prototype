"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/stores/useUserStore";
import { dashboardApi } from "@/services/dashboard.service";
import { dailyTaskApi } from "@/services/daily-task.service";
import { supportTicketApi } from "@/services/support-ticket.service";
import { dailyIssueApi } from "@/services/daily-issue.service";
import {
  OwnerDashboardStats,
  EmployeeDashboardStats,
  SupporterDashboardStats,
  WeeklyChartData,
  ProgressData,
  TicketStatusData,
} from "@/types/dashboard.types";
import { WeeklyChart } from "@/components/dashboard/WeeklyChart";
import { ProgressChart } from "@/components/dashboard/ProgressChart";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  FolderKanban,
  Ticket,
  Users,
  Target,
  Loader2,
  ArrowRight,
} from "lucide-react";

function OwnerDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<OwnerDashboardStats | null>(null);
  const [recentTickets, setRecentTickets] = useState<any[]>([]);
  const [unresolvedIssues, setUnresolvedIssues] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [s, ticketsRes, issuesRes] = await Promise.all([
        dashboardApi.getOwnerStats(),
        supportTicketApi.getAll({ limit: 5 }),
        dailyIssueApi.getAll({ status: "OPEN", limit: 5 }),
      ]);
      setStats(s);
      setRecentTickets(ticketsRes.data);
      setUnresolvedIssues(issuesRes.data);
    } catch (error) { console.error("Failed to fetch owner dashboard:", error); }
    finally { setLoading(false); }
  };

  const cards = [
    { label: "Total Tasks", value: stats?.totalTasks || 0, icon: Target, color: "text-[#8a9df0]", bg: "from-[#8a9df0]/10 to-[#E3D7FF]/10", link: "/dashboard/daily-tasks" },
    { label: "Completed Tasks", value: stats?.completedTasks || 0, icon: CheckCircle2, color: "text-green-500", bg: "from-green-100 to-emerald-50", link: "/dashboard/daily-tasks?status=DONE" },
    { label: "Open Issues", value: stats?.openIssues || 0, icon: AlertCircle, color: "text-red-500", bg: "from-red-100 to-orange-50", link: "/dashboard/issues" },
    { label: "Active Projects", value: stats?.activeProjects || 0, icon: FolderKanban, color: "text-[#8a9df0]", bg: "from-[#8a9df0]/10 to-[#E3D7FF]/10", link: "/dashboard/projects" },
    { label: "Pending Tickets", value: stats?.pendingTickets || 0, icon: Ticket, color: "text-purple-500", bg: "from-purple-100 to-violet-50", link: "/dashboard/tickets?status=PENDING" },
    { label: "Total Employees", value: stats?.totalEmployees || 0, icon: Users, color: "text-cyan-500", bg: "from-cyan-100 to-blue-50", link: "/dashboard/employees" },
  ];

  if (loading) return <LoadingCards count={6} />;

  return (
    <div className="space-y-6 w-full hide-scrollbar [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 w-full">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.label} href={card.link} className={`bg-gradient-to-br ${card.bg} rounded-2xl p-4 border border-white/60 hover:shadow-lg hover:scale-[1.03] transition-all duration-200 cursor-pointer group w-full`}>
              <div className="flex items-start justify-between w-full">
                <Icon size={22} className={`${card.color} mb-2`} />
                <ArrowRight size={14} className="text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <p className="text-2xl font-bold text-slate-800">{card.value}</p>
              <p className="text-xs text-slate-500">{card.label}</p>
            </Link>
          );
        })}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full">
        <div className="lg:col-span-2 w-full"><WeeklyChart /></div>
        <div className="w-full"><ProgressChart /></div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
        <ListCard title="Recent Tickets" link="/dashboard/tickets" items={recentTickets} renderItem={(t: any) => (
          <Link key={t.id} href={`/dashboard/tickets/${t.id}`} className="flex items-center justify-between bg-white/30 rounded-xl p-3 hover:bg-white/50 transition-colors w-full">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <span className="text-xs font-mono text-[#8a9df0] bg-[#8a9df0]/10 px-2 py-1 rounded-lg shrink-0">#{t.ticketNumber}</span>
              <span className="text-sm text-slate-700 truncate">{t.title}</span>
            </div>
            <Badge className={`shrink-0 ml-2 ${t.status === "PENDING" ? "bg-yellow-100 text-yellow-700" : t.status === "DONE" ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"} border-0 text-xs`}>{t.status}</Badge>
          </Link>
        )} />
        <ListCard title="Unresolved Issues" link="/dashboard/issues" items={unresolvedIssues} renderItem={(i: any) => (
          <Link key={i.id} href={`/dashboard/issues/${i.id}`} className="flex items-center justify-between bg-white/30 rounded-xl p-3 hover:bg-white/50 transition-colors w-full">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <AlertCircle size={14} className="text-red-500 shrink-0" />
              <span className="text-sm text-slate-700 truncate">{i.issue}</span>
            </div>
            <Badge className="bg-red-100 text-red-700 border-0 text-xs shrink-0 ml-2">{i.status}</Badge>
          </Link>
        )} />
      </div>
    </div>
  );
}

function EmployeeDashboard() {
  const [stats, setStats] = useState<EmployeeDashboardStats | null>(null);
  const [recentTasks, setRecentTasks] = useState<any[]>([]);
  const [recentTickets, setRecentTickets] = useState<any[]>([]);
  const [openIssues, setOpenIssues] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [s, tasksRes, ticketsRes, issuesRes] = await Promise.all([
        dashboardApi.getEmployeeStats(),
        dailyTaskApi.getAll({ limit: 5 }),
        supportTicketApi.getMy(),
        dailyIssueApi.getAll({ status: "OPEN", limit: 5 }),
      ]);
      setStats(s);
      setRecentTasks(tasksRes.data);
      setRecentTickets(Array.isArray(ticketsRes) ? ticketsRes.slice(0, 5) : []);
      setOpenIssues(issuesRes.data);
    } catch (error) { console.error("Failed to fetch employee dashboard:", error); }
    finally { setLoading(false); }
  };

  const cards = [
    { label: "My Tasks", value: stats?.myTasks || 0, icon: Target, color: "text-[#8a9df0]", bg: "from-[#8a9df0]/10 to-[#E3D7FF]/10", link: "/dashboard/daily-tasks" },
    { label: "Tasks In Progress", value: stats?.inProgress || 0, icon: Clock, color: "text-[#F995E1]", bg: "from-[#F995E1]/10 to-[#E3D7FF]/10", link: "/dashboard/daily-tasks?status=IN_PROGRESS" },
    { label: "Completed Tasks", value: stats?.completed || 0, icon: CheckCircle2, color: "text-green-500", bg: "from-green-100 to-emerald-50", link: "/dashboard/daily-tasks?status=DONE" },
    { label: "My Tickets", value: stats?.assignedTickets || 0, icon: Ticket, color: "text-purple-500", bg: "from-purple-100 to-violet-50", link: "/dashboard/tickets" },
    { label: "My Projects", value: stats?.activeProjects || 0, icon: FolderKanban, color: "text-cyan-500", bg: "from-cyan-100 to-blue-50", link: "/dashboard/projects" },
    { label: "Open Issues", value: stats?.openIssues || 0, icon: AlertCircle, color: "text-red-500", bg: "from-red-100 to-orange-50", link: "/dashboard/issues" },
  ];

  if (loading) return <LoadingCards count={6} />;

  return (
    <div className="space-y-6 w-full hide-scrollbar [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 w-full">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.label} href={card.link} className={`bg-gradient-to-br ${card.bg} rounded-2xl p-4 border border-white/60 hover:shadow-lg hover:scale-[1.03] transition-all duration-200 cursor-pointer group w-full`}>
              <div className="flex items-start justify-between w-full">
                <Icon size={22} className={`${card.color} mb-2`} />
                <ArrowRight size={14} className="text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <p className="text-2xl font-bold text-slate-800">{card.value}</p>
              <p className="text-xs text-slate-500">{card.label}</p>
            </Link>
          );
        })}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full">
        <div className="lg:col-span-2 w-full"><WeeklyChart /></div>
        <div className="w-full"><ProgressChart /></div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
        <ListCard title="My Recent Tasks" link="/dashboard/daily-tasks" items={recentTasks} renderItem={(t: any) => (
          <Link key={t.id} href={`/dashboard/daily-tasks/${t.id}`} className="flex items-center justify-between bg-white/30 rounded-xl p-3 hover:bg-white/50 transition-colors w-full">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <span className="text-xs font-mono text-[#8a9df0] bg-[#8a9df0]/10 px-2 py-1 rounded-lg shrink-0">#{t.taskNumber}</span>
              <span className="text-sm text-slate-700 truncate">{t.title}</span>
            </div>
            <Badge className={`shrink-0 ml-2 ${t.status === "DONE" ? "bg-green-100 text-green-700" : t.status === "IN_PROGRESS" ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-700"} border-0 text-xs`}>{t.status}</Badge>
          </Link>
        )} />
        <ListCard title="My Recent Tickets" link="/dashboard/tickets" items={recentTickets} renderItem={(t: any) => (
          <Link key={t.id} href={`/dashboard/tickets/${t.id}`} className="flex items-center justify-between bg-white/30 rounded-xl p-3 hover:bg-white/50 transition-colors w-full">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <span className="text-xs font-mono text-[#8a9df0] bg-[#8a9df0]/10 px-2 py-1 rounded-lg shrink-0">#{t.ticketNumber}</span>
              <span className="text-sm text-slate-700 truncate">{t.title}</span>
            </div>
            <Badge className={`shrink-0 ml-2 ${t.status === "PENDING" ? "bg-yellow-100 text-yellow-700" : t.status === "DONE" ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"} border-0 text-xs`}>{t.status}</Badge>
          </Link>
        )} />
      </div>
      <ListCard title="Open Issues" link="/dashboard/issues" items={openIssues} renderItem={(i: any) => (
        <Link key={i.id} href={`/dashboard/issues/${i.id}`} className="flex items-center justify-between bg-white/30 rounded-xl p-3 hover:bg-white/50 transition-colors w-full">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <AlertCircle size={14} className="text-red-500 shrink-0" />
            <span className="text-sm text-slate-700 truncate">{i.issue}</span>
          </div>
          <Badge className="bg-red-100 text-red-700 border-0 text-xs shrink-0 ml-2">{i.status}</Badge>
        </Link>
      )} />
    </div>
  );
}

function SupporterDashboard() {
  const [stats, setStats] = useState<SupporterDashboardStats | null>(null);
  const [recentTickets, setRecentTickets] = useState<any[]>([]);
  const [openIssues, setOpenIssues] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [s, ticketsRes, issuesRes] = await Promise.all([dashboardApi.getSupporterStats(), supportTicketApi.getMy(), dailyIssueApi.getAll({ status: "OPEN", limit: 5 })]);
      setStats(s); setRecentTickets(Array.isArray(ticketsRes) ? ticketsRes.slice(0, 5) : []); setOpenIssues(issuesRes.data);
    } catch (error) { console.error("Failed to fetch supporter dashboard:", error); }
    finally { setLoading(false); }
  };

  const cards = [
    { label: "My Tickets", value: stats?.myTickets || 0, icon: Ticket, color: "text-purple-500", bg: "from-purple-100 to-violet-50", link: "/dashboard/tickets" },
    { label: "Pending Tickets", value: stats?.pendingTickets || 0, icon: Clock, color: "text-[#F995E1]", bg: "from-[#F995E1]/10 to-[#E3D7FF]/10", link: "/dashboard/tickets" },
    { label: "Resolved Tickets", value: stats?.resolvedTickets || 0, icon: CheckCircle2, color: "text-green-500", bg: "from-green-100 to-emerald-50", link: "/dashboard/tickets" },
    { label: "Open Issues", value: stats?.openIssues || 0, icon: AlertCircle, color: "text-red-500", bg: "from-red-100 to-orange-50", link: "/dashboard/issues" },
    { label: "Active Projects", value: stats?.activeProjects || 0, icon: FolderKanban, color: "text-cyan-500", bg: "from-cyan-100 to-blue-50", link: "/dashboard/projects" },
  ];

  if (loading) return <LoadingCards count={5} />;

  return (
    <div className="space-y-6 w-full hide-scrollbar [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 w-full">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.label} href={card.link} className={`bg-gradient-to-br ${card.bg} rounded-2xl p-4 border border-white/60 hover:shadow-lg hover:scale-[1.03] transition-all duration-200 cursor-pointer group w-full`}>
              <div className="flex items-start justify-between w-full">
                <Icon size={22} className={`${card.color} mb-2`} />
                <ArrowRight size={14} className="text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <p className="text-2xl font-bold text-slate-800">{card.value}</p>
              <p className="text-xs text-slate-500">{card.label}</p>
            </Link>
          );
        })}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
        <div className="w-full"><TicketStatusChart /></div>
        <ListCard title="Open Issues" link="/dashboard/issues" items={openIssues} renderItem={(i: any) => (
          <Link key={i.id} href={`/dashboard/issues/${i.id}`} className="flex items-center justify-between bg-white/30 rounded-xl p-3 hover:bg-white/50 transition-colors w-full">
            <div className="flex items-center gap-3 min-w-0 flex-1"><AlertCircle size={14} className="text-red-500 shrink-0" /><span className="text-sm text-slate-700 truncate">{i.issue}</span></div>
            <Badge className="bg-red-100 text-red-700 border-0 text-xs shrink-0 ml-2">{i.status}</Badge>
          </Link>
        )} />
      </div>
      <ListCard title="My Recent Tickets" link="/dashboard/tickets" items={recentTickets} renderItem={(t: any) => (
        <Link key={t.id} href={`/dashboard/tickets/${t.id}`} className="flex items-center justify-between bg-white/30 rounded-xl p-3 hover:bg-white/50 transition-colors w-full">
          <div className="flex items-center gap-3 min-w-0 flex-1"><span className="text-xs font-mono text-[#8a9df0] bg-[#8a9df0]/10 px-2 py-1 rounded-lg shrink-0">#{t.ticketNumber}</span><span className="text-sm text-slate-700 truncate">{t.title}</span></div>
          <Badge className={`shrink-0 ml-2 ${t.status === "PENDING" ? "bg-yellow-100 text-yellow-700" : t.status === "DONE" ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"} border-0 text-xs`}>{t.status}</Badge>
        </Link>
      )} />
    </div>
  );
}

function LoadingCards({ count }: { count: number }) {
  return (
    <div className={`grid grid-cols-2 md:grid-cols-3 ${count === 5 ? "lg:grid-cols-5" : "lg:grid-cols-6"} gap-4 w-full`}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white/40 rounded-2xl p-4 border border-white/60 animate-pulse w-full">
          <div className="h-8 w-8 rounded-lg bg-slate-200 mb-2" /><div className="h-6 w-12 bg-slate-200 rounded mb-1" /><div className="h-3 w-16 bg-slate-200 rounded" />
        </div>
      ))}
    </div>
  );
}

function ListCard({ title, link, items, renderItem }: { title: string; link: string; items: any[]; renderItem: (item: any) => React.ReactNode }) {
  return (
    <div className="bg-white/40 rounded-3xl p-6 border border-white/60 w-full overflow-hidden">
      <div className="flex items-center justify-between mb-4 w-full"><h3 className="text-lg font-bold text-slate-800">{title}</h3><Link href={link} className="text-sm text-[#8a9df0] hover:underline shrink-0">View all</Link></div>
      {items.length === 0 ? <p className="text-sm text-slate-500 text-center py-8">No items yet</p> : <div className="space-y-2 w-full hide-scrollbar [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] overflow-y-auto">{items.map(renderItem)}</div>}
    </div>
  );
}

function TicketStatusChart() {
  const [data, setData] = useState<TicketStatusData | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { fetchData(); }, []);
  const fetchData = async () => { try { setLoading(true); setData(await dashboardApi.getTicketStatusChart()); } catch { console.error("Failed to fetch ticket status"); } finally { setLoading(false); } };
  if (loading) return <div className="bg-white/40 rounded-3xl p-6 border border-white/60 h-80 flex items-center justify-center w-full"><Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" /></div>;
  if (!data) return null;
  const chartData = [
    { name: "Pending", value: data.pending, color: "bg-yellow-400" }, { name: "Assigned", value: data.assigned, color: "bg-blue-400" },
    { name: "Accepted", value: data.accepted, color: "bg-purple-400" }, { name: "In Progress", value: data.inProgress, color: "bg-orange-400" },
    { name: "Done", value: data.done, color: "bg-green-400" }, { name: "Cancelled", value: data.cancelled, color: "bg-slate-400" },
  ].filter((d) => d.value > 0);
  const total = chartData.reduce((sum, d) => sum + d.value, 0);
  return (
    <div className="bg-white/40 rounded-3xl p-6 border border-white/60 w-full">
      <h3 className="text-lg font-bold text-slate-800 mb-4">Ticket Status</h3>
      {chartData.length === 0 ? <p className="text-sm text-slate-500 text-center py-12">No tickets yet</p> : (
        <div className="space-y-3 w-full">{chartData.map((d) => (
          <div key={d.name} className="flex items-center gap-3 w-full"><span className="text-xs text-slate-600 w-20 shrink-0">{d.name}</span><div className="flex-1 h-5 bg-slate-100 rounded-full overflow-hidden"><div className={`h-full ${d.color} rounded-full transition-all duration-500`} style={{ width: `${(d.value / total) * 100}%` }} /></div><span className="text-xs font-semibold text-slate-700 w-8 text-right shrink-0">{d.value}</span></div>
        ))}</div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useUserStore();
  if (!user) return null;
  if (user.role === "OWNER") return <OwnerDashboard />;
  if (user.role === "SUPPORTER") return <SupporterDashboard />;
  return <EmployeeDashboard />;
}
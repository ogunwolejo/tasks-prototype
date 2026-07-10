import { dailyTaskApi } from "./daily-task.service";
import { dailyIssueApi } from "./daily-issue.service";
import { supportTicketApi } from "./support-ticket.service";
import { projectApi } from "./project.service";
import { authApi } from "./auth.service";
import {
  OwnerDashboardStats,
  EmployeeDashboardStats,
  SupporterDashboardStats,
  WeeklyChartData,
  ProgressData,
  TicketStatusData,
} from "@/types/dashboard.types";

export const dashboardApi = {
  getOwnerStats: async (): Promise<OwnerDashboardStats> => {
    const [tasksRes, issuesRes, ticketsRes, projectsRes, employeesRes] = await Promise.all([
      dailyTaskApi.getAll({ limit: 100 }),
      dailyIssueApi.getAll({ limit: 100 }),
      supportTicketApi.getAll({ limit: 100 }),
      projectApi.getAll(1, 100),
      authApi.getAllUsers(),
    ]);

    const tasks = tasksRes.data;
    const issues = issuesRes.data;
    const tickets = ticketsRes.data;

    return {
      totalTasks: tasksRes.meta.total,
      completedTasks: tasks.filter((t) => t.status === "DONE").length,
      openIssues: issues.filter((i) => i.status === "OPEN" || i.status === "BLOCKED").length,
      activeProjects: projectsRes.data.filter((p) => p.status === "ACTIVE").length,
      pendingTickets: tickets.filter((t) => t.status === "PENDING").length,
      totalEmployees: employeesRes.length,
    };
  },

  getEmployeeStats: async (): Promise<EmployeeDashboardStats> => {
    const [tasksRes, issuesRes, ticketsRes, projectsRes] = await Promise.all([
      dailyTaskApi.getAll({ limit: 100 }),
      dailyIssueApi.getAll({ limit: 100 }),
      supportTicketApi.getMy(),
      projectApi.getAll(1, 100),
    ]);

    const tasks = tasksRes.data;
    const issues = issuesRes.data;
    const tickets = Array.isArray(ticketsRes) ? ticketsRes : [];

    return {
      myTasks: tasksRes.meta.total,
      inProgress: tasks.filter((t) => t.status === "IN_PROGRESS").length,
      completed: tasks.filter((t) => t.status === "DONE").length,
      openIssues: issues.filter((i) => i.status === "OPEN" || i.status === "BLOCKED").length,
      assignedTickets: tickets.filter((t: any) => t.status !== "DONE" && t.status !== "CANCELLED").length,
      activeProjects: projectsRes.data.filter((p) => p.status === "ACTIVE").length,
    };
  },

  getSupporterStats: async (): Promise<SupporterDashboardStats> => {
    const [issuesRes, ticketsRes, projectsRes] = await Promise.all([
      dailyIssueApi.getAll({ limit: 100 }),
      supportTicketApi.getMy(),
      projectApi.getAll(1, 100),
    ]);

    const issues = issuesRes.data;
    const tickets = Array.isArray(ticketsRes) ? ticketsRes : [];

    return {
      myTickets: tickets.length,
      pendingTickets: tickets.filter((t: any) => t.status === "PENDING" || t.status === "ASSIGNED").length,
      resolvedTickets: tickets.filter((t: any) => t.status === "DONE").length,
      openIssues: issues.filter((i) => i.status === "OPEN" || i.status === "BLOCKED").length,
      activeProjects: projectsRes.data.filter((p) => p.status === "ACTIVE").length,
    };
  },

  getWeeklyChart: async (): Promise<WeeklyChartData[]> => {
    const today = new Date();
    const weekData: WeeklyChartData[] = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];

      const [tasksRes, issuesRes, ticketsRes] = await Promise.all([
        dailyTaskApi.getAll({ date: dateStr, limit: 100 }),
        dailyIssueApi.getAll({ date: dateStr, limit: 100 }),
        supportTicketApi.getAll({ limit: 100 }),
      ]);

      const allTickets = ticketsRes.data || [];
      
      const todayTickets = allTickets.filter((t: any) => {
        const ticketDate = new Date(t.createdAt).toISOString().split("T")[0];
        return ticketDate === dateStr;
      });

      weekData.push({
        day: date.toLocaleDateString("en-US", { weekday: "short" }),
        date: dateStr,
        tasks: tasksRes.meta.total,
        issues: issuesRes.meta.total,
        tickets: todayTickets.length,
        ticketDetails: todayTickets.map((t: any) => ({
          id: t.id,
          ticketNumber: t.ticketNumber,
          title: t.title,
          status: t.status,
          projectName: t.project?.name || "No Project",
          assigneeName: t.assignee ? `${t.assignee.firstName} ${t.assignee.lastName}` : "Unassigned",
        })),
        taskDetails: tasksRes.data.map((t: any) => ({
          id: t.id,
          taskNumber: t.taskNumber,
          title: t.title,
          status: t.status,
          projectName: t.project?.name || "No Project",
          userName: t.user ? `${t.user.firstName} ${t.user.lastName}` : "Unassigned",
        })),
        issueDetails: issuesRes.data.map((i: any) => ({
          id: i.id,
          issue: i.issue,
          status: i.status,
          projectName: i.project?.name || "No Project",
          userName: i.user ? `${i.user.firstName} ${i.user.lastName}` : "Unknown",
        })),
      });
    }

    return weekData;
  },

  getProgressChart: async (): Promise<ProgressData> => {
    const tasksRes = await dailyTaskApi.getAll({ limit: 100 });
    const tasks = tasksRes.data;

    return {
      todo: tasks.filter((t) => t.status === "TODO").length,
      inProgress: tasks.filter((t) => t.status === "IN_PROGRESS").length,
      done: tasks.filter((t) => t.status === "DONE").length,
      suspended: tasks.filter((t) => t.status === "SUSPENDED").length,
      stopped: tasks.filter((t) => t.status === "STOPPED").length,
    };
  },

  getTicketStatusChart: async (): Promise<TicketStatusData> => {
    const tickets = await supportTicketApi.getMy();
    const ticketList = Array.isArray(tickets) ? tickets : [];

    return {
      pending: ticketList.filter((t: any) => t.status === "PENDING").length,
      assigned: ticketList.filter((t: any) => t.status === "ASSIGNED").length,
      accepted: ticketList.filter((t: any) => t.status === "ACCEPTED").length,
      inProgress: ticketList.filter((t: any) => t.status === "IN_PROGRESS").length,
      done: ticketList.filter((t: any) => t.status === "DONE").length,
      cancelled: ticketList.filter((t: any) => t.status === "CANCELLED").length,
      rejected: ticketList.filter((t: any) => t.status === "REJECTED").length,
    };
  },
};
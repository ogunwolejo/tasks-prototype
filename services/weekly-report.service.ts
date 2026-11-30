import type { ProjectTaskStats } from "@/types/project-task.types";
import { api } from "@/lib/axios";

export interface WeeklyReportData {
  projectTaskStats?: ProjectTaskStats;
  employee: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    profileImage?: string | null;
  };
  period: { startDate: string; endDate: string };
  summary: {
    totalTasks: number;
    completedTasks: number;
    totalIssues: number;
    resolvedIssues: number;
    totalTickets: number;
    completedTickets: number;
    performanceScore: string;
  };
  taskStats: { total: number; todo: number; inProgress: number; done: number; suspended: number; stopped: number };
  issueStats: { total: number; open: number; resolved: number; blocked: number };
  ticketStats: { total: number; pending: number; assigned: number; accepted: number; inProgress: number; done: number; rejected: number; cancelled: number };
  tasks: any[];
  issues: any[];
  tickets: any[];
}

export interface LatestFullReportResponse {
  id: string;
  title: string;
  status: string;
  createdAt: string;
  period: { startDate: string; endDate: string };
  employee: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    profileImage?: string | null;
  };
  data: WeeklyReportData;
}

export interface LatestReportInfo {
  id: string;
  status: string;
  startDate: string;
  endDate: string;
  createdAt: string;
}

export const weeklyReportApi = {
  generate: async (employeeId: string, startDate: string, endDate: string): Promise<WeeklyReportData> => {
    const response = await api.get("/weekly-reports", {
      params: { employeeId, startDate, endDate },
    });
    return response.data;
  },

  submitMyReport: async (
    startDate: string,
    endDate: string,
    selectedTaskIds?: string[],
    selectedIssueIds?: string[],
    selectedTicketIds?: string[],
  ): Promise<WeeklyReportData> => {
    const response = await api.post("/weekly-reports/my-report", {
      startDate, endDate, selectedTaskIds, selectedIssueIds, selectedTicketIds
    });
    return response.data;
  },

  getMyLatest: async (): Promise<LatestReportInfo | null> => {
    const response = await api.get("/weekly-reports/my/latest");
    return response.data;
  },

  getArchived: async (signal?: AbortSignal): Promise<LatestFullReportResponse[]> => (await api.get("/weekly-reports/archived", { signal })).data,

  getMyLatestFull: async (signal?: AbortSignal): Promise<LatestFullReportResponse | null> => {
    const response = await api.get("/weekly-reports/my/latest/full", { signal });
    return response.data;
  },
};
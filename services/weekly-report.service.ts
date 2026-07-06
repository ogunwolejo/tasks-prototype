import { api } from "@/lib/axios";

export interface WeeklyReportData {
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
};
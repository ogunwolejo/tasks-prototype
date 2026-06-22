import { api } from "@/lib/axios";
import {
  DailyIssue,
  CreateDailyIssueDto,
  UpdateDailyIssueDto,
  GetIssuesParams,
  PaginatedIssuesResponse,
} from "@/types/daily-issue.types";

export const dailyIssueApi = {
  create: async (data: CreateDailyIssueDto): Promise<DailyIssue> => {
    const response = await api.post("/daily-issues", data);
    return response.data;
  },

  getAll: async (params: GetIssuesParams = {}): Promise<PaginatedIssuesResponse> => {
    const response = await api.get("/daily-issues", { params });
    return response.data;
  },

  getById: async (id: string): Promise<DailyIssue> => {
    const response = await api.get(`/daily-issues/${id}`);
    return response.data;
  },

  update: async (id: string, data: UpdateDailyIssueDto): Promise<DailyIssue> => {
    const response = await api.patch(`/daily-issues/${id}`, data);
    return response.data;
  },

  resolve: async (id: string, solution?: string): Promise<DailyIssue> => {
    const response = await api.patch(`/daily-issues/${id}/resolve`, { solution });
    return response.data;
  },

  remove: async (id: string): Promise<{ message: string }> => {
    const response = await api.delete(`/daily-issues/${id}`);
    return response.data;
  },
};
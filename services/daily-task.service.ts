import type { Sampled } from "@/types/project-task.types";
import { api } from "@/lib/axios";
import {
  DailyTask,
  CreateDailyTaskDto,
  UpdateDailyTaskDto,
  GetTasksParams,
  PaginatedTasksResponse,
} from "@/types/daily-task.types";

export const dailyTaskApi = {
  create: async (data: any, files?: File[]): Promise<DailyTask> => {
    const formData = new FormData();

    const { taskNumber, taskDates, ...restData } = data;

    if (taskDates && Array.isArray(taskDates)) {
      taskDates.forEach((date: string) => formData.append("taskDates", date));
    }

    Object.entries(restData).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        value.forEach((v) => formData.append(key, v));
      } else if (value !== undefined && value !== null && value !== "") {
        formData.append(key, String(value));
      }
    });

    if (files && files.length > 0) {
      files.forEach((file) => formData.append("demo", file));
    }

    const response = await api.post("/daily-tasks", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  getAll: async (params: GetTasksParams = {}): Promise<Omit<PaginatedTasksResponse, "data"> & { data: Sampled<DailyTask>[] }> => {
    const { data } = await api.get<PaginatedTasksResponse>("/daily-tasks", { params });
    const sampledAt = performance.now();
    return { ...data, data: data.data.map(task => ({ ...task, sampledAt })) };
  },

  getById: async (id: string): Promise<Sampled<DailyTask>> => {
    const { data } = await api.get<DailyTask>(`/daily-tasks/${id}`);
    return { ...data, sampledAt: performance.now() };
  },

  update: async (id: string, data: UpdateDailyTaskDto): Promise<DailyTask> => {
    const response = await api.patch(`/daily-tasks/${id}`, data);
    return response.data;
  },

  approve: async (id: string): Promise<DailyTask> => {
    const response = await api.patch(`/daily-tasks/${id}/approve`);
    return response.data;
  },

  changeStatus: async (id: string, status: string, expectedUpdatedAt?: string): Promise<DailyTask> => {
    const response = await api.patch(`/daily-tasks/${id}/status`, { status, expectedUpdatedAt });
    return response.data;
  },

  remove: async (id: string): Promise<{ message: string }> => {
    const response = await api.delete(`/daily-tasks/${id}`);
    return response.data;
  },
};
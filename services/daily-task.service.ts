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

  getAll: async (params: GetTasksParams = {}): Promise<PaginatedTasksResponse> => {
    const response = await api.get("/daily-tasks", { params });
    return response.data;
  },

  getById: async (id: string): Promise<DailyTask> => {
    const response = await api.get(`/daily-tasks/${id}`);
    return response.data;
  },

  update: async (id: string, data: UpdateDailyTaskDto): Promise<DailyTask> => {
    const response = await api.patch(`/daily-tasks/${id}`, data);
    return response.data;
  },

  approve: async (id: string): Promise<DailyTask> => {
    const response = await api.patch(`/daily-tasks/${id}/approve`);
    return response.data;
  },

  changeStatus: async (id: string, status: string): Promise<DailyTask> => {
    const response = await api.patch(`/daily-tasks/${id}/status`, { status });
    return response.data;
  },

  remove: async (id: string): Promise<{ message: string }> => {
    const response = await api.delete(`/daily-tasks/${id}`);
    return response.data;
  },
};
import { api } from "@/lib/axios";
import {
  CreateProjectDto,
  UpdateProjectDto,
  PaginatedProjectsResponse,
  Project,
  ProjectDetail,
} from "@/types/project.types";

export const projectApi = {
  create: async (data: CreateProjectDto): Promise<Project> => {
    const response = await api.post("/projects", data);
    return response.data;
  },

  getAll: async (page = 1, limit = 10): Promise<PaginatedProjectsResponse> => {
    const response = await api.get("/projects", { params: { page, limit } });
    return response.data;
  },

  getMyProjects: async (): Promise<Project[]> => {
    const response = await api.get("/projects/my");
    return response.data;
  },

  getById: async (id: string): Promise<ProjectDetail> => {
    const response = await api.get(`/projects/${id}`);
    return response.data;
  },

  update: async (id: string, data: UpdateProjectDto): Promise<Project> => {
    const response = await api.patch(`/projects/${id}`, data);
    return response.data;
  },

  remove: async (id: string): Promise<{ message: string }> => {
    const response = await api.delete(`/projects/${id}`);
    return response.data;
  },
};

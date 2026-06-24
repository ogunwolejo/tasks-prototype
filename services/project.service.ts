import { api } from "@/lib/axios";
import {
  CreateProjectDto,
  UpdateProjectDto,
  UpdateProjectImageDto,
  UpdateProjectImageResponse,
  PaginatedProjectsResponse,
  Project,
  ProjectDetail,
  ProjectMember,
  AddProjectMemberDto,
} from "@/types/project.types";

export const projectApi = {
  create: async (data: CreateProjectDto, documents?: File[]): Promise<Project> => {
  const formData = new FormData();
  formData.append("name", data.name);
  if (data.description) formData.append("description", data.description);
  if (data.repositories && data.repositories.length > 0) {
    data.repositories.forEach((repo) => formData.append("repositories[]", repo));
  }
  if (documents && documents.length > 0) {
    documents.forEach((file) => formData.append("documents", file));
  }
  const response = await api.post("/projects", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
},

  getAll: async (page = 1, limit = 10): Promise<PaginatedProjectsResponse> => {
    const response = await api.get("/projects", { params: { page, limit } });
    return response.data;
  },

  getById: async (id: string): Promise<ProjectDetail> => {
    const response = await api.get(`/projects/${id}`);
    return response.data;
  },

  update: async (id: string, data: UpdateProjectDto, documents?: File[]): Promise<Project> => {
  const formData = new FormData();
  if (data.name) formData.append("name", data.name);
  if (data.description !== undefined) formData.append("description", data.description);
  if (data.status) formData.append("status", data.status);
  if (data.repositories) {
    data.repositories.forEach((repo, i) => formData.append(`repositories[${i}]`, repo));
  }
  if (documents && documents.length > 0) {
    documents.forEach((file) => formData.append("documents", file));
  }
  const response = await api.patch(`/projects/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
},

  updateImage: async (id: string, data: UpdateProjectImageDto): Promise<UpdateProjectImageResponse> => {
    const response = await api.patch(`/projects/${id}/image`, data);
    return response.data;
  },

  deleteImage: async (id: string): Promise<{ message: string; project: Project }> => {
    const response = await api.delete(`/projects/${id}/image`);
    return response.data;
  },

  remove: async (id: string): Promise<{ message: string }> => {
    const response = await api.delete(`/projects/${id}`);
    return response.data;
  },

  getMembers: async (projectId: string): Promise<ProjectMember[]> => {
    const response = await api.get(`/projects/${projectId}/members`);
    return response.data;
  },

  addMember: async (projectId: string, data: AddProjectMemberDto): Promise<ProjectMember> => {
    const response = await api.post(`/projects/${projectId}/members`, data);
    return response.data;
  },

  removeMember: async (projectId: string, userId: string): Promise<{ message: string }> => {
    const response = await api.delete(`/projects/${projectId}/members/${userId}`);
    return response.data;
  },

  searchUsers: async (query: string, projectId: string): Promise<any[]> => {
    const response = await api.get("/projects/search-users", { params: { q: query, projectId } });
    return response.data;
  },

  getTechnicalRoles: async (): Promise<any[]> => {
    const response = await api.get("/projects/technical-roles");
    return response.data;
  },
};
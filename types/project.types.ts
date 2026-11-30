export type ProjectStatus = "ACTIVE" | "ARCHIVED" | "COMPLETED";

export interface Project {
  id: string;
  name: string;
  description: string | null;
  image?: string | null;
  documents: string[];
  repositories: string[];
  status: ProjectStatus;
  ownerId: string;
  members?: { userId: string }[];
  createdAt: string;
  updatedAt: string;
  _count?: { dailyTasks: number; dailyIssues: number; weeklyReports: number; };
}

export interface ProjectDetail extends Project {
  members: ProjectMember[];
  dailyTasks: any[];
  dailyIssues: any[];
  weeklyReports: any[];
}

export interface CreateProjectDto {
  name: string;
  description?: string;
  repositories?: string[];
}

export interface UpdateProjectDto {
  name?: string;
  description?: string;
  status?: ProjectStatus;
  repositories?: string[];
}

export interface UpdateProjectImageDto {
  image: string;
}

export interface UpdateProjectImageResponse {
  message: string;
  project: Project;
}

export interface PaginatedProjectsResponse {
  data: Project[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ProjectMember {
  id: string;
  projectId: string;
  userId: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    technicalRoles?: {
      technicalRole: {
        id: string;
        name: string;
      };
    }[];
  };
}

export interface AddProjectMemberDto {
  userId: string;
  technicalRoleId?: string;
}

export interface SearchedUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  technicalRoles: {
    technicalRole: {
      id: string;
      name: string;
    };
  }[];
}

export interface TechnicalRole {
  id: string;
  name: string;
}
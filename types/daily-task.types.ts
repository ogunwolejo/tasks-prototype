export type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE" | "SUSPENDED" | "STOPPED";

export interface DailyTask {
  id: string;
  userId: string;
  projectId?: string;
  technicalRoleId?: string;
  taskDate: string;
  taskNumber: number;
  title: string;
  description: string;
  filesChanged: string[];
  commits: string[];
  result: string;
  howToTest: string;
  status: TaskStatus;
  isApproved: boolean;
  createdAt: string;
  updatedAt: string;
  project?: {
    id: string;
    name: string;
    ownerId: string;
  };
}

export interface CreateDailyTaskDto {
  taskDate: string;
  taskNumber: number;
  title: string;
  description: string;
  filesChanged: string[];
  commits: string[];
  result: string;
  howToTest: string;
  projectId?: string;
  technicalRoleId?: string;
  status?: TaskStatus;
}

export interface UpdateDailyTaskDto {
  taskDate?: string;
  taskNumber?: number;
  title?: string;
  description?: string;
  filesChanged?: string[];
  commits?: string[];
  result?: string;
  howToTest?: string;
  projectId?: string;
  technicalRoleId?: string;
  status?: TaskStatus;
  isApproved?: boolean;
}

export interface GetTasksParams {
  date?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedTasksResponse {
  data: DailyTask[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
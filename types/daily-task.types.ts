export type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE" | "SUSPENDED" | "STOPPED";
export type IssueStatus = "OPEN" | "RESOLVED" | "BLOCKED";

export interface DailyTask {
  id: string;
  userId: string;
  projectId?: string | null;
  technicalRoleId?: string | null;
  taskDate: string;
  taskNumber: number;
  title: string;
  description: string;
  filesChanged: string[];
  commits: string[];
  demo: string[];
  result: string;
  howToTest: string;
  issue?: string | null;
  issueStatus: IssueStatus;
  status: TaskStatus;
  isApproved: boolean;
  createdAt: string;
  updatedAt: string;
  project?: {
    id: string;
    name: string;
    ownerId: string;
  };
  user?: {
    id: string;
    firstName: string;
    lastName: string;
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
  issue?: string;
  issueStatus?: IssueStatus;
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
  issue?: string;
  issueStatus?: IssueStatus;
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
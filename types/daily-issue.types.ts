export type IssueStatus = "OPEN" | "RESOLVED" | "BLOCKED";

export interface DailyIssue {
  id: string;
  userId: string;
  projectId?: string | null;
  technicalRoleId?: string | null;
  issueDate: string;
  issue: string;
  location: string;
  impact: string;
  solution: string;
  status: IssueStatus;
  weeklyReportId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDailyIssueDto {
  issueDate: string;
  issue: string;
  location: string;
  impact: string;
  solution: string;
  status?: IssueStatus;
  projectId?: string;
  technicalRoleId?: string;
}

export interface UpdateDailyIssueDto {
  issueDate?: string;
  issue?: string;
  location?: string;
  impact?: string;
  solution?: string;
  status?: IssueStatus;
  projectId?: string;
  technicalRoleId?: string;
}

export interface GetIssuesParams {
  date?: string;
  status?: IssueStatus;
  page?: number;
  limit?: number;
}

export interface PaginatedIssuesResponse {
  data: DailyIssue[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
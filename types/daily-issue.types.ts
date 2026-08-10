// ======================== 1. types/daily-issue.types.ts ========================

export type IssueStatus = "OPEN" | "RESOLVED" | "BLOCKED";

export interface DailyIssue {
  id: string;
  userId: string;
  resolvedById?: string | null;
  projectId?: string | null;
  technicalRoleId?: string | null;
  issueDates: string[];
  issue: string;
  location: string;
  impact: string;
  solution: string;
  status: IssueStatus;
  weeklyReportId?: string | null;
  createdAt: string;
  updatedAt: string;
  project?: {
    id: string;
    name: string;
  };
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    email?: string;
  };
  resolvedBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email?: string;
  } | null;
}

export interface CreateDailyIssueDto {
  issueDates: string[];
  issue: string;
  location: string;
  impact: string;
  solution: string;
  status?: IssueStatus;
  projectId?: string;
  technicalRoleId?: string;
}

export interface UpdateDailyIssueDto {
  issueDates?: string[];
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
import type { ProjectTaskStats } from "@/types/project-task.types";
export interface SummaryParams {
  userIds?: string[];
  projectIds?: string[];
  startDate?: string;
  endDate?: string;
  taskStatuses?: string[];
  ticketStatuses?: string[];
  issueStatuses?: string[];
  page?: number;
  limit?: number;
}

export interface SummaryTask {
  id: string;
  title: string;
  status: string;
  taskDates: string[];
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  project?: {
    id: string;
    name: string;
  } | null;
}

export interface SummaryTicket {
  id: string;
  ticketNumber: number;
  title: string;
  status: string;
  createdAt: string;
  requester: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  assignee?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  } | null;
  project?: {
    id: string;
    name: string;
  } | null;
}

export interface SummaryIssue {
  id: string;
  issue: string;
  status: string;
  issueDate: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  project?: {
    id: string;
    name: string;
  } | null;
}

export interface SummaryMeta {
  totalTasks: number;
  totalTickets: number;
  totalIssues: number;
  page: number;
  limit: number;
  taskTotalPages: number;
  ticketTotalPages: number;
  issueTotalPages: number;
}

export interface SummaryResponse {
  projectTaskStats: ProjectTaskStats;
  tasks: SummaryTask[];
  tickets: SummaryTicket[];
  issues: SummaryIssue[];
  meta: SummaryMeta;
}
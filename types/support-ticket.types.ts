export type TicketType = "BUG_FIX" | "FEATURE_REQUEST" | "CHANGE_REQUEST" | "REPORT_ISSUE" | "SUPPORT_NEED";
export type TicketPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";
export type TicketStatus = "PENDING" | "ASSIGNED" | "ACCEPTED" | "IN_PROGRESS" | "DONE" | "REJECTED" | "CANCELLED";

export interface SupportTicket {
  id: string;
  ticketNumber: number;
  title: string;
  description: string;
  type: TicketType;
  priority: TicketPriority;
  status: TicketStatus;
  requesterId: string;
  assigneeId?: string | null;
  projectId?: string | null;
  attachments: string[];
  dueDate?: string | null;
  completedAt?: string | null;
  resolvedBy?: string | null;
  resolution?: string | null;
  createdAt: string;
  updatedAt: string;
  requester?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    profileImage?: string | null; // اینو اضافه کن
  };
  assignee?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    profileImage?: string | null; // اینو اضافه کن
  } | null;
  project?: {
    id: string;
    name: string;
  } | null;
}

export interface CreateTicketDto {
  title: string;
  description: string;
  type: TicketType;
  priority?: TicketPriority;
  projectId?: string;
  dueDate?: string;
}

export interface AssignTicketDto {
  assigneeId: string;
}

export interface AcceptTicketDto {
  estimatedCompletionDate?: string;
}

export interface CompleteTicketDto {
  resolution: string;
  filesChanged?: string[];
  commits?: string[];
}

export interface PaginatedTicketsResponse {
  data: SupportTicket[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface TicketStats {
  total: number;
  pending: number;
  assigned: number;
  accepted: number;
  inProgress: number;
  done: number;
  cancelled: number;
}
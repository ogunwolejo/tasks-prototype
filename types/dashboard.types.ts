export interface OwnerDashboardStats {
  totalTasks: number;
  completedTasks: number;
  openIssues: number;
  activeProjects: number;
  pendingTickets: number;
  totalEmployees: number;
}

export interface EmployeeDashboardStats {
  myTasks: number;
  inProgress: number;
  completed: number;
  openIssues: number;
  assignedTickets: number;
  activeProjects: number;
}

export interface SupporterDashboardStats {
  myTickets: number;
  pendingTickets: number;
  resolvedTickets: number;
  openIssues: number;
  activeProjects: number;
}

export interface WeeklyChartData {
  day: string;
  date: string;
  tasks: number;
  issues: number;
}

export interface ProgressData {
  todo: number;
  inProgress: number;
  done: number;
  suspended: number;
  stopped: number;
}

export interface TicketStatusData {
  pending: number;
  assigned: number;
  accepted: number;
  inProgress: number;
  done: number;
  cancelled: number;
}
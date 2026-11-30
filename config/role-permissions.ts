import { taskPages } from "./project-task-navigation";

export type UserRole = "OWNER" | "EMPLOYEE" | "SUPPORTER";

export interface RoutePermission {
  path: string;
  label: string;
  roles: UserRole[];
  icon?: string;
}

export const ROUTE_PERMISSIONS: RoutePermission[] = [
  ...taskPages.map(({ path, label, ownerOnly }): RoutePermission => ({
    path, label, roles: ownerOnly ? ["OWNER"] : ["OWNER", "EMPLOYEE", "SUPPORTER"],
  })),
  {
    path: "/dashboard",
    label: "Dashboard",
    roles: ["OWNER", "EMPLOYEE", "SUPPORTER"],
  },
  {
    path: "/dashboard/projects",
    label: "Projects",
    roles: ["OWNER", "EMPLOYEE", "SUPPORTER"],
  },
  {
    path: "/dashboard/summary",
    label: "Summary",
    roles: ["OWNER"],
  },
  {
    path: "/dashboard/projects/new",
    label: "Create Project",
    roles: ["OWNER"],
  },
  {
    path: "/dashboard/projects/edit",
    label: "Edit Project",
    roles: ["OWNER"],
  },
  {
    path: "/dashboard/daily-tasks",
    label: "All Tasks",
    roles: ["OWNER", "EMPLOYEE", "SUPPORTER"],
  },
  {
    path: "/dashboard/daily-tasks/new",
    label: "Create Task",
    roles: ["OWNER", "EMPLOYEE", "SUPPORTER"],
  },
  {
    path: "/dashboard/issues",
    label: "Issues & Bugs",
    roles: ["OWNER", "EMPLOYEE", "SUPPORTER"],
  },
  {
    path: "/dashboard/issues/new",
    label: "Create Issue",
    roles: ["OWNER", "EMPLOYEE", "SUPPORTER"],
  },
  {
    path: "/dashboard/tickets",
    label: "Tickets",
    roles: ["OWNER", "EMPLOYEE", "SUPPORTER"],
  },
  {
    path: "/dashboard/tickets/new",
    label: "Create Ticket",
    roles: ["OWNER", "SUPPORTER"],
  },
  {
    path: "/dashboard/employees",
    label: "Employees",
    roles: ["OWNER"],
  },
  {
    path: "/dashboard/roles",
    label: "Technical Roles",
    roles: ["OWNER"],
  },
  {
    path: "/dashboard/team",
    label: "Diagonally Team",
    roles: ["OWNER", "EMPLOYEE", "SUPPORTER"],
  },
  {
    path: "/dashboard/sessions",
    label: "Sessions",
    roles: ["OWNER", "EMPLOYEE", "SUPPORTER"],
  },
  {
    path: "/dashboard/profile",
    label: "My Profile",
    roles: ["OWNER", "EMPLOYEE", "SUPPORTER"],
  },
 {
  path: "/dashboard/reports",
  label: "Reports",
  roles: ["OWNER", "EMPLOYEE", "SUPPORTER"],
},
  {
    path: "/dashboard/search",
    label: "Search",
    roles: ["OWNER", "EMPLOYEE", "SUPPORTER"],
  },
  {
    path: "/dashboard/access-denied",
    label: "Access Denied",
    roles: ["OWNER", "EMPLOYEE", "SUPPORTER"],
  },
];

export function hasAccess(role: UserRole, pathname: string): boolean {
  const exactMatch = ROUTE_PERMISSIONS.find((p) => pathname === p.path);
  if (exactMatch) {
    return exactMatch.roles.includes(role);
  }

  const uuidPattern = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

  const boardPath = /^\/dashboard\/project-tasks\/boards\/([^/]+)(?:\/settings)?$/.exec(pathname);
  const taskPath = /^\/dashboard\/project-tasks\/([^/]+)$/.exec(pathname);
  const previousBoardPath = /^\/dashboard\/projects\/([^/]+)\/tasks$/.exec(pathname);
  const resourceId = (boardPath ?? taskPath ?? previousBoardPath)?.[1];
  if (resourceId && uuidPattern.exec(resourceId)?.[0] === resourceId) return true;

  // /dashboard/projects/[id]/edit
  if (/^\/dashboard\/projects\/[^/]+\/edit$/.test(pathname)) {
    return role === "OWNER";
  }

  // /dashboard/projects/[id]
  if (/^\/dashboard\/projects\/[^/]+$/.test(pathname) && uuidPattern.test(pathname.split('/').pop() || '')) {
    return ["OWNER", "EMPLOYEE", "SUPPORTER"].includes(role);
  }

  // /dashboard/tickets/[id]
  if (/^\/dashboard\/tickets\/[^/]+$/.test(pathname) && uuidPattern.test(pathname.split('/').pop() || '')) {
    return ["OWNER", "EMPLOYEE", "SUPPORTER"].includes(role);
  }

  // /dashboard/issues/[id]
  if (/^\/dashboard\/issues\/[^/]+$/.test(pathname) && uuidPattern.test(pathname.split('/').pop() || '')) {
    return ["OWNER", "EMPLOYEE", "SUPPORTER"].includes(role);
  }

  // /dashboard/daily-tasks/[id]
  if (/^\/dashboard\/daily-tasks\/[^/]+$/.test(pathname) && uuidPattern.test(pathname.split('/').pop() || '')) {
    return ["OWNER", "EMPLOYEE", "SUPPORTER"].includes(role);
  }

  // /dashboard/daily-tasks/[id]/edit
  if (/^\/dashboard\/daily-tasks\/[^/]+\/edit$/.test(pathname)) {
    return ["OWNER", "EMPLOYEE", "SUPPORTER"].includes(role);
  }

  return role === "OWNER";
}

export function getAllowedRoutes(role: UserRole): RoutePermission[] {
  return ROUTE_PERMISSIONS.filter((p) => p.roles.includes(role));
}

export const API_PERMISSIONS: Record<string, UserRole[]> = {
  "POST /auth/register": ["OWNER"],
  "PATCH /auth/users/:userId": ["OWNER"],
  "GET /auth/users": ["OWNER", "EMPLOYEE", "SUPPORTER"],
  "POST /projects": ["OWNER"],
  "PATCH /projects/:id": ["OWNER"],
  "DELETE /projects/:id": ["OWNER"],
  "POST /projects/:id/members": ["OWNER"],
  "DELETE /projects/:id/members/:userId": ["OWNER"],
  "GET /projects/search-users": ["OWNER"],
  "POST /technical-roles": ["OWNER"],
  "PATCH /technical-roles/:id": ["OWNER"],
  "DELETE /technical-roles/:id": ["OWNER"],
  "POST /technical-roles/assign": ["OWNER"],
  "POST /support-tickets": ["OWNER", "SUPPORTER"],
  "PATCH /support-tickets/:id/assign": ["OWNER"],
  "PATCH /support-tickets/:id/accept": ["EMPLOYEE"],
  "PATCH /support-tickets/:id/complete": ["EMPLOYEE"],
};
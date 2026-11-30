export const taskStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    TODO: "bg-slate-100 text-slate-700",
    IN_PROGRESS: "bg-blue-100 text-blue-700",
    DONE: "bg-green-100 text-green-700",
    SUSPENDED: "bg-yellow-100 text-yellow-700",
    STOPPED: "bg-red-100 text-red-700",
  };
  return colors[status] || "bg-slate-100 text-slate-700";
};

export const ticketStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    PENDING: "bg-amber-100 text-amber-700",
    ASSIGNED: "bg-blue-100 text-blue-700",
    ACCEPTED: "bg-purple-100 text-purple-700",
    IN_PROGRESS: "bg-orange-100 text-orange-700",
    DONE: "bg-green-100 text-green-700",
    REJECTED: "bg-red-100 text-red-700",
    CANCELLED: "bg-slate-100 text-slate-600",
  };
  return colors[status] || "bg-slate-100 text-slate-700";
};

export const issueStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    OPEN: "bg-red-100 text-red-700",
    RESOLVED: "bg-green-100 text-green-700",
    BLOCKED: "bg-yellow-100 text-yellow-700",
  };
  return colors[status] || "bg-slate-100 text-slate-700";
};

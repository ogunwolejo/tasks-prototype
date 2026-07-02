"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supportTicketApi } from "@/services/support-ticket.service";
import { SupportTicket } from "@/types/support-ticket.types";
import { useUserStore } from "@/stores/useUserStore";
import { toast } from "sonner";
import { 
  Plus, Ticket, Loader2, Clock, User, AlertCircle, 
  CheckCircle2, PlayCircle, PauseCircle, XCircle, 
  ArrowRight, FolderKanban, Flag, Sparkles 
} from "lucide-react";

const statusConfig: Record<string, { icon: any; className: string; label: string }> = {
  PENDING: { icon: Clock, className: "bg-amber-100 text-amber-700 border-amber-200", label: "Pending" },
  ASSIGNED: { icon: User, className: "bg-blue-100 text-blue-700 border-blue-200", label: "Assigned" },
  ACCEPTED: { icon: CheckCircle2, className: "bg-purple-100 text-purple-700 border-purple-200", label: "Accepted" },
  IN_PROGRESS: { icon: PlayCircle, className: "bg-orange-100 text-orange-700 border-orange-200", label: "In Progress" },
  DONE: { icon: CheckCircle2, className: "bg-green-100 text-green-700 border-green-200", label: "Done" },
  REJECTED: { icon: XCircle, className: "bg-red-100 text-red-700 border-red-200", label: "Rejected" },
  CANCELLED: { icon: XCircle, className: "bg-slate-100 text-slate-600 border-slate-200", label: "Cancelled" },
};

const priorityConfig: Record<string, { icon: any; className: string }> = {
  LOW: { icon: Flag, className: "text-slate-400" },
  MEDIUM: { icon: Flag, className: "text-blue-500" },
  HIGH: { icon: Flag, className: "text-orange-500" },
  URGENT: { icon: AlertCircle, className: "text-red-500" },
};

const typeConfig: Record<string, { className: string }> = {
  BUG_FIX: { className: "bg-red-50 text-red-700" },
  FEATURE_REQUEST: { className: "bg-purple-50 text-purple-700" },
  CHANGE_REQUEST: { className: "bg-blue-50 text-blue-700" },
  REPORT_ISSUE: { className: "bg-yellow-50 text-yellow-700" },
  SUPPORT_NEED: { className: "bg-green-50 text-green-700" },
};

export default function TicketsPage() {
  const { user } = useUserStore();
  const searchParams = useSearchParams();
  const statusFilter = searchParams.get("status") || "";
  const isOwner = user?.role === "OWNER";
  
  const [allTickets, setAllTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchTickets(); }, []);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      
      if (isOwner) {
        const res: any = await supportTicketApi.getAll({ limit: 500 });
        const data = res?.data || res || [];
        setAllTickets(Array.isArray(data) ? data : []);
      } else {
        const res: any = await supportTicketApi.getMy();
        const data = Array.isArray(res) ? res : res?.data || [];
        setAllTickets(data);
      }
    } catch {
      toast.error("Failed to load tickets");
    } finally {
      setLoading(false);
    }
  };

  const tickets = statusFilter 
    ? allTickets.filter(ticket => ticket.status === statusFilter)
    : allTickets;

const getFilterTitle = () => {
    switch (statusFilter) {
      case "PENDING": return "Pending Tickets";
      case "ASSIGNED": return "Assigned Tickets";
      case "ACCEPTED": return "Accepted Tickets";
      case "IN_PROGRESS": return "In Progress Tickets";
      case "DONE": return "Completed Tickets";
      case "REJECTED": return "Rejected Tickets";
      case "CANCELLED": return "Cancelled Tickets";
      default: return "Support Tickets";
    }
  };

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] w-full">
        <div className="w-full">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 w-full">
            <div>
              <h2 className="text-2xl font-bold text-foreground">{getFilterTitle()}</h2>
              <p className="text-sm text-muted-foreground mt-1">
                {statusFilter ? `Filtered by status: ${statusFilter.replace(/_/g, " ")}` : "Track and manage support tickets."}
              </p>
            </div>
            {(user?.role === "SUPPORTER" || user?.role === "OWNER") && (
              <Link href="/dashboard/tickets/new">
                <Button className="bg-gradient-to-r from-sky-400 via-blue-400 to-indigo-400 hover:opacity-90 text-white rounded-xl shadow-lg shadow-sky-300/50 transition-all duration-300 hover:shadow-xl hover:shadow-sky-300/70 hover:-translate-y-0.5">
                  <Plus className="mr-2 h-4 w-4" />New Ticket
                </Button>
              </Link>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-64 w-full">
              <div className="w-10 h-10 border-4 border-sky-400 border-t-indigo-400 rounded-full animate-spin" />
            </div>
          ) : tickets.length === 0 ? (
            <div className="bg-gradient-to-br from-sky-400/5 via-blue-400/10 to-indigo-400/5 rounded-3xl p-12 text-center flex flex-col items-center border-2 border-dashed border-sky-400/30 w-full">
              <div className="p-4 bg-gradient-to-br from-sky-400/20 to-indigo-400/20 rounded-2xl mb-4">
                <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-sky-400/30 to-indigo-400/30 flex items-center justify-center">
                  <Ticket className="h-8 w-8 text-sky-500" />
                </div>
              </div>
              <h3 className="text-lg font-semibold text-foreground">
                {statusFilter ? `No ${statusFilter.replace(/_/g, " ")} tickets` : "No tickets found"}
              </h3>
              <p className="text-muted-foreground mb-6">
                {statusFilter ? "Try another filter." : "Get started by creating a new ticket."}
              </p>
              {(user?.role === "SUPPORTER" || user?.role === "OWNER") && (
                <Link href="/dashboard/tickets/new">
                  <Button className="bg-gradient-to-r from-sky-400 to-blue-400 text-white rounded-xl shadow-md shadow-sky-300/50">Create Ticket</Button>
                </Link>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
              {tickets.map((ticket) => {
                const status = statusConfig[ticket.status] || statusConfig.PENDING;
                const StatusIcon = status.icon;
                const priority = priorityConfig[ticket.priority] || priorityConfig.MEDIUM;
                const PriorityIcon = priority.icon;
                const type = typeConfig[ticket.type] || typeConfig.SUPPORT_NEED;

                return (
                  <Link key={ticket.id} href={`/dashboard/tickets/${ticket.id}`} className="w-full">
                    <div className="group relative bg-gradient-to-br from-white/70 via-white/50 to-sky-50/20 backdrop-blur-xl rounded-3xl p-6 border-2 border-white/60 hover:border-sky-400/40 transition-all duration-300 cursor-pointer h-full flex flex-col overflow-hidden hover:shadow-2xl hover:shadow-sky-200/50 hover:-translate-y-1 w-full">
                      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-sky-400 via-blue-400 to-indigo-400 rounded-t-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                      <div className="flex items-start gap-3 mb-4 w-full">
                        <div className="w-12 h-12 rounded-2xl border-2 border-white/90 shadow-lg overflow-hidden bg-gradient-to-br from-sky-400/30 via-blue-400/30 to-indigo-400/30 shrink-0 group-hover:scale-110 group-hover:shadow-xl group-hover:shadow-sky-300/50 transition-all duration-300 flex items-center justify-center">
                          <Ticket className="h-6 w-6 text-sky-600" />
                        </div>

                        <div className="flex-1 min-w-0 pt-0.5">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <span className="text-xs font-mono font-bold text-sky-600 bg-sky-100 px-2 py-0.5 rounded-lg">
                              #{ticket.ticketNumber}
                            </span>
                            <Badge className={`${type.className} border-0 text-xs font-medium`}>
                              {ticket.type.replace(/_/g, " ")}
                            </Badge>
                          </div>
                          <h3 className="text-base font-bold text-foreground group-hover:text-sky-600 transition-colors truncate">
                            {ticket.title}
                          </h3>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <PriorityIcon size={14} className={priority.className} />
                        </div>
                      </div>

                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mb-3">
                          <span className="flex items-center gap-1.5">
                            <Clock size={12} />
                            {new Date(ticket.createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </span>
                          
                          {ticket.requester && (
                            <span className="flex items-center gap-1.5">
                              <User size={12} />
                              {ticket.requester.firstName} {ticket.requester.lastName}
                            </span>
                          )}
                          
                          {ticket.project && (
                            <span className="flex items-center gap-1.5">
                              <FolderKanban size={12} />
                              {ticket.project.name}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="pt-4 border-t border-sky-400/20 flex items-center justify-between w-full">
                        <Badge className={`${status.className} border px-3 py-1.5 gap-1.5 text-xs font-medium shadow-sm`}>
                          <StatusIcon size={13} />{status.label}
                        </Badge>
                        
                        <div className="flex items-center gap-2">
                          {ticket.assignee && (
                            <div className="flex items-center gap-1.5 bg-sky-400/10 px-3 py-1.5 rounded-full">
                              <User size={14} className="text-sky-500" />
                              <span className="text-sky-600 font-semibold text-xs">
                                {ticket.assignee.firstName} {ticket.assignee.lastName}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
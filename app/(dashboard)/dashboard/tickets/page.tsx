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
  ShieldAlert, ArrowRight, FolderKanban, Flag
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
      default: return "Support Tickets";
    }
  };

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] w-full">
        <div className="w-full space-y-8">
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 w-full">
            <div>
              <h2 className="text-2xl font-bold text-slate-800">{getFilterTitle()}</h2>
              <p className="text-sm text-slate-400 mt-1">
                {statusFilter ? `Filtered by status: ${statusFilter.replace(/_/g, " ")}` : "Track and manage support tickets."}
              </p>
            </div>
            {(user?.role === "SUPPORTER" || user?.role === "OWNER") && (
              <Link href="/dashboard/tickets/new">
                <Button className="bg-gradient-to-r from-[#8a9df0] to-[#F995E1] hover:opacity-90 text-white rounded-xl shadow-lg h-10 text-sm gap-2">
                  <Plus className="h-4 w-4" />New Ticket
                </Button>
              </Link>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-64 w-full">
              <Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" />
            </div>
          ) : tickets.length === 0 ? (
            <div className="bg-white/40 backdrop-blur-sm rounded-3xl p-12 text-center border border-white/50 w-full">
              <div className="p-4 bg-gradient-to-br from-[#8a9df0]/20 to-[#F995E1]/20 rounded-2xl inline-block mb-4">
                <Ticket className="h-12 w-12 text-[#8a9df0]" />
              </div>
              <h3 className="text-lg font-semibold text-slate-700">
                {statusFilter ? `No ${statusFilter.replace(/_/g, " ")} tickets` : "No tickets found"}
              </h3>
              <p className="text-sm text-slate-400 mt-1">
                {statusFilter ? "Try another filter." : "Create a new ticket to get started"}
              </p>
            </div>
          ) : (
            <div className="grid gap-5 w-full">
              {tickets.map((ticket) => {
                const status = statusConfig[ticket.status] || statusConfig.PENDING;
                const StatusIcon = status.icon;
                const priority = priorityConfig[ticket.priority] || priorityConfig.MEDIUM;
                const PriorityIcon = priority.icon;
                const type = typeConfig[ticket.type] || typeConfig.SUPPORT_NEED;

                return (
                  <Link key={ticket.id} href={`/dashboard/tickets/${ticket.id}`} className="w-full">
                    <div className="group bg-white/50 backdrop-blur-sm rounded-2xl p-5 sm:p-6 border-2 border-white/60 hover:border-[#8a9df0]/30 hover:bg-white/70 transition-all shadow-md hover:shadow-xl hover:-translate-y-0.5 w-full">
                      <div className="flex items-start justify-between gap-4 w-full">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-3 flex-wrap">
                            <span className="text-xs font-mono font-bold text-[#8a9df0] bg-[#8a9df0]/10 px-2.5 py-1 rounded-lg shrink-0">
                              #{ticket.ticketNumber}
                            </span>
                            <Badge className={`${type.className} border-0 text-xs font-medium`}>
                              {ticket.type.replace(/_/g, " ")}
                            </Badge>
                            <div className="flex items-center gap-1">
                              <PriorityIcon size={14} className={priority.className} />
                              <span className="text-xs text-slate-500">{ticket.priority}</span>
                            </div>
                          </div>
                          
                          <p className="font-semibold text-slate-800 mb-3 group-hover:text-[#8a9df0] transition-colors text-base truncate">
                            {ticket.title}
                          </p>
                          
                          <div className="flex items-center gap-4 flex-wrap">
                            <span className="text-xs text-slate-400 flex items-center gap-1.5">
                              <Clock size={12} />
                              {new Date(ticket.createdAt).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })}
                            </span>
                            
                            {ticket.requester && (
                              <span className="text-xs text-slate-400 flex items-center gap-1.5">
                                <User size={12} />
                                {ticket.requester.firstName} {ticket.requester.lastName}
                              </span>
                            )}
                            
                            {ticket.assignee && (
                              <span className="text-xs text-[#8a9df0] flex items-center gap-1.5 bg-[#8a9df0]/5 px-2 py-1 rounded-full">
                                <User size={12} />
                                {ticket.assignee.firstName} {ticket.assignee.lastName}
                              </span>
                            )}

                            {ticket.project && (
                              <span className="text-xs text-slate-400 flex items-center gap-1.5">
                                <FolderKanban size={12} />
                                {ticket.project.name}
                              </span>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex flex-col items-end gap-3 shrink-0">
                          <Badge className={`${status.className} border px-3 py-1.5 gap-1.5 text-xs font-medium shadow-sm`}>
                            <StatusIcon size={13} />{status.label}
                          </Badge>
                          <ArrowRight size={14} className="text-slate-300 group-hover:text-[#8a9df0] group-hover:translate-x-1 transition-all" />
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
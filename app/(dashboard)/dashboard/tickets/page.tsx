"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supportTicketApi } from "@/services/support-ticket.service";
import { SupportTicket } from "@/types/support-ticket.types";
import { useUserStore } from "@/stores/useUserStore";
import { toast } from "sonner";
import { Plus, Ticket, Loader2 } from "lucide-react";

export default function TicketsPage() {
  const { user } = useUserStore();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchTickets(); }, []);

const fetchTickets = async () => {
  try {
    setLoading(true);
    const result: any = await supportTicketApi.getMy();
    setTickets(Array.isArray(result) ? result : result?.data || []);
  } catch {
    toast.error("Failed to load tickets");
  } finally {
    setLoading(false);
  }
};

  const getStatusBadge = (status: string) => {
    const config: Record<string, string> = {
      PENDING: "bg-yellow-100 text-yellow-700",
      ASSIGNED: "bg-blue-100 text-blue-700",
      ACCEPTED: "bg-purple-100 text-purple-700",
      IN_PROGRESS: "bg-orange-100 text-orange-700",
      DONE: "bg-green-100 text-green-700",
      CANCELLED: "bg-slate-100 text-slate-700",
    };
    return <Badge className={`${config[status] || config.PENDING} border-0 text-xs`}>{status}</Badge>;
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div><h2 className="text-2xl font-bold text-slate-800">Support Tickets</h2><p className="text-sm text-slate-500 mt-1">Track and manage support tickets.</p></div>
        {(user?.role === "SUPPORTER" || user?.role === "OWNER") && (
          <Link href="/dashboard/tickets/new">
            <Button className="bg-gradient-to-r from-[#8a9df0] to-[#F995E1] text-white rounded-xl shadow-lg"><Plus className="mr-2 h-4 w-4" />New Ticket</Button>
          </Link>
        )}
      </div>
      {loading ? <div className="flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" /></div>
      : tickets.length === 0 ? <div className="bg-white/40 rounded-3xl p-12 text-center"><Ticket className="h-16 w-16 text-[#8a9df0]/50 mx-auto mb-4" /><h3 className="text-lg font-semibold">No tickets found</h3></div>
      : (
        <div className="space-y-3">
          {tickets.map((ticket) => (
            <Link key={ticket.id} href={`/dashboard/tickets/${ticket.id}`}>
              <div className="bg-white/40 rounded-2xl p-4 border border-white/40 hover:border-[#8a9df0]/30 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-[#8a9df0] bg-[#8a9df0]/10 px-2 py-1 rounded-lg">#{ticket.ticketNumber}</span>
                    <div>
                      <p className="font-medium text-slate-800 text-sm">{ticket.title}</p>
                      <p className="text-xs text-slate-500">{ticket.type} • {new Date(ticket.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  {getStatusBadge(ticket.status)}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
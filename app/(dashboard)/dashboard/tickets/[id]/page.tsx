"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { supportTicketApi } from "@/services/support-ticket.service";
import { authApi } from "@/services/auth.service";
import { SupportTicket } from "@/types/support-ticket.types";
import { useUserStore } from "@/stores/useUserStore";
import { toast } from "sonner";
import { ArrowLeft, Calendar, User, Loader2, CheckCircle2, Clock, XCircle, PlayCircle, UserPlus, ChevronDown } from "lucide-react";

export default function TicketDetailPage() {
  const params = useParams();
  const router = useRouter();
  const ticketId = params.id as string;
  const { user } = useUserStore();
  const isOwner = user?.role === "OWNER";
  const isEmployee = user?.role === "EMPLOYEE";

  const [ticket, setTicket] = useState<SupportTicket | null>(null);
  const [loading, setLoading] = useState(true);
  const [employees, setEmployees] = useState<any[]>([]);
  const [showAssignDropdown, setShowAssignDropdown] = useState(false);
  const [resolution, setResolution] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const assignRef = useRef<HTMLDivElement>(null);

  useEffect(() => { fetchTicket(); if (isOwner) fetchEmployees(); }, [ticketId]);
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => { if (assignRef.current && !assignRef.current.contains(e.target as Node)) setShowAssignDropdown(false); };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchTicket = async () => {
    try { setLoading(true); setTicket(await supportTicketApi.getById(ticketId)); }
    catch { toast.error("Failed to load"); router.push("/dashboard/tickets"); }
    finally { setLoading(false); }
  };

  const fetchEmployees = async () => {
    try { setEmployees(await authApi.getAllUsers()); } catch {}
  };

  const handleAssign = async (assigneeId: string) => {
    try { await supportTicketApi.assign(ticketId, { assigneeId }); toast.success("Assigned"); setShowAssignDropdown(false); fetchTicket(); }
    catch (error: any) { toast.error(error.response?.data?.message || "Failed"); }
  };

  const handleAction = async (action: "accept" | "start" | "cancel") => {
    try {
      setSubmitting(true);
      if (action === "accept") await supportTicketApi.accept(ticketId);
      else if (action === "start") await supportTicketApi.start(ticketId);
      else if (action === "cancel") await supportTicketApi.cancel(ticketId);
      toast.success(`${action} successful`);
      fetchTicket();
    } catch (error: any) { toast.error(error.response?.data?.message || "Failed"); }
    finally { setSubmitting(false); }
  };

  const handleComplete = async () => {
    if (!resolution.trim()) return toast.error("Resolution required");
    try { setSubmitting(true); await supportTicketApi.complete(ticketId, { resolution }); toast.success("Completed"); fetchTicket(); }
    catch (error: any) { toast.error(error.response?.data?.message || "Failed"); }
    finally { setSubmitting(false); }
  };

  if (loading) return <div className="flex items-center justify-center h-full"><Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" /></div>;
  if (!ticket) return null;

  const getStatusBadge = (status: string) => {
    const config: Record<string, string> = {
      PENDING: "bg-yellow-100 text-yellow-700", ASSIGNED: "bg-blue-100 text-blue-700", ACCEPTED: "bg-purple-100 text-purple-700",
      IN_PROGRESS: "bg-orange-100 text-orange-700", DONE: "bg-green-100 text-green-700", CANCELLED: "bg-slate-100 text-slate-700",
    };
    return <Badge className={`${config[status] || config.PENDING} border-0`}>{status}</Badge>;
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto space-y-6">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-slate-600 hover:text-[#8a9df0] group"><ArrowLeft size={20} /><span>Back</span></button>
          <div className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-3xl p-6 sm:p-8 shadow-xl">
            <div className="flex items-start justify-between mb-6">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-xs font-mono text-[#8a9df0] bg-[#8a9df0]/10 px-3 py-1.5 rounded-xl">#{ticket.ticketNumber}</span>
                  {getStatusBadge(ticket.status)}
                </div>
                <h2 className="text-2xl font-bold text-slate-800">{ticket.title}</h2>
                <div className="flex items-center gap-3 mt-2 text-sm text-slate-500">
                  <span>Type: {ticket.type}</span> • <span>Priority: {ticket.priority}</span>
                  <Calendar size={14} />{new Date(ticket.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>

            <div className="space-y-4 mb-6">
              <div><label className="text-sm font-semibold text-slate-700 block mb-1">Description</label><div className="bg-white/50 rounded-2xl p-4 border"><p className="text-slate-700 whitespace-pre-wrap">{ticket.description || "No description"}</p></div></div>
              {ticket.requester && <div><label className="text-sm font-semibold text-slate-700 block mb-1">Requester</label><div className="flex items-center gap-2"><User size={14} className="text-slate-400" /><span>{ticket.requester.firstName} {ticket.requester.lastName}</span></div></div>}
              {ticket.assignee && <div><label className="text-sm font-semibold text-slate-700 block mb-1">Assignee</label><div className="flex items-center gap-2"><User size={14} className="text-slate-400" /><span>{ticket.assignee.firstName} {ticket.assignee.lastName}</span></div></div>}
              {ticket.resolution && <div><label className="text-sm font-semibold text-slate-700 block mb-1">Resolution</label><div className="bg-white/50 rounded-2xl p-4 border"><p className="text-slate-700">{ticket.resolution}</p></div></div>}
            </div>

            <div className="flex gap-2 flex-wrap border-t border-border pt-5">
              {isOwner && ticket.status === "PENDING" && (
                <div className="relative" ref={assignRef}>
                  <Button variant="outline" onClick={() => setShowAssignDropdown(!showAssignDropdown)} className="rounded-xl border-blue-300 text-blue-600"><UserPlus size={16} className="mr-2" />Assign<ChevronDown size={14} className="ml-1" /></Button>
                  {showAssignDropdown && (
                    <div className="absolute z-20 mt-1 bg-card rounded-2xl border border-border shadow-xl max-h-48 overflow-y-auto min-w-[220px]">
                      {employees.filter(e => e.role === "EMPLOYEE").map((emp) => (
                        <button key={emp.id} onClick={() => handleAssign(emp.id)} className="w-full text-left px-4 py-3 text-sm hover:bg-primary/10 border-b border-border last:border-0">
                          <div className="flex items-center gap-2"><User size={14} /><span>{emp.firstName} {emp.lastName}</span></div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
              {isEmployee && ticket.assigneeId === user?.id && ticket.status === "ASSIGNED" && <Button onClick={() => handleAction("accept")} disabled={submitting} className="rounded-xl bg-blue-500 hover:bg-blue-600 text-white"><CheckCircle2 size={16} className="mr-2" />Accept</Button>}
              {isEmployee && ticket.assigneeId === user?.id && ticket.status === "ACCEPTED" && <Button onClick={() => handleAction("start")} disabled={submitting} className="rounded-xl bg-orange-500 hover:bg-orange-600 text-white"><PlayCircle size={16} className="mr-2" />Start</Button>}
              {isEmployee && ticket.assigneeId === user?.id && (ticket.status === "IN_PROGRESS" || ticket.status === "ACCEPTED") && (
                <div className="flex gap-2 items-end w-full">
                  <Textarea value={resolution} onChange={(e) => setResolution(e.target.value)} placeholder="Resolution..." className="bg-white/50 border-border rounded-xl min-h-[60px] flex-1" />
                  <Button onClick={handleComplete} disabled={submitting} className="rounded-xl bg-green-500 hover:bg-green-600 text-white"><CheckCircle2 size={16} className="mr-2" />Complete</Button>
                </div>
              )}
              {(ticket.status === "PENDING" || ticket.status === "ASSIGNED") && <Button variant="outline" onClick={() => handleAction("cancel")} disabled={submitting} className="rounded-xl border-red-300 text-red-600"><XCircle size={16} className="mr-2" />Cancel</Button>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
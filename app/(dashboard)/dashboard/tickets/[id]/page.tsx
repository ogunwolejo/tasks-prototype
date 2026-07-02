"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/axios";
import { supportTicketApi } from "@/services/support-ticket.service";
import { projectApi } from "@/services/project.service";
import { SupportTicket } from "@/types/support-ticket.types";
import { useUserStore } from "@/stores/useUserStore";
import { getImageUrl } from "@/lib/helpers";
import { toast } from "sonner";
import { 
  ArrowLeft, Calendar, User, Loader2, CheckCircle2, Clock, 
  XCircle, PlayCircle, UserPlus, ChevronDown, Ticket, Flag,
  FolderKanban, AlertCircle, Mail, Shield, MessageCircle,
  Paperclip, FileText, Image as ImageIcon, ExternalLink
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

const priorityConfig: Record<string, { icon: any; color: string; label: string }> = {
  LOW: { icon: Flag, color: "text-slate-500", label: "Low" },
  MEDIUM: { icon: Flag, color: "text-blue-500", label: "Medium" },
  HIGH: { icon: Flag, color: "text-orange-500", label: "High" },
  URGENT: { icon: AlertCircle, color: "text-red-500", label: "Urgent" },
};

const isImageFile = (path: string): boolean => {
  const ext = path.split('.').pop()?.toLowerCase();
  return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext || '');
};

export default function TicketDetailPage() {
  const params = useParams();
  const router = useRouter();
  const ticketId = params.id as string;
  const { user } = useUserStore();
  const isOwner = user?.role === "OWNER";
  const isEmployee = user?.role === "EMPLOYEE";
  const isSupporter = user?.role === "SUPPORTER";
  

  const [ticket, setTicket] = useState<SupportTicket | null>(null);
  const [loading, setLoading] = useState(true);
  const [projectMembers, setProjectMembers] = useState<any[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [showAssignDropdown, setShowAssignDropdown] = useState(false);
  const [resolution, setResolution] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const assignRef = useRef<HTMLDivElement>(null);

  const [notes, setNotes] = useState<any[]>([]);
  const [newNote, setNewNote] = useState("");
  const [sendingNote, setSendingNote] = useState(false);

  useEffect(() => { fetchTicket(); }, [ticketId]);
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => { 
      if (assignRef.current && !assignRef.current.contains(e.target as Node)) {
        setShowAssignDropdown(false); 
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchNotes = async () => {
    try {
      const res = await api.get(`/support-tickets/${ticketId}/notes`);
      setNotes(res.data);
    } catch {}
  };

  const fetchTicket = async () => {
    try { 
      setLoading(true); 
      const data = await supportTicketApi.getById(ticketId);
      setTicket(data);
      if (data.projectId) {
        fetchProjectMembers(data.projectId);
      }
      fetchNotes();
    }
    catch { toast.error("Failed to load ticket"); router.push("/dashboard/tickets"); }
    finally { setLoading(false); }
  };

  const fetchProjectMembers = async (projectId: string) => {
    try {
      setLoadingMembers(true);
      const members = await projectApi.getMembers(projectId);
      setProjectMembers(members.filter((m: any) => m.user.role === "EMPLOYEE"));
    } catch {} 
    finally { setLoadingMembers(false); }
  };

  const handleAssign = async (assigneeId: string) => {
    try { 
      await supportTicketApi.assign(ticketId, { assigneeId }); 
      toast.success("Ticket assigned successfully"); 
      setShowAssignDropdown(false); 
      fetchTicket(); 
    }
    catch (error: any) { toast.error(error.response?.data?.message || "Failed to assign"); }
  };

  const handleAction = async (action: "accept" | "start" | "cancel") => {
    try {
      setSubmitting(true);
      if (action === "accept") await supportTicketApi.accept(ticketId);
      else if (action === "start") await supportTicketApi.start(ticketId);
      else if (action === "cancel") await supportTicketApi.cancel(ticketId);
      toast.success(`Ticket ${action}ed successfully`);
      fetchTicket();
    } catch (error: any) { toast.error(error.response?.data?.message || "Failed"); }
    finally { setSubmitting(false); }
  };

  const handleComplete = async () => {
    if (!resolution.trim()) return toast.error("Resolution is required");
    try { 
      setSubmitting(true); 
      await supportTicketApi.complete(ticketId, { resolution }); 
      toast.success("Ticket completed"); 
      fetchTicket(); 
    }
    catch (error: any) { toast.error(error.response?.data?.message || "Failed"); }
    finally { setSubmitting(false); }
  };

  const handleSendNote = async () => {
    if (!newNote.trim()) return;
    try {
      setSendingNote(true);
      await api.post(`/support-tickets/${ticketId}/notes`, { message: newNote });
      setNewNote("");
      fetchNotes();
      toast.success("Note added");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed");
    } finally { setSendingNote(false); }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-full w-full">
      <Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" />
    </div>
  );
  
  if (!ticket) return null;

  const status = statusConfig[ticket.status] || statusConfig.PENDING;
  const StatusIcon = status.icon;
  const priority = priorityConfig[ticket.priority] || priorityConfig.MEDIUM;
  const PriorityIcon = priority.icon;

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] w-full">
        <div className="w-full space-y-6">
          
          <button 
            onClick={() => router.push("/dashboard/tickets")} 
            className="flex items-center gap-2 text-slate-500 hover:text-[#8a9df0] transition-colors group"
          >
            <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
            <span className="text-sm">Back to Tickets</span>
          </button>

          <div className="bg-white/50 backdrop-blur-xl border border-white/60 rounded-3xl p-6 sm:p-8 shadow-xl w-full">
            
            <div className="pb-6 mb-6 border-b border-slate-100 w-full">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 w-full">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-xs font-mono font-bold text-[#8a9df0] bg-[#8a9df0]/10 px-3 py-1.5 rounded-xl">
                    #{ticket.ticketNumber}
                  </span>
                  <Badge className={`${status.className} border px-3 py-1.5 gap-1.5 text-xs font-medium`}>
                    <StatusIcon size={13} />{status.label}
                  </Badge>
                  <div className="flex items-center gap-1.5">
                    <PriorityIcon size={16} className={priority.color} />
                    <span className="text-xs font-medium text-slate-600">{priority.label} Priority</span>
                  </div>
                </div>
              </div>
              
              <h2 className="text-2xl font-bold text-slate-800 mb-3 break-words">{ticket.title}</h2>
              
              <div className="flex items-center gap-4 flex-wrap text-sm text-slate-500">
                <span className="flex items-center gap-1.5">
                  <Calendar size={14} className="text-purple-400" />
                  {new Date(ticket.createdAt).toLocaleDateString("en-US", {
                    weekday: "short", month: "short", day: "numeric", year: "numeric",
                  })}
                </span>
                <Badge className="bg-slate-100 text-slate-600 border-0 text-xs">
                  {ticket.type.replace(/_/g, " ")}
                </Badge>
                {ticket.project && (
                  <span className="flex items-center gap-1.5 text-[#8a9df0]">
                    <FolderKanban size={14} />{ticket.project.name}
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 w-full">
              <div className="bg-white/40 rounded-2xl p-4 border border-white/50 w-full">
                <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
                  <Shield size={12} />Requester
                </div>
                <div className="flex items-center gap-3">
                  {ticket.requester?.profileImage ? (
                    <img src={getImageUrl(ticket.requester.profileImage)} alt="" className="w-10 h-10 rounded-xl object-cover ring-2 ring-white" />
                  ) : (
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#8a9df0]/20 to-[#F995E1]/20 flex items-center justify-center ring-2 ring-white">
                      <User size={18} className="text-[#8a9df0]" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-medium text-slate-700 text-sm truncate">{ticket.requester?.firstName} {ticket.requester?.lastName}</p>
                    <p className="text-xs text-slate-400 flex items-center gap-1 truncate"><Mail size={10} />{ticket.requester?.email}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white/40 rounded-2xl p-4 border border-white/50 w-full">
                <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
                  <User size={12} />Assignee
                </div>
                {ticket.assignee ? (
                  <div className="flex items-center gap-3">
                    {ticket.assignee.profileImage ? (
                      <img src={getImageUrl(ticket.assignee.profileImage)} alt="" className="w-10 h-10 rounded-xl object-cover ring-2 ring-white" />
                    ) : (
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center ring-2 ring-white">
                        <User size={18} className="text-blue-500" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-medium text-slate-700 text-sm truncate">{ticket.assignee.firstName} {ticket.assignee.lastName}</p>
                      <p className="text-xs text-slate-400 flex items-center gap-1 truncate"><Mail size={10} />{ticket.assignee.email}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-slate-400">Not assigned yet</p>
                )}
              </div>
            </div>

            <div className="mb-6 w-full">
              <h4 className="text-sm font-semibold text-slate-600 mb-2">Description</h4>
              <div className="bg-white/40 rounded-2xl p-5 border border-white/50 w-full">
                <p className="text-slate-700 whitespace-pre-wrap leading-relaxed text-sm break-words">
                  {ticket.description || "No description provided"}
                </p>
              </div>
            </div>

            {ticket.attachments && ticket.attachments.length > 0 && (
              <div className="mb-6 w-full">
                <h4 className="text-sm font-semibold text-slate-600 mb-2">Attachments</h4>
                <div className="flex flex-wrap gap-3">
                  {ticket.attachments.map((att, i) => (
                    <div key={i} className="relative group">
                      {isImageFile(att) ? (
                        <a href={getImageUrl(att)} target="_blank" rel="noopener noreferrer" className="block">
                          <img src={getImageUrl(att)} alt={`attachment-${i}`} className="w-24 h-24 rounded-xl object-cover border-2 border-white shadow-sm hover:shadow-md transition-all" />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 rounded-xl transition-all flex items-center justify-center">
                            <ExternalLink size={16} className="text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                        </a>
                      ) : (
                        <a href={getImageUrl(att)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 bg-white/60 border border-white/70 rounded-xl p-3 hover:bg-white/80 transition-all">
                          <FileText size={18} className="text-[#8a9df0]" />
                          <span className="text-xs text-slate-600 max-w-[120px] truncate">{att.split('/').pop()}</span>
                          <ExternalLink size={12} className="text-slate-400" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {ticket.resolution && (
              <div className="mb-6 w-full">
                <h4 className="text-sm font-semibold text-slate-600 mb-2">Resolution</h4>
                <div className="bg-green-50/50 rounded-2xl p-5 border border-green-200 w-full">
                  <p className="text-slate-700 whitespace-pre-wrap leading-relaxed text-sm break-words">{ticket.resolution}</p>
                </div>
              </div>
            )}

            {/* ACTION BUTTONS */}
            <div className="pt-5 border-t border-slate-100 w-full">
              <div className="flex gap-2 flex-wrap w-full">
                
                {/* Employee: Change Status */}
                {isEmployee && ticket.assigneeId === user?.id && 
                 (ticket.status === "ASSIGNED" || ticket.status === "ACCEPTED" || ticket.status === "IN_PROGRESS" || ticket.status === "DONE" || ticket.status === "REJECTED" || ticket.status === "CANCELLED") && (
                  <div className="w-full p-4 bg-gradient-to-r from-slate-50 to-white rounded-2xl border border-slate-100 mb-3">
                    <p className="text-xs font-semibold text-slate-500 mb-3">Change Status</p>
                    <div className="flex gap-2 flex-wrap">
                      {(["ASSIGNED", "ACCEPTED", "IN_PROGRESS", "DONE", "REJECTED", "CANCELLED"] as const).map(s => {
                        const cfg = statusConfig[s];
                        const Icon = cfg.icon;
                        const isActive = ticket.status === s;
                        return (
                          <Button
                            key={s}
                            variant={isActive ? "default" : "outline"}
                            size="sm"
                            disabled={submitting || isActive}
                            onClick={async () => {
                              try {
                                setSubmitting(true);
                                await supportTicketApi.updateStatus(ticketId, s);
                                toast.success(`Status changed to ${cfg.label}`);
                                fetchTicket();
                              } catch (error: any) {
                                toast.error(error.response?.data?.message || "Failed");
                              } finally {
                                setSubmitting(false);
                              }
                            }}
                            className={`rounded-xl h-9 text-xs gap-1.5 transition-all ${
                              isActive 
                                ? "bg-[#8a9df0] text-white shadow-md" 
                                : "border-slate-200 text-slate-600 hover:border-[#8a9df0]/40 hover:text-[#8a9df0]"
                            }`}
                          >
                            <Icon size={13} />{cfg.label}
                          </Button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Owner: Assign */}
                {isOwner && ticket.status === "PENDING" && (
                  <div className="relative" ref={assignRef}>
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        setShowAssignDropdown(!showAssignDropdown);
                        if (ticket.projectId && projectMembers.length === 0) fetchProjectMembers(ticket.projectId);
                      }}
                      disabled={submitting}
                      className="rounded-xl border-[#8a9df0]/40 text-[#8a9df0] hover:bg-[#8a9df0]/10 h-10 text-sm gap-2"
                    >
                      <UserPlus size={16} />Assign Employee
                      <ChevronDown size={14} className={`transition-transform ${showAssignDropdown ? "rotate-180" : ""}`} />
                    </Button>
                    
                    {showAssignDropdown && (
                      <div className="absolute z-30 mt-1 w-72 bg-white/95 backdrop-blur-xl rounded-2xl border border-white/70 shadow-2xl max-h-64 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                        <div className="p-2 border-b border-slate-100">
                          <p className="text-xs text-slate-400 px-2">{ticket.projectId ? "Project Members" : "All Employees"}</p>
                        </div>
                        {loadingMembers ? (
                          <div className="p-4 text-center"><Loader2 className="h-4 w-4 animate-spin text-[#8a9df0] mx-auto" /></div>
                        ) : projectMembers.length === 0 ? (
                          <p className="text-center text-sm text-slate-400 py-4">No members found</p>
                        ) : (
                          projectMembers.map((member: any) => (
                            <button key={member.userId} onClick={() => handleAssign(member.userId)} className="w-full text-left px-4 py-3 text-sm hover:bg-[#8a9df0]/10 border-b border-slate-100 last:border-0 transition-colors">
                              <div className="flex items-center gap-3">
                                {member.user.profileImage ? (
                                  <img src={getImageUrl(member.user.profileImage)} alt="" className="w-8 h-8 rounded-lg object-cover" />
                                ) : (
                                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#8a9df0]/20 to-[#F995E1]/20 flex items-center justify-center">
                                    <User size={14} className="text-[#8a9df0]" />
                                  </div>
                                )}
                                <div className="flex-1 min-w-0">
                                  <p className="font-medium text-slate-700 truncate">{member.user.firstName} {member.user.lastName}</p>
                                  <p className="text-xs text-slate-400 truncate">{member.user.email}</p>
                                </div>
                              </div>
                            </button>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Employee: Accept */}
                {isEmployee && ticket.assigneeId === user?.id && ticket.status === "ASSIGNED" && (
                  <Button onClick={() => handleAction("accept")} disabled={submitting} className="rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 text-white h-10 text-sm gap-2 shadow-md hover:shadow-lg transition-all">
                    <CheckCircle2 size={16} />Accept Ticket
                  </Button>
                )}
                
                {/* Employee: Start */}
                {isEmployee && ticket.assigneeId === user?.id && ticket.status === "ACCEPTED" && (
                  <Button onClick={() => handleAction("start")} disabled={submitting} className="rounded-xl bg-gradient-to-r from-orange-400 to-orange-500 text-white h-10 text-sm gap-2 shadow-md hover:shadow-lg transition-all">
                    <PlayCircle size={16} />Start Working
                  </Button>
                )}
                
                {/* Employee: Complete */}
                {isEmployee && ticket.assigneeId === user?.id && (ticket.status === "IN_PROGRESS" || ticket.status === "ACCEPTED") && (
                  <div className="flex flex-col sm:flex-row gap-3 w-full">
                    <Textarea value={resolution} onChange={(e) => setResolution(e.target.value)} placeholder="Describe the resolution..." className="bg-white/60 border border-white/70 rounded-xl min-h-[80px] resize-none text-sm flex-1" />
                    <Button onClick={handleComplete} disabled={submitting} className="rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 text-white h-10 text-sm gap-2 shadow-md hover:shadow-lg transition-all shrink-0">
                      <CheckCircle2 size={16} />Complete
                    </Button>
                  </div>
                )}

                {/* Cancel */}
                {(ticket.status === "PENDING" || ticket.status === "ASSIGNED") && (
                  <Button variant="outline" onClick={() => handleAction("cancel")} disabled={submitting} className="rounded-xl border-red-200 text-red-500 hover:bg-red-50 h-10 text-sm gap-2">
                    <XCircle size={16} />Cancel
                  </Button>
                )}
              </div>
            </div>

            {/* NOTES */}
            <div className="pt-5 border-t border-slate-100 mt-5 w-full">
              <h4 className="text-sm font-semibold text-slate-600 mb-4 flex items-center gap-2">
                <MessageCircle size={14} className="text-[#8a9df0]" />Notes
                <Badge className="bg-[#8a9df0]/10 text-[#8a9df0] border-0 text-[10px]">{notes.length}</Badge>
              </h4>
              
              <div className="space-y-3 max-h-80 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] mb-4">
                {notes.length === 0 ? (
                  <p className="text-sm text-slate-400 text-center py-6">No notes yet. Start the conversation.</p>
                ) : (
                  notes.map((note) => (
                    <div key={note.id} className={`flex gap-3 ${note.user.role === 'SUPPORTER' ? 'flex-row' : 'flex-row-reverse'}`}>
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#8a9df0]/20 to-[#F995E1]/20 flex items-center justify-center shrink-0 overflow-hidden">
                        {note.user.profileImage ? (
                          <img src={getImageUrl(note.user.profileImage)} className="w-full h-full rounded-lg object-cover" alt="" />
                        ) : (
                          <User size={14} className="text-[#8a9df0]" />
                        )}
                      </div>
                      <div className={`flex-1 p-3 rounded-2xl text-sm ${
                        note.user.role === 'SUPPORTER' 
                          ? 'bg-[#8a9df0]/10 rounded-tl-none' 
                          : 'bg-[#F995E1]/10 rounded-tr-none'
                      }`}>
                        <div className="flex items-center justify-between mb-1 flex-wrap gap-1">
                          <span className="text-xs font-medium text-slate-500">
                            {note.user.firstName} {note.user.lastName}
                            <Badge className={`ml-2 text-[10px] border-0 ${
                              note.user.role === 'SUPPORTER' ? 'bg-[#8a9df0]/20 text-[#5a6fc0]' : 'bg-[#F995E1]/20 text-[#c73e8d]'
                            }`}>
                              {note.user.role}
                            </Badge>
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {new Date(note.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-slate-700 whitespace-pre-wrap break-words">{note.message}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
              
              {/* Note input */}
              <div className="flex gap-2 w-full">
                <Input
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Type your message..."
                    className="bg-white/60 border border-white/70 rounded-xl h-10 text-sm flex-1"
                    onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSendNote()}
                />
                <Button
                    onClick={handleSendNote}
                    disabled={sendingNote || !newNote.trim()}
                    className="bg-gradient-to-r from-[#8a9df0] to-[#F995E1] text-white rounded-xl h-10 text-sm gap-1.5 shadow-md hover:opacity-90 shrink-0"
                >
                    {sendingNote ? <Loader2 size={14} className="animate-spin" /> : <MessageCircle size={14} />}
                    Send
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
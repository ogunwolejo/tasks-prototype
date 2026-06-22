"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { supportTicketApi } from "@/services/support-ticket.service";
import { TicketType, TicketPriority } from "@/types/support-ticket.types";
import { toast } from "sonner";
import { ArrowLeft, Ticket, Loader2, Flag } from "lucide-react";

const TICKET_TYPES: TicketType[] = ["BUG_FIX", "FEATURE_REQUEST", "CHANGE_REQUEST", "REPORT_ISSUE", "SUPPORT_NEED"];
const PRIORITIES: TicketPriority[] = ["LOW", "MEDIUM", "HIGH", "URGENT"];

export default function NewTicketPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    type: "BUG_FIX" as TicketType,
    priority: "MEDIUM" as TicketPriority,
    projectId: "",
    dueDate: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return toast.error("Title is required");
    try {
      setSaving(true);
      await supportTicketApi.create({ ...formData, dueDate: formData.dueDate || undefined });
      toast.success("Ticket created");
      router.push("/dashboard/tickets");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed");
    } finally { setSaving(false); }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-slate-600 hover:text-[#8a9df0] group mb-6"><ArrowLeft size={20} /><span>Back</span></button>
          <div className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-3xl p-6 sm:p-8 shadow-xl">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-gradient-to-br from-purple-100 to-violet-100 rounded-2xl text-purple-500"><Ticket size={28} /></div>
              <div><h2 className="text-2xl font-bold text-slate-800">New Ticket</h2><p className="text-sm text-slate-500">Create a support ticket.</p></div>
            </div>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2"><label className="text-sm font-medium text-slate-700 ml-1">Title *</label><Input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="bg-white/50 border-border rounded-xl h-12" required disabled={saving} /></div>
              <div className="space-y-2"><label className="text-sm font-medium text-slate-700 ml-1">Description</label><Textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="bg-white/50 border-border rounded-xl min-h-[100px] resize-none" disabled={saving} /></div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 ml-1">Type</label>
                  <div className="flex flex-wrap gap-1">
                    {TICKET_TYPES.map((t) => (
                      <Badge key={t} onClick={() => setFormData({ ...formData, type: t })} className={`cursor-pointer border-0 text-xs ${formData.type === t ? "bg-primary/30 text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{t}</Badge>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 ml-1">Priority</label>
                  <div className="flex flex-wrap gap-1">
                    {PRIORITIES.map((p) => (
                      <Badge key={p} onClick={() => setFormData({ ...formData, priority: p })} className={`cursor-pointer border-0 text-xs flex items-center gap-1 ${formData.priority === p ? "bg-primary/30 text-primary-foreground" : "bg-muted text-muted-foreground"}`}><Flag size={10} />{p}</Badge>
                    ))}
                  </div>
                </div>
                <div className="space-y-2"><label className="text-sm font-medium text-slate-700 ml-1">Due Date</label><Input type="date" value={formData.dueDate} onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })} className="bg-white/50 border-border rounded-xl h-12" disabled={saving} /></div>
              </div>
              <div className="pt-4 flex gap-3 justify-end">
                <Button type="button" variant="ghost" onClick={() => router.back()} className="rounded-xl" disabled={saving}>Cancel</Button>
                <Button type="submit" disabled={saving} className="gradient-button text-primary-foreground rounded-xl px-8">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create Ticket"}</Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
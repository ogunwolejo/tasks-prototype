"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/axios";
import { projectApi } from "@/services/project.service";
import { Project } from "@/types/project.types";
import { TicketType, TicketPriority } from "@/types/support-ticket.types";
import { toast } from "sonner";
import { ArrowLeft, Ticket, Loader2, FolderKanban, ChevronDown, AlertCircle, Paperclip, FileText, X } from "lucide-react";
import { withRoleGuard } from "@/components/auth/withRoleGuard";

const inputCls = "bg-white/60 border border-white/70 rounded-xl h-11 text-sm shadow-sm hover:border-[#8a9df0]/30 focus-visible:ring-[#8a9df0]/30 focus-visible:border-[#8a9df0]/50 transition-all placeholder:text-slate-300";

const TICKET_TYPES: { value: TicketType; label: string; activeClass: string }[] = [
  { value: "BUG_FIX", label: "Bug Fix", activeClass: "bg-red-100 text-red-700 border-red-200" },
  { value: "FEATURE_REQUEST", label: "Feature", activeClass: "bg-[#8a9df0]/15 text-[#5a6fc0] border-[#8a9df0]/30" },
  { value: "CHANGE_REQUEST", label: "Change", activeClass: "bg-[#F995E1]/15 text-[#c73e8d] border-[#F995E1]/30" },
  { value: "REPORT_ISSUE", label: "Report", activeClass: "bg-emerald-100 text-emerald-700 border-emerald-200" },
  { value: "SUPPORT_NEED", label: "Support", activeClass: "bg-sky-100 text-sky-700 border-sky-200" },
];

const PRIORITIES: { value: TicketPriority; activeClass: string; label: string }[] = [
  { value: "LOW", activeClass: "bg-slate-100 text-slate-600 border-slate-200", label: "Low" },
  { value: "MEDIUM", activeClass: "bg-[#8a9df0]/15 text-[#5a6fc0] border-[#8a9df0]/30", label: "Medium" },
  { value: "HIGH", activeClass: "bg-[#F995E1]/15 text-[#c73e8d] border-[#F995E1]/30", label: "High" },
  { value: "URGENT", activeClass: "bg-red-100 text-red-700 border-red-200", label: "Urgent" },
];

function NewTicketPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [showProjectDropdown, setShowProjectDropdown] = useState(false);
  const [selectedProjectName, setSelectedProjectName] = useState("No project");
  const projectRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    type: "BUG_FIX" as TicketType,
    priority: "MEDIUM" as TicketPriority,
    projectId: "",
  });

  const [attachments, setAttachments] = useState<File[]>([]);

  useEffect(() => { fetchProjects(); }, []);
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (projectRef.current && !projectRef.current.contains(e.target as Node)) {
        setShowProjectDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  useEffect(() => {
    if (formData.projectId) {
      const p = projects.find(x => x.id === formData.projectId);
      setSelectedProjectName(p ? p.name : "No project");
    } else setSelectedProjectName("No project");
  }, [formData.projectId, projects]);

  const fetchProjects = async () => {
    try { 
      const res = await projectApi.getAll(1, 100); 
      setProjects(res.data.filter(p => p.status === "ACTIVE")); 
    } catch {}
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return toast.error("Title is required");
    try {
      setSaving(true);
      
      const formDataToSend = new FormData();
      formDataToSend.append("title", formData.title);
      formDataToSend.append("description", formData.description);
      formDataToSend.append("type", formData.type);
      formDataToSend.append("priority", formData.priority);
      if (formData.projectId) formDataToSend.append("projectId", formData.projectId);
      
      attachments.forEach((file) => {
        formDataToSend.append("attachments", file);
      });

      await api.post("/support-tickets", formDataToSend, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      
      toast.success("Ticket created successfully");
      router.push("/dashboard/tickets");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to create ticket");
    } finally { setSaving(false); }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] w-full">
        <div className="w-full space-y-6">
          
          <button 
            onClick={() => router.back()} 
            className="flex items-center gap-2 text-slate-500 hover:text-[#8a9df0] transition-colors group"
          >
            <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
            <span className="text-sm">Back to Tickets</span>
          </button>

          <div className="bg-white/50 backdrop-blur-xl border border-white/60 rounded-3xl p-6 sm:p-8 shadow-xl w-full">
            <div className="flex items-center gap-4 mb-8 w-full">
              <div className="p-3 bg-gradient-to-br from-[#8a9df0]/20 to-[#F995E1]/20 rounded-2xl text-[#8a9df0] shadow-sm shrink-0">
                <Ticket size={24} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-800">New Support Ticket</h2>
                <p className="text-sm text-slate-400">Create a new support ticket</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 w-full">
              <div className="space-y-1.5 w-full">
                <label className="text-xs font-medium text-slate-500 flex items-center gap-1.5 ml-0.5">
                  <Ticket size={12} className="text-[#8a9df0]" />
                  Title <span className="text-red-400">*</span>
                </label>
                <Input 
                  value={formData.title} 
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })} 
                  placeholder="Brief description of the issue"
                  className={inputCls + " w-full"}
                  required 
                  disabled={saving} 
                />
              </div>

              <div className="space-y-1.5 w-full">
                <label className="text-xs font-medium text-slate-500 flex items-center gap-1.5 ml-0.5">
                  <AlertCircle size={12} className="text-[#8a9df0]" />
                  Description
                </label>
                <Textarea 
                  value={formData.description} 
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })} 
                  placeholder="Detailed description of the issue..."
                  className="bg-white/60 border border-white/70 rounded-xl min-h-[120px] resize-none text-sm shadow-sm hover:border-[#8a9df0]/30 focus-visible:ring-[#8a9df0]/30 transition-all placeholder:text-slate-300 w-full"
                  disabled={saving} 
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-slate-500 ml-0.5">Type</label>
                  <div className="flex flex-wrap gap-1.5">
                    {TICKET_TYPES.map((t) => (
                      <button
                        key={t.value}
                        type="button"
                        onClick={() => setFormData({ ...formData, type: t.value })}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-all duration-200
                          ${formData.type === t.value
                            ? `${t.activeClass} shadow-sm`
                            : "bg-white/50 border-slate-200 text-slate-500 hover:bg-white/80 hover:border-[#8a9df0]/30"
                          }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-slate-500 ml-0.5">Priority</label>
                  <div className="flex flex-wrap gap-1.5">
                    {PRIORITIES.map((p) => (
                      <button
                        key={p.value}
                        type="button"
                        onClick={() => setFormData({ ...formData, priority: p.value })}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-all duration-200
                          ${formData.priority === p.value
                            ? `${p.activeClass} shadow-sm`
                            : "bg-white/50 border-slate-200 text-slate-500 hover:bg-white/80 hover:border-[#8a9df0]/30"
                          }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 w-full" ref={projectRef}>
                <label className="text-xs font-medium text-slate-500 flex items-center gap-1.5 ml-0.5">
                  <FolderKanban size={12} className="text-[#8a9df0]" />
                  Project
                </label>
                <div className="relative w-full">
                  <button
                    type="button"
                    onClick={() => setShowProjectDropdown(!showProjectDropdown)}
                    disabled={saving}
                    className="w-full h-11 bg-white/60 border border-white/70 rounded-xl px-4 flex items-center justify-between text-sm text-slate-700 hover:border-[#8a9df0]/30 hover:bg-white/80 transition-all shadow-sm"
                  >
                    <span className={!formData.projectId ? "text-slate-400" : "font-medium"}>
                      {selectedProjectName}
                    </span>
                    <ChevronDown size={14} className={`text-slate-400 transition-transform ${showProjectDropdown ? "rotate-180" : ""}`} />
                  </button>
                  {showProjectDropdown && (
                    <div className="absolute z-20 mt-1 w-full bg-white/95 backdrop-blur-xl rounded-2xl border border-white/70 shadow-xl max-h-48 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                      <button
                        type="button"
                        onClick={() => { setFormData({ ...formData, projectId: "" }); setShowProjectDropdown(false); }}
                        className="w-full text-left px-4 py-2.5 text-sm hover:bg-[#8a9df0]/10 border-b border-slate-100 text-slate-400"
                      >
                        No project
                      </button>
                      {projects.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => { setFormData({ ...formData, projectId: p.id }); setShowProjectDropdown(false); }}
                          className="w-full text-left px-4 py-2.5 text-sm hover:bg-[#8a9df0]/10 border-b border-slate-100 last:border-0 text-slate-700 font-medium"
                        >
                          <div className="flex items-center gap-2">
                            <FolderKanban size={14} className="text-[#8a9df0]" />
                            {p.name}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2 w-full">
                <label className="text-xs font-medium text-slate-500 ml-0.5">Attachments</label>
                <div className="flex items-center gap-3 flex-wrap">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={saving}
                    className="rounded-xl border-dashed border-[#8a9df0]/40 text-[#8a9df0] hover:bg-[#8a9df0]/5 h-10 text-sm gap-2 transition-all"
                  >
                    <Paperclip size={14} />Add Files
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*,.pdf,.doc,.docx,.txt,.zip,.rar"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files) {
                        setAttachments(prev => [...prev, ...Array.from(e.target.files!)]);
                      }
                    }}
                  />
                  {attachments.length > 0 && (
                    <span className="text-xs text-slate-400">
                      {attachments.length} file(s) selected
                    </span>
                  )}
                </div>
                {attachments.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {attachments.map((file, i) => (
                      <Badge 
                        key={i} 
                        className="bg-white/60 border border-slate-200 text-slate-600 gap-1.5 pl-2 pr-1 py-1.5 text-xs font-normal"
                      >
                        <FileText size={12} className="text-[#8a9df0]" />
                        <span className="max-w-[150px] truncate">{file.name}</span>
                        <span className="text-slate-400 shrink-0">({formatFileSize(file.size)})</span>
                        <button 
                          type="button"
                          onClick={() => removeAttachment(i)} 
                          className="ml-1 p-0.5 hover:bg-red-50 hover:text-red-500 rounded-md transition-colors"
                        >
                          <X size={12} />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-4 flex gap-3 justify-end w-full">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => router.back()}
                  className="rounded-xl h-10 text-sm"
                  disabled={saving}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={saving}
                  className="bg-gradient-to-r from-[#8a9df0] to-[#F995E1] text-white rounded-xl h-10 text-sm gap-2 shadow-md hover:opacity-90 transition-all hover:shadow-lg"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Ticket className="h-4 w-4" />}
                  Create Ticket
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default withRoleGuard(NewTicketPage, {
  allowedRoles: ["OWNER", "SUPPORTER"],
});
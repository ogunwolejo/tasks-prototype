"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { dailyTaskApi } from "@/services/daily-task.service";
import { projectApi } from "@/services/project.service";
import { useUserStore } from "@/stores/useUserStore";
import { Project } from "@/types/project.types";
import { toast } from "sonner";
import { DayPicker } from "react-day-picker";
import { format } from "date-fns";
import "react-day-picker/dist/style.css";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Loader2,
  Upload,
  File,
  Image,
  Video,
  X,
  Paperclip,
  FolderKanban,
  Calendar,
} from "lucide-react";

export default function NewDailyTaskPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const projectIdParam = searchParams.get("projectId");
  const { user: currentUser } = useUserStore();

  useEffect(() => {
    if (currentUser?.role === "OWNER") {
      router.replace("/dashboard/daily-tasks/assign");
    }
  }, [currentUser]);

  const [saving, setSaving] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [demoFiles, setDemoFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const projectDropdownRef = useRef<HTMLDivElement>(null);
  const datePickerRef = useRef<HTMLDivElement>(null);
  const [showProjectDropdown, setShowProjectDropdown] = useState(false);
  const [selectedProjectName, setSelectedProjectName] = useState("No project");
  const [showDatePicker, setShowDatePicker] = useState(false);

  const [formData, setFormData] = useState({
    taskDate: new Date().toISOString().split("T")[0],
    taskNumber: 1,
    title: "",
    description: "",
    filesChanged: [""],
    commits: [""],
    result: "",
    howToTest: "",
    projectId: projectIdParam || "",
    issue: "",
    issueStatus: "OPEN" as "OPEN" | "RESOLVED" | "BLOCKED",
  });

  const selectedDate = new Date(formData.taskDate + "T00:00:00");

  useEffect(() => { fetchProjects(); }, []);
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (projectDropdownRef.current && !projectDropdownRef.current.contains(e.target as Node)) setShowProjectDropdown(false);
      if (datePickerRef.current && !datePickerRef.current.contains(e.target as Node)) setShowDatePicker(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  useEffect(() => {
    if (formData.projectId) {
      const project = projects.find(p => p.id === formData.projectId);
      setSelectedProjectName(project ? project.name : "No project");
    } else setSelectedProjectName("No project");
  }, [formData.projectId, projects]);

  const fetchProjects = async () => {
    try { const res = await projectApi.getAll(1, 100); setProjects(res.data.filter((p) => p.status === "ACTIVE")); } catch {}
  };

  const getFileIcon = (file: File) => {
    if (file.type.startsWith("image/")) return <Image size={16} />;
    if (file.type.startsWith("video/")) return <Video size={16} />;
    return <File size={16} />;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return toast.error("Task title is required");
    if (!formData.description.trim()) return toast.error("Description is required");
    if (!formData.result.trim()) return toast.error("Result is required");
    try {
      setSaving(true);
      await dailyTaskApi.create({
        ...formData,
        filesChanged: formData.filesChanged.filter((f) => f.trim()),
        commits: formData.commits.filter((c) => c.trim()),
        projectId: formData.projectId || undefined,
        issue: formData.issue.trim() || undefined,
      }, demoFiles.length > 0 ? demoFiles : undefined);
      toast.success("Task created successfully");
      router.push("/dashboard/daily-tasks");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to create task");
    } finally { setSaving(false); }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-slate-600 hover:text-[#8a9df0] transition-colors group mb-6">
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" /><span>Back</span>
          </button>
          <div className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-3xl p-6 sm:p-8 shadow-xl shadow-[#8a9df0]/5">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-gradient-to-br from-[#8a9df0]/20 to-[#E3D7FF]/20 rounded-2xl text-[#8a9df0]"><Plus size={28} /></div>
              <div><h2 className="text-2xl font-bold text-slate-800">New Daily Task</h2><p className="text-sm text-slate-500">Create a new task for today.</p></div>
            </div>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-2" ref={datePickerRef}>
                  <label className="text-sm font-medium text-slate-700 ml-1">Date *</label>
                  <div className="relative">
                    <button type="button" onClick={() => setShowDatePicker(!showDatePicker)} disabled={saving} className="w-full h-12 bg-white/50 border border-border rounded-xl px-4 flex items-center justify-between text-foreground outline-none focus:ring-2 focus:ring-ring focus:border-primary disabled:opacity-50 transition-all text-sm">
                      <div className="flex items-center gap-2"><Calendar size={16} className="text-primary" /><span>{format(selectedDate, "EEEE, MMMM d, yyyy")}</span></div>
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className={`transition-transform duration-200 ${showDatePicker ? "rotate-180" : ""}`}><path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary"/></svg>
                    </button>
                    {showDatePicker && (
                      <div className="absolute z-30 mt-2 left-0">
                        <div className="glass-card rounded-2xl shadow-2xl p-4 rdp-glass-wrapper">
                          <style jsx global>{`.rdp-glass-wrapper{--rdp-accent-color:hsl(257,100%,92%);--rdp-background-color:hsl(257,100%,92%)}.rdp-glass-wrapper .rdp-root{--rdp-font-family:var(--font-sans,'Fredoka',sans-serif)}.rdp-glass-wrapper .rdp-month_caption{color:hsl(222,47%,31%);font-weight:600}.rdp-glass-wrapper .rdp-weekday{color:hsl(215,16%,47%);font-size:.75rem;font-weight:500}.rdp-glass-wrapper .rdp-day{color:hsl(222,47%,31%);border-radius:.75rem;transition:all .2s}.rdp-glass-wrapper .rdp-day:hover{background:hsla(257,100%,92%,.3)}.rdp-glass-wrapper .rdp-selected{background:linear-gradient(135deg,hsl(257,100%,92%),hsl(243,73%,91%))!important;color:hsl(257,40%,30%)!important;font-weight:700!important}.rdp-glass-wrapper .rdp-today{background:hsla(308,71%,89%,.4)!important;color:hsl(308,40%,30%)!important;font-weight:600!important}.rdp-glass-wrapper .rdp-chevron{fill:hsl(257,100%,75%)}.rdp-glass-wrapper .rdp-day_button{border-radius:.75rem!important;border:none!important}.rdp-glass-wrapper .rdp-outside{opacity:.3}`}</style>
                          <DayPicker mode="single" selected={selectedDate} onSelect={(date) => { if (date) { setFormData({ ...formData, taskDate: format(date, "yyyy-MM-dd") }); setShowDatePicker(false); } }} />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 ml-1">Task Number *</label>
                  <Input type="number" min={1} max={20} value={formData.taskNumber} onChange={(e) => setFormData({ ...formData, taskNumber: parseInt(e.target.value) })} className="bg-white/50 border-border rounded-xl h-12" required disabled={saving} />
                </div>
                <div className="space-y-2" ref={projectDropdownRef}>
                  <label className="text-sm font-medium text-slate-700 ml-1">Project</label>
                  <div className="relative">
                    <button type="button" onClick={() => setShowProjectDropdown(!showProjectDropdown)} disabled={saving} className="w-full h-12 bg-white/50 border border-border rounded-xl px-4 flex items-center justify-between text-foreground outline-none focus:ring-2 focus:ring-ring focus:border-primary disabled:opacity-50 transition-all text-sm">
                      <span className={!formData.projectId ? "text-muted-foreground" : "text-foreground"}>{selectedProjectName}</span>
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className={`transition-transform duration-200 ${showProjectDropdown ? "rotate-180" : ""}`}><path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary"/></svg>
                    </button>
                    {showProjectDropdown && (
                      <div className="absolute z-20 mt-1 w-full bg-card rounded-2xl border border-border shadow-xl max-h-48 overflow-y-auto">
                        <button type="button" onClick={() => { setFormData({ ...formData, projectId: "" }); setShowProjectDropdown(false); }} className={`w-full text-left px-4 py-3 text-sm hover:bg-primary/10 transition-colors border-b border-border ${!formData.projectId ? "bg-primary/20 text-primary-foreground font-medium" : "text-muted-foreground"}`}><div className="flex items-center gap-3"><div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center"><FolderKanban size={14} className="text-primary-foreground" /></div><span>No project</span></div></button>
                        {projects.map((p) => (
                          <button key={p.id} type="button" onClick={() => { setFormData({ ...formData, projectId: p.id }); setShowProjectDropdown(false); }} className={`w-full text-left px-4 py-3 text-sm hover:bg-primary/10 transition-colors border-b border-border last:border-0 ${formData.projectId === p.id ? "bg-primary/20 text-primary-foreground font-medium" : "text-muted-foreground"}`}><div className="flex items-center gap-3"><div className={`w-8 h-8 rounded-lg flex items-center justify-center ${formData.projectId === p.id ? "bg-primary/30" : "bg-primary/10"}`}><FolderKanban size={14} className={formData.projectId === p.id ? "text-primary-foreground" : "text-muted-foreground"} /></div><span>{p.name}</span></div></button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="space-y-2"><label className="text-sm font-medium text-slate-700 ml-1">Title *</label><Input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="e.g., Implement Google OAuth" className="bg-white/50 border-border rounded-xl h-12" required disabled={saving} /></div>
              <div className="space-y-2"><label className="text-sm font-medium text-slate-700 ml-1">Description *</label><Textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Detailed description..." className="bg-white/50 border-border rounded-xl min-h-[100px] resize-none" required disabled={saving} /></div>
              
              <div className="space-y-2"><label className="text-sm font-medium text-slate-700 ml-1">Files Changed</label>
                {formData.filesChanged.map((file, index) => (
                  <div key={index} className="flex gap-2"><Input value={file} onChange={(e) => { const arr = [...formData.filesChanged]; arr[index] = e.target.value; setFormData({ ...formData, filesChanged: arr }); }} placeholder="src/auth/strategy.ts" className="bg-white/50 border-border rounded-xl h-12 flex-1" disabled={saving} /><Button type="button" variant="ghost" size="icon" onClick={() => { const arr = formData.filesChanged.filter((_, i) => i !== index); setFormData({ ...formData, filesChanged: arr.length ? arr : [""] }); }} className="text-muted-foreground hover:text-destructive rounded-xl" disabled={saving}><Trash2 size={16} /></Button></div>
                ))}<Button type="button" variant="ghost" onClick={() => setFormData({ ...formData, filesChanged: [...formData.filesChanged, ""] })} className="text-primary rounded-xl" disabled={saving}><Plus size={16} className="mr-1" /> Add file</Button>
              </div>
              <div className="space-y-2"><label className="text-sm font-medium text-slate-700 ml-1">Commits</label>
                {formData.commits.map((commit, index) => (
                  <div key={index} className="flex gap-2"><Input value={commit} onChange={(e) => { const arr = [...formData.commits]; arr[index] = e.target.value; setFormData({ ...formData, commits: arr }); }} placeholder="feat: added feature" className="bg-white/50 border-border rounded-xl h-12 flex-1" disabled={saving} /><Button type="button" variant="ghost" size="icon" onClick={() => { const arr = formData.commits.filter((_, i) => i !== index); setFormData({ ...formData, commits: arr.length ? arr : [""] }); }} className="text-muted-foreground hover:text-destructive rounded-xl" disabled={saving}><Trash2 size={16} /></Button></div>
                ))}<Button type="button" variant="ghost" onClick={() => setFormData({ ...formData, commits: [...formData.commits, ""] })} className="text-primary rounded-xl" disabled={saving}><Plus size={16} className="mr-1" /> Add commit</Button>
              </div>
              
              <div className="space-y-2"><label className="text-sm font-medium text-slate-700 ml-1">Demo Files (Images, Videos, PDFs)</label>
                <div className="border-2 border-dashed border-border rounded-2xl p-6 text-center bg-muted/30">
                  <Paperclip size={24} className="text-primary/50 mx-auto mb-2" /><p className="text-sm text-muted-foreground mb-3">Click to upload demo files</p>
                  <input ref={fileInputRef} type="file" multiple accept="image/*,video/*,.pdf,.zip,.txt,.json" onChange={(e) => { const files = e.target.files; if (!files) return; const newFiles = Array.from(files); if (demoFiles.length + newFiles.length > 10) return toast.error("Maximum 10 demo files"); const oversized = newFiles.find((f) => f.size > 50 * 1024 * 1024); if (oversized) return toast.error(`File too large: ${oversized.name}`); setDemoFiles([...demoFiles, ...newFiles]); if (fileInputRef.current) fileInputRef.current.value = ""; }} className="hidden" />
                  <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()} className="rounded-xl border-primary text-primary" disabled={saving}><Upload size={16} className="mr-2" /> Select Files</Button>
                  <p className="text-xs text-muted-foreground mt-2">Max 10 files, 50MB each</p>
                </div>
                {demoFiles.length > 0 && (
                  <div className="space-y-1.5 mt-3">
                    {demoFiles.map((file, index) => (
                      <div key={index} className="flex items-center justify-between bg-card/40 rounded-xl px-3 py-2 border border-border"><div className="flex items-center gap-2 text-sm text-foreground">{getFileIcon(file)}<span className="truncate max-w-[300px]">{file.name}</span><span className="text-xs text-muted-foreground">({(file.size / 1024 / 1024).toFixed(1)} MB)</span></div><button onClick={() => setDemoFiles(demoFiles.filter((_, i) => i !== index))} className="text-muted-foreground hover:text-destructive" disabled={saving}><X size={16} /></button></div>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="space-y-2"><label className="text-sm font-medium text-slate-700 ml-1">Result *</label><Textarea value={formData.result} onChange={(e) => setFormData({ ...formData, result: e.target.value })} placeholder="What was the outcome?" className="bg-white/50 border-border rounded-xl min-h-[80px] resize-none" required disabled={saving} /></div>
              <div className="space-y-2"><label className="text-sm font-medium text-slate-700 ml-1">How to Test</label><Textarea value={formData.howToTest} onChange={(e) => setFormData({ ...formData, howToTest: e.target.value })} placeholder="1. Run the app\n2. Test endpoint" className="bg-white/50 border-border rounded-xl min-h-[80px] resize-none" disabled={saving} /></div>
              
              <div className="border-t border-border pt-5">
                <div className="flex items-center gap-2.5 mb-3"><div className="p-1.5 bg-destructive/10 rounded-lg text-destructive"><Trash2 size={16} /></div><h3 className="font-semibold text-foreground text-sm">Issue / Bug (Optional)</h3></div>
                <div className="space-y-3">
                  <Textarea value={formData.issue} onChange={(e) => setFormData({ ...formData, issue: e.target.value })} placeholder="Describe any issue or bug encountered..." className="bg-white/50 border-border rounded-xl min-h-[80px] resize-none" disabled={saving} />
                  <div className="flex gap-2">
                    {(["OPEN", "RESOLVED", "BLOCKED"] as const).map((s) => (
                      <Badge key={s} onClick={() => setFormData({ ...formData, issueStatus: s })} className={`cursor-pointer border-0 ${formData.issueStatus === s ? s === "OPEN" ? "bg-destructive/10 text-destructive" : s === "RESOLVED" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700" : "bg-muted text-muted-foreground"}`}>{s}</Badge>
                    ))}
                  </div>
                </div>
              </div>
              <div className="pt-4 flex gap-3 justify-end">
                <Button type="button" variant="ghost" onClick={() => router.back()} className="rounded-xl text-muted-foreground hover:bg-muted" disabled={saving}>Cancel</Button>
                <Button type="submit" disabled={saving} className="gradient-button text-primary-foreground rounded-xl px-8 shadow-md shadow-primary/20">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create Task"}</Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
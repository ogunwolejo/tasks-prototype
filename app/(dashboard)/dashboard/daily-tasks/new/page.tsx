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
  ArrowLeft, Plus, Trash2, Loader2, Upload, File, Image, Video, X,
  Paperclip, FolderKanban, Calendar,
  AlertCircle,
} from "lucide-react";

const inputCls = "bg-white/60 border border-white/70 rounded-xl h-11 text-sm shadow-sm hover:border-[#8a9df0]/30 focus-visible:ring-[#8a9df0]/30 focus-visible:border-[#8a9df0]/50 transition-all placeholder:text-slate-300 w-full";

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
    if (!formData.projectId) return toast.error("Please select a project"); 
    try {
      setSaving(true);
      await dailyTaskApi.create({
        taskDate: formData.taskDate,
        taskNumber: 1,
        title: formData.title,
        description: formData.description,
        filesChanged: formData.filesChanged.filter((f) => f.trim()),
        commits: formData.commits.filter((c) => c.trim()),
        result: formData.result,
        howToTest: formData.howToTest,
        projectId: formData.projectId || undefined,
        issue: formData.issue.trim() || undefined,
        issueStatus: formData.issueStatus,
      }, demoFiles.length > 0 ? demoFiles : undefined);
      toast.success("Task created successfully");
      router.push("/dashboard/daily-tasks");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to create task");
    } finally { setSaving(false); }
  };

  return (
    <div className="w-full h-full overflow-y-auto hide-scrollbar [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-4 space-y-6 mx-auto">
        
        <button onClick={() => router.back()} className="flex items-center gap-2 text-slate-500 hover:text-[#8a9df0] transition-colors group w-fit">
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm">Back to Tasks</span>
        </button>

        <div className="w-full bg-white/50 backdrop-blur-xl border border-white/60 rounded-3xl p-4 sm:p-6 lg:p-8 shadow-xl">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-8">
            <div className="p-3 bg-gradient-to-br from-[#8a9df0]/20 to-[#F995E1]/20 rounded-2xl text-[#8a9df0] shadow-sm">
              <Plus size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800">New Daily Task</h2>
              <p className="text-sm text-slate-400">Create a new task for today</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 w-full">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
              <div className="space-y-1.5 w-full relative" ref={datePickerRef}>
                <label className="text-xs font-medium text-slate-500 ml-0.5">Date</label>
                <div className="relative w-full">
                  <button type="button" onClick={() => setShowDatePicker(!showDatePicker)} disabled={saving}
                    className="w-full h-11 bg-white/60 border border-white/70 rounded-xl px-4 flex items-center justify-between text-sm text-slate-700 hover:border-[#8a9df0]/30 transition-all shadow-sm">
                    <div className="flex items-center gap-2 min-w-0"><Calendar size={16} className="text-[#8a9df0] shrink-0" /><span className="truncate">{format(selectedDate, "EEEE, MMMM d, yyyy")}</span></div>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className={`transition-transform duration-200 flex-shrink-0 ${showDatePicker ? "rotate-180" : ""}`}><path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[#8a9df0]"/></svg>
                  </button>
                  {showDatePicker && (
                    <div className="absolute z-50 mt-2 left-1/2 -translate-x-1/2 sm:left-0 sm:translate-x-0 w-[calc(100vw-2rem)] sm:w-auto max-w-[320px] sm:max-w-none">
                      <div className="bg-white rounded-2xl shadow-2xl p-3 sm:p-4 border border-white/80 rdp-glass-wrapper overflow-x-auto hide-scrollbar [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] flex justify-center">
                        <style jsx global>{`
                          .rdp-glass-wrapper { --rdp-accent-color: hsl(257, 100%, 92%); --rdp-background-color: hsl(257, 100%, 92%); }
                          .rdp-glass-wrapper .rdp-root { --rdp-font-family: var(--font-sans, 'Fredoka', sans-serif); --rdp-cell-size: 2.5rem; }
                          @media (max-width: 640px) { .rdp-glass-wrapper .rdp-root { --rdp-cell-size: 2.1rem; font-size: 0.875rem; } }
                          .rdp-glass-wrapper .rdp-month_caption { color: hsl(222, 47%, 31%); font-weight: 600; }
                          .rdp-glass-wrapper .rdp-weekday { color: hsl(215, 16%, 47%); font-size: 0.75rem; font-weight: 500; }
                          .rdp-glass-wrapper .rdp-day { color: hsl(222, 47%, 31%); border-radius: 0.75rem; transition: all 0.2s; }
                          .rdp-glass-wrapper .rdp-day:hover { background: hsla(257, 100%, 92%, 0.3); }
                          .rdp-glass-wrapper .rdp-selected { background: linear-gradient(135deg, hsl(257, 100%, 92%), hsl(243, 73%, 91%)) !important; color: hsl(257, 40%, 30%) !important; font-weight: 700 !important; }
                          .rdp-glass-wrapper .rdp-today { background: hsla(308, 71%, 89%, 0.4) !important; color: hsl(308, 40%, 30%) !important; font-weight: 600 !important; }
                          .rdp-glass-wrapper .rdp-chevron { fill: hsl(257, 100%, 75%); }
                          .rdp-glass-wrapper .rdp-day_button { border-radius: 0.75rem !important; border: none !important; }
                          .rdp-glass-wrapper .rdp-outside { opacity: 0.3; }
                        `}</style>
                        <DayPicker mode="single" selected={selectedDate} onSelect={(date) => { if (date) { setFormData({ ...formData, taskDate: format(date, "yyyy-MM-dd") }); setShowDatePicker(false); } }} />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-1.5 w-full" ref={projectDropdownRef}>
                <label className="text-xs font-medium text-slate-500 ml-0.5">
                         Project <span className="text-red-400">*</span>
                         </label>
                <div className="relative w-full">
                  <button type="button" onClick={() => setShowProjectDropdown(!showProjectDropdown)} disabled={saving}
                    className="w-full h-11 bg-white/60 border border-white/70 rounded-xl px-4 flex items-center justify-between text-sm text-slate-700 hover:border-[#8a9df0]/30 transition-all shadow-sm">
                    <span className={!formData.projectId ? "text-slate-400 truncate" : "font-medium truncate"}>{selectedProjectName}</span>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className={`transition-transform duration-200 flex-shrink-0 ${showProjectDropdown ? "rotate-180" : ""}`}><path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[#8a9df0]"/></svg>
                  </button>
                  {showProjectDropdown && (
                    <div className="absolute z-20 mt-1 w-full bg-white/95 backdrop-blur-xl rounded-2xl border border-white/70 shadow-xl max-h-48 overflow-y-auto hide-scrollbar [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                      <button type="button" onClick={() => { setFormData({ ...formData, projectId: "" }); setShowProjectDropdown(false); }}
                        className="w-full text-left px-4 py-2.5 text-sm hover:bg-[#8a9df0]/10 border-b border-slate-100 text-slate-400">No project</button>
                      {projects.map((p) => (
                        <button key={p.id} type="button" onClick={() => { setFormData({ ...formData, projectId: p.id }); setShowProjectDropdown(false); }}
                          className="w-full text-left px-4 py-2.5 text-sm hover:bg-[#8a9df0]/10 border-b border-slate-100 last:border-0 text-slate-700 font-medium break-words">
                          {p.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-1.5 w-full">
              <label className="text-xs font-medium text-slate-500 ml-0.5">Title <span className="text-red-400">*</span></label>
              <Input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Implement Google OAuth" className={inputCls} required disabled={saving} />
            </div>

            <div className="space-y-1.5 w-full">
              <label className="text-xs font-medium text-slate-500 ml-0.5">Description <span className="text-red-400">*</span></label>
              <Textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Detailed description..."
                className="w-full bg-white/60 border border-white/70 rounded-xl min-h-[120px] resize-y text-sm shadow-sm hover:border-[#8a9df0]/30 focus-visible:ring-[#8a9df0]/30 transition-all placeholder:text-slate-300"
                required disabled={saving} />
            </div>
            
            <div className="space-y-2 w-full">
              <label className="text-xs font-medium text-slate-500 ml-0.5">Files Changed</label>
              {formData.filesChanged.map((file, index) => (
                <div key={index} className="flex gap-2 w-full">
                  <Input value={file} onChange={(e) => { const arr = [...formData.filesChanged]; arr[index] = e.target.value; setFormData({ ...formData, filesChanged: arr }); }}
                    placeholder="src/auth/strategy.ts" className={`${inputCls} flex-1 min-w-0`} disabled={saving} />
                  <Button type="button" variant="ghost" size="icon" onClick={() => { const arr = formData.filesChanged.filter((_, i) => i !== index); setFormData({ ...formData, filesChanged: arr.length ? arr : [""] }); }}
                    className="text-slate-400 hover:text-red-500 rounded-xl flex-shrink-0" disabled={saving}><Trash2 size={16} /></Button>
                </div>
              ))}
              <Button type="button" variant="ghost" onClick={() => setFormData({ ...formData, filesChanged: [...formData.filesChanged, ""] })}
                className="text-[#8a9df0] rounded-xl text-sm" disabled={saving}><Plus size={16} className="mr-1" />Add file</Button>
            </div>

            <div className="space-y-2 w-full">
              <label className="text-xs font-medium text-slate-500 ml-0.5">Commits</label>
              {formData.commits.map((commit, index) => (
                <div key={index} className="flex gap-2 w-full">
                  <Input value={commit} onChange={(e) => { const arr = [...formData.commits]; arr[index] = e.target.value; setFormData({ ...formData, commits: arr }); }}
                    placeholder="feat: added feature" className={`${inputCls} flex-1 min-w-0`} disabled={saving} />
                  <Button type="button" variant="ghost" size="icon" onClick={() => { const arr = formData.commits.filter((_, i) => i !== index); setFormData({ ...formData, commits: arr.length ? arr : [""] }); }}
                    className="text-slate-400 hover:text-red-500 rounded-xl flex-shrink-0" disabled={saving}><Trash2 size={16} /></Button>
                </div>
              ))}
              <Button type="button" variant="ghost" onClick={() => setFormData({ ...formData, commits: [...formData.commits, ""] })}
                className="text-[#8a9df0] rounded-xl text-sm" disabled={saving}><Plus size={16} className="mr-1" />Add commit</Button>
            </div>
            
            <div className="space-y-2 w-full">
              <label className="text-xs font-medium text-slate-500 ml-0.5">Demo Files (Images, Videos, PDFs)</label>
              <div className="w-full border-2 border-dashed border-[#8a9df0]/20 rounded-2xl p-6 text-center bg-white/40">
                <Paperclip size={24} className="text-[#8a9df0]/50 mx-auto mb-2" />
                <p className="text-sm text-slate-400 mb-3">Click to upload demo files</p>
                <input ref={fileInputRef} type="file" multiple accept="image/*,video/*,.pdf,.zip,.txt,.json"
                  onChange={(e) => { const files = e.target.files; if (!files) return; const newFiles = Array.from(files); if (demoFiles.length + newFiles.length > 10) return toast.error("Maximum 10 demo files"); const oversized = newFiles.find((f) => f.size > 50 * 1024 * 1024); if (oversized) return toast.error(`File too large: ${oversized.name}`); setDemoFiles([...demoFiles, ...newFiles]); if (fileInputRef.current) fileInputRef.current.value = ""; }}
                  className="hidden" />
                <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}
                  className="rounded-xl border-dashed border-[#8a9df0]/40 text-[#8a9df0] hover:bg-[#8a9df0]/5 h-10 text-sm gap-2" disabled={saving}>
                  <Upload size={14} />Select Files
                </Button>
                <p className="text-xs text-slate-400 mt-2">Max 10 files, 50MB each</p>
              </div>
              {demoFiles.length > 0 && (
                <div className="space-y-1.5 mt-3 w-full">
                  {demoFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between bg-white/40 rounded-xl px-3 py-2 border border-white/60 w-full">
                      <div className="flex items-center gap-2 text-sm text-slate-700 min-w-0">
                        <span className="flex-shrink-0">{getFileIcon(file)}</span>
                        <span className="truncate">{file.name}</span>
                        <span className="text-xs text-slate-400 flex-shrink-0">({(file.size / 1024 / 1024).toFixed(1)} MB)</span>
                      </div>
                      <button onClick={() => setDemoFiles(demoFiles.filter((_, i) => i !== index))} className="text-slate-400 hover:text-red-500 flex-shrink-0 ml-2" disabled={saving}><X size={16} /></button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div className="space-y-1.5 w-full">
              <label className="text-xs font-medium text-slate-500 ml-0.5">Result <span className="text-red-400">*</span></label>
              <Textarea value={formData.result} onChange={(e) => setFormData({ ...formData, result: e.target.value })}
                placeholder="What was the outcome?"
                className="w-full bg-white/60 border border-white/70 rounded-xl min-h-[100px] resize-y text-sm shadow-sm hover:border-[#8a9df0]/30 focus-visible:ring-[#8a9df0]/30 transition-all placeholder:text-slate-300"
                required disabled={saving} />
            </div>

            <div className="space-y-1.5 w-full">
              <label className="text-xs font-medium text-slate-500 ml-0.5">How to Test</label>
              <Textarea value={formData.howToTest} onChange={(e) => setFormData({ ...formData, howToTest: e.target.value })}
                placeholder="1. Run the app&#10;2. Test endpoint"
                className="w-full bg-white/60 border border-white/70 rounded-xl min-h-[80px] resize-y text-sm shadow-sm hover:border-[#8a9df0]/30 focus-visible:ring-[#8a9df0]/30 transition-all placeholder:text-slate-300"
                disabled={saving} />
            </div>
            
            <div className="border-t border-slate-100 pt-5 w-full">
              <div className="flex items-center gap-2.5 mb-3">
                <div className="p-1.5 bg-red-50 rounded-lg text-red-500"><AlertCircle size={16} /></div>
                <h3 className="font-semibold text-slate-700 text-sm">Issue / Bug (Optional)</h3>
              </div>
              <div className="space-y-3 w-full">
                <Textarea value={formData.issue} onChange={(e) => setFormData({ ...formData, issue: e.target.value })}
                  placeholder="Describe any issue or bug encountered..."
                  className="w-full bg-white/60 border border-white/70 rounded-xl min-h-[80px] resize-y text-sm shadow-sm hover:border-[#8a9df0]/30 focus-visible:ring-[#8a9df0]/30 transition-all placeholder:text-slate-300"
                  disabled={saving} />
                <div className="flex flex-wrap gap-2">
                  {(["OPEN", "RESOLVED", "BLOCKED"] as const).map((s) => (
                    <Badge key={s} onClick={() => setFormData({ ...formData, issueStatus: s })}
                      className={`cursor-pointer border text-xs py-1.5 px-3 transition-all ${
                        formData.issueStatus === s 
                          ? s === "OPEN" ? "bg-red-100 text-red-700 border-red-200" 
                          : s === "RESOLVED" ? "bg-green-100 text-green-700 border-green-200" 
                          : "bg-yellow-100 text-yellow-700 border-yellow-200"
                          : "bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100"
                      }`}>{s}</Badge>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row flex-wrap gap-3 sm:justify-end w-full">
              <Button type="button" variant="ghost" onClick={() => router.back()} className="rounded-xl h-10 text-sm w-full sm:w-auto" disabled={saving}>Cancel</Button>
              <Button type="submit" disabled={saving}
                className="bg-gradient-to-r from-[#8a9df0] to-[#F995E1] text-white rounded-xl h-10 text-sm gap-2 shadow-md hover:opacity-90 w-full sm:w-auto">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create Task"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

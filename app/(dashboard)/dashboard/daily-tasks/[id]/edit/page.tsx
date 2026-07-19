"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { dailyTaskApi } from "@/services/daily-task.service";
import { projectApi } from "@/services/project.service";
import { Project } from "@/types/project.types";
import { toast } from "sonner";
import { DayPicker } from "react-day-picker";
import { format } from "date-fns";
import "react-day-picker/dist/style.css";
import { ArrowLeft, Save, Plus, Trash2, Loader2, AlertCircle, Calendar, ChevronDown } from "lucide-react";

export default function EditDailyTaskPage() {
  const params = useParams();
  const router = useRouter();
  const taskId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const datePickerRef = useRef<HTMLDivElement>(null);
  const [selectedDates, setSelectedDates] = useState<Date[]>([]);

  const [formData, setFormData] = useState({
    taskDates: [""] as string[],
    title: "",
    description: "",
    filesChanged: [""],
    commits: [""],
    result: "",
    howToTest: "",
    projectId: "",
    issue: "",
    issueStatus: "OPEN" as "OPEN" | "RESOLVED" | "BLOCKED",
  });

  useEffect(() => {
    fetchTask();
    fetchProjects();
  }, [taskId]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (datePickerRef.current && !datePickerRef.current.contains(e.target as Node)) setShowDatePicker(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (selectedDates.length > 0) {
      setFormData(prev => ({
        ...prev,
        taskDates: selectedDates.map(d => format(d, "yyyy-MM-dd")),
      }));
    }
  }, [selectedDates]);

  const fetchTask = async () => {
    try {
      setLoading(true);
      const data = await dailyTaskApi.getById(taskId);
      const dates = data.taskDates?.length
        ? data.taskDates.map((d: string) => new Date(d))
        : [new Date()];
      setSelectedDates(dates);
      setFormData({
        taskDates: data.taskDates?.length ? data.taskDates : [new Date().toISOString().split("T")[0]],
        title: data.title,
        description: data.description,
        filesChanged: data.filesChanged.length ? data.filesChanged : [""],
        commits: data.commits.length ? data.commits : [""],
        result: data.result,
        howToTest: data.howToTest,
        projectId: data.projectId || "",
        issue: data.issue || "",
        issueStatus: data.issueStatus || "OPEN",
      });
    } catch (error: any) {
      toast.error("Failed to load task");
      router.push("/dashboard/daily-tasks");
    } finally {
      setLoading(false);
    }
  };

  const fetchProjects = async () => {
    try {
      const res = await projectApi.getAll(1, 100);
      setProjects(res.data.filter(p => p.status === "ACTIVE"));
    } catch {}
  };

  const handleArrayChange = (field: "filesChanged" | "commits", index: number, value: string) => {
    const newArray = [...formData[field]];
    newArray[index] = value;
    setFormData({ ...formData, [field]: newArray });
  };

  const addArrayItem = (field: "filesChanged" | "commits") => {
    setFormData({ ...formData, [field]: [...formData[field], ""] });
  };

  const removeArrayItem = (field: "filesChanged" | "commits", index: number) => {
    const newArray = formData[field].filter((_, i) => i !== index);
    setFormData({ ...formData, [field]: newArray.length ? newArray : [""] });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return toast.error("Task title is required");
    if (!formData.description.trim()) return toast.error("Description is required");
    if (!formData.result.trim()) return toast.error("Result is required");
    if (selectedDates.length === 0) return toast.error("Please select at least one date");

    try {
      setSaving(true);
      const payload = {
        ...formData,
        taskDates: selectedDates.map(d => format(d, "yyyy-MM-dd")),
        filesChanged: formData.filesChanged.filter(f => f.trim()),
        commits: formData.commits.filter(c => c.trim()),
        projectId: formData.projectId || undefined,
        issue: formData.issue.trim() || undefined,
      };
      await dailyTaskApi.update(taskId, payload);
      toast.success("Task updated successfully");
      router.push(`/dashboard/daily-tasks/${taskId}`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update task");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full w-full">
        <Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full">
      <div className="flex-1 overflow-y-auto w-full hide-scrollbar [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <div className="w-full space-y-6 px-4 sm:px-6 lg:px-8 py-4">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-slate-600 hover:text-[#8a9df0] transition-colors group mb-6 w-fit">
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            <span>Back</span>
          </button>

          <div className="w-full bg-white/50 backdrop-blur-xl border border-white/60 rounded-3xl p-6 sm:p-8 shadow-xl">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-gradient-to-br from-[#8a9df0]/20 to-[#F995E1]/20 rounded-2xl text-[#8a9df0] shadow-sm">
                <Save size={24} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-800">Edit Task</h2>
                <p className="text-sm text-slate-400">Update your daily task details.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 w-full">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                <div className="space-y-1.5 w-full relative" ref={datePickerRef}>
                  <label className="text-xs font-medium text-slate-500 ml-0.5">Task Dates <span className="text-red-400">*</span></label>
                  <div className="relative w-full">
                    <button 
                      type="button" 
                      onClick={() => setShowDatePicker(!showDatePicker)} 
                      disabled={saving}
                      className="w-full h-11 bg-white/60 border border-white/70 rounded-xl px-4 flex items-center justify-between text-sm text-slate-700 hover:border-[#8a9df0]/30 transition-all shadow-sm"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Calendar size={16} className="text-[#8a9df0] shrink-0" />
                        <span className="truncate">
                          {selectedDates.length === 0 
                            ? "Select dates" 
                            : selectedDates.length === 1 
                              ? format(selectedDates[0], "MMMM d, yyyy")
                              : `${selectedDates.length} days selected`}
                        </span>
                      </div>
                      <ChevronDown size={16} className={`transition-transform duration-200 flex-shrink-0 ${showDatePicker ? "rotate-180" : ""}`} />
                    </button>
                    {selectedDates.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {selectedDates
                          .sort((a, b) => a.getTime() - b.getTime())
                          .map((date, i) => (
                            <Badge key={i} className="bg-[#8a9df0]/10 text-[#8a9df0] border-0 text-xs gap-1">
                              {format(date, "MMM d")}
                              <button 
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedDates(prev => prev.filter((_, index) => index !== i));
                                }} 
                                className="hover:text-red-500 ml-0.5"
                              >
                                ×
                              </button>
                            </Badge>
                          ))}
                      </div>
                    )}
                    {showDatePicker && (
                      <div className="absolute z-50 mt-2 left-0 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl p-4 border border-white/80">
                        <style>{`
                          .rdp { --rdp-accent-color: #8a9df0; --rdp-background-color: #E3D7FF; }
                          .rdp-day_selected { background: linear-gradient(135deg, #8a9df0, #a78bfa) !important; color: white !important; }
                          .rdp-day { border-radius: 0.75rem; }
                          .rdp-day_button { border-radius: 0.75rem !important; border: none !important; }
                        `}</style>
                        <DayPicker 
                          mode="multiple" 
                          selected={selectedDates} 
                          onSelect={(dates) => setSelectedDates(dates || [])} 
                        />
                        <div className="flex justify-between pt-3 border-t border-slate-100 mt-3">
                          <button 
                            type="button" 
                            onClick={() => setShowDatePicker(false)} 
                            className="text-xs text-slate-400 hover:text-slate-600"
                          >
                            Done
                          </button>
                          <button 
                            type="button" 
                            onClick={() => { setSelectedDates([]); setShowDatePicker(false); }} 
                            className="text-xs text-red-400 hover:text-red-600"
                          >
                            Clear All
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5 w-full">
                  <label className="text-xs font-medium text-slate-500 ml-0.5">Project</label>
                  <select value={formData.projectId} onChange={(e) => setFormData({ ...formData, projectId: e.target.value })} className="w-full h-11 bg-white/60 border border-white/70 rounded-xl px-4 text-sm text-slate-700 outline-none" disabled={saving}>
                    <option value="">No project</option>
                    {projects.map((p) => (<option key={p.id} value={p.id}>{p.name}</option>))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5 w-full">
                <label className="text-xs font-medium text-slate-500 ml-0.5">Title <span className="text-red-400">*</span></label>
                <Input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="e.g., Implement Google OAuth" className="bg-white/60 border border-white/70 rounded-xl h-11 text-sm w-full" required disabled={saving} />
              </div>

              <div className="space-y-1.5 w-full">
                <label className="text-xs font-medium text-slate-500 ml-0.5">Description <span className="text-red-400">*</span></label>
                <Textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Detailed description..." className="bg-white/60 border border-white/70 rounded-xl min-h-[100px] resize-y text-sm w-full" required disabled={saving} />
              </div>

              <div className="space-y-2 w-full">
                <label className="text-xs font-medium text-slate-500 ml-0.5">Files Changed</label>
                {formData.filesChanged.map((file, index) => (
                  <div key={index} className="flex flex-col sm:flex-row gap-2 w-full">
                    <Input value={file} onChange={(e) => handleArrayChange("filesChanged", index, e.target.value)} placeholder="src/auth/strategy.ts" className="bg-white/60 border border-white/70 rounded-xl h-11 text-sm flex-1 w-full" disabled={saving} />
                    <Button type="button" variant="ghost" size="icon" onClick={() => removeArrayItem("filesChanged", index)} className="text-slate-400 hover:text-red-500 rounded-xl self-end sm:self-auto" disabled={saving}><Trash2 size={16} /></Button>
                  </div>
                ))}
                <Button type="button" variant="ghost" onClick={() => addArrayItem("filesChanged")} className="text-[#8a9cea] rounded-xl text-sm" disabled={saving}><Plus size={16} className="mr-1" />Add file</Button>
              </div>

              <div className="space-y-2 w-full">
                <label className="text-xs font-medium text-slate-500 ml-0.5">Commits</label>
                {formData.commits.map((commit, index) => (
                  <div key={index} className="flex flex-col sm:flex-row gap-2 w-full">
                    <Input value={commit} onChange={(e) => handleArrayChange("commits", index, e.target.value)} placeholder="feat: added feature" className="bg-white/60 border border-white/70 rounded-xl h-11 text-sm flex-1 w-full" disabled={saving} />
                    <Button type="button" variant="ghost" size="icon" onClick={() => removeArrayItem("commits", index)} className="text-slate-400 hover:text-red-500 rounded-xl self-end sm:self-auto" disabled={saving}><Trash2 size={16} /></Button>
                  </div>
                ))}
                <Button type="button" variant="ghost" onClick={() => addArrayItem("commits")} className="text-[#8a9df0] rounded-xl text-sm" disabled={saving}><Plus size={16} className="mr-1" />Add commit</Button>
              </div>

              <div className="space-y-1.5 w-full">
                <label className="text-xs font-medium text-slate-500 ml-0.5">Result <span className="text-red-400">*</span></label>
                <Textarea value={formData.result} onChange={(e) => setFormData({ ...formData, result: e.target.value })} placeholder="What was the outcome?" className="bg-white/60 border border-white/70 rounded-xl min-h-[80px] resize-y text-sm w-full" required disabled={saving} />
              </div>

              <div className="space-y-1.5 w-full">
                <label className="text-xs font-medium text-slate-500 ml-0.5">How to Test</label>
                <Textarea value={formData.howToTest} onChange={(e) => setFormData({ ...formData, howToTest: e.target.value })} placeholder="1. Run the app&#10;2. Test endpoint" className="bg-white/60 border border-white/70 rounded-xl min-h-[80px] resize-y text-sm w-full" disabled={saving} />
              </div>

              <div className="border-t border-slate-100 pt-5 w-full">
                <div className="flex items-center gap-2.5 mb-3">
                  <div className="p-1.5 bg-red-50 rounded-lg text-red-500">
                    <AlertCircle size={16} />
                  </div>
                  <h3 className="font-semibold text-slate-700 text-sm">Issue / Bug (Optional)</h3>
                </div>
                <div className="space-y-3 w-full">
                  <Textarea value={formData.issue} onChange={(e) => setFormData({ ...formData, issue: e.target.value })} placeholder="Describe any issue or bug encountered..." className="bg-white/60 border border-white/70 rounded-xl min-h-[80px] resize-y text-sm w-full" disabled={saving} />
                  <div className="flex flex-wrap gap-2 w-full">
                    {(["OPEN", "RESOLVED", "BLOCKED"] as const).map((s) => (
                      <Badge key={s} onClick={() => setFormData({ ...formData, issueStatus: s })} className={`cursor-pointer border text-xs py-1.5 px-3 transition-all ${formData.issueStatus === s ? s === "OPEN" ? "bg-red-100 text-red-700 border-red-200" : s === "RESOLVED" ? "bg-green-100 text-green-700 border-green-200" : "bg-yellow-100 text-yellow-700 border-yellow-200" : "bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100"}`}>{s}</Badge>
                    ))}
                  </div>
                </div>
              </div>
               
              <div className="pt-4 flex flex-col sm:flex-row gap-3 sm:justify-end w-full">
                <Button type="button" variant="ghost" onClick={() => router.back()} className="rounded-xl h-10 text-sm w-full sm:w-auto" disabled={saving}>Cancel</Button>
                <Button type="submit" disabled={saving} className="bg-gradient-to-r from-[#8a9df0] to-[#F995E1] text-white rounded-xl h-10 text-sm gap-2 shadow-md hover:opacity-90 w-full sm:w-auto">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save size={15} />}Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
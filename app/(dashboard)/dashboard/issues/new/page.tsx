"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { dailyIssueApi } from "@/services/daily-issue.service";
import { projectApi } from "@/services/project.service";
import { Project } from "@/types/project.types";
import { toast } from "sonner";
import { DayPicker } from "react-day-picker";
import { format } from "date-fns";
import "react-day-picker/dist/style.css";
import { ArrowLeft, Plus, Loader2, AlertCircle, FolderKanban, ChevronDown, MapPin, Zap, Lightbulb, Calendar } from "lucide-react";

const inputCls =
  "bg-white/60 border border-white/70 rounded-xl h-11 text-sm shadow-sm hover:border-[#8a9df0]/30 focus-visible:ring-[#8a9df0]/30 focus-visible:border-[#8a9df0]/50 transition-all placeholder:text-slate-300";

export default function NewIssuePage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [showProjectDropdown, setShowProjectDropdown] = useState(false);
  const [selectedProjectName, setSelectedProjectName] = useState("No project");
  const projectRef = useRef<HTMLDivElement>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const datePickerRef = useRef<HTMLDivElement>(null);
  const [selectedDates, setSelectedDates] = useState<Date[]>([new Date()]);

  const [formData, setFormData] = useState({
    issueDates: [new Date().toISOString().split("T")[0]],
    issue: "",
    location: "",
    impact: "",
    solution: "",
    status: "OPEN" as "OPEN" | "RESOLVED" | "BLOCKED",
    projectId: "",
  });

  useEffect(() => { fetchProjects(); }, []);
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (projectRef.current && !projectRef.current.contains(e.target as Node)) setShowProjectDropdown(false);
      if (datePickerRef.current && !datePickerRef.current.contains(e.target as Node)) setShowDatePicker(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      issueDates: selectedDates.map(d => format(d, "yyyy-MM-dd")),
    }));
  }, [selectedDates]);
  useEffect(() => {
    if (formData.projectId) {
      const p = projects.find(x => x.id === formData.projectId);
      setSelectedProjectName(p ? p.name : "No project");
    } else setSelectedProjectName("No project");
  }, [formData.projectId, projects]);

  const fetchProjects = async () => {
    try { const res = await projectApi.getAll(1, 100); setProjects(res.data.filter(p => p.status === "ACTIVE")); } catch {}
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.issue.trim()) return toast.error("Issue description is required");
    if (!formData.impact.trim()) return toast.error("Impact is required");
    if (!formData.solution.trim()) return toast.error("Solution is required");
    try {
      setSaving(true);
      await dailyIssueApi.create({
        ...formData,
        issueDates: selectedDates.map(d => format(d, "yyyy-MM-dd")),
        projectId: formData.projectId || undefined,
      });
      toast.success("Issue created successfully");
      router.push("/dashboard/issues");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to create issue");
    } finally { setSaving(false); }
  };

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] w-full">
        <div className="w-full">
          
          <button onClick={() => router.back()} className="flex items-center gap-2 text-slate-500 hover:text-[#8a9df0] transition-colors group mb-6">
            <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
            <span className="text-sm">Back to Issues</span>
          </button>

          <div className="bg-white/50 backdrop-blur-xl border border-white/60 rounded-3xl p-6 sm:p-8 shadow-xl w-full">
            <div className="flex items-center gap-4 mb-8 w-full">
              <div className="p-3 bg-gradient-to-br from-red-100 to-orange-100 rounded-2xl text-red-500 shadow-sm shrink-0">
                <AlertCircle size={24} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-800">New Issue</h2>
                <p className="text-sm text-slate-400">Report a new daily issue</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 w-full">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                <div className="space-y-1.5 w-full relative" ref={datePickerRef}>
                  <label className="text-xs font-medium text-slate-500 ml-0.5">Issue Dates <span className="text-red-400">*</span></label>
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
                              ? format(selectedDates[0], "MMM d, yyyy")
                              : `${selectedDates.length} days selected`}
                        </span>
                      </div>
                      <ChevronDown size={16} className={`transition-transform duration-200 flex-shrink-0 ${showDatePicker ? "rotate-180" : ""}`} />
                    </button>
                    {selectedDates.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {selectedDates.map((date, i) => (
                          <Badge key={i} className="bg-[#8a9df0]/10 text-[#8a9df0] border-0 text-xs gap-1">
                            {format(date, "MMM d")}
                            <button 
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedDates(selectedDates.filter((_, index) => index !== i));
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
                            Clear
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5 w-full" ref={projectRef}>
                  <label className="text-xs font-medium text-slate-500 flex items-center gap-1.5 ml-0.5">
                    <FolderKanban size={12} className="text-blue-400" />
                    Project
                  </label>
                  <div className="relative w-full">
                    <button
                      type="button"
                      onClick={() => setShowProjectDropdown(!showProjectDropdown)}
                      disabled={saving}
                      className="w-full h-11 bg-white/60 border border-white/70 rounded-xl px-4 flex items-center justify-between text-sm text-slate-700 hover:border-[#8a9df0]/30 transition-all"
                    >
                      <span className={!formData.projectId ? "text-slate-400" : ""}>
                        {selectedProjectName}
                      </span>
                      <ChevronDown size={14} className={`text-slate-400 transition-transform ${showProjectDropdown ? "rotate-180" : ""}`} />
                    </button>
                    {showProjectDropdown && (
                      <div className="absolute z-20 mt-1 w-full bg-white/95 backdrop-blur-xl rounded-2xl border border-white/70 shadow-xl max-h-48 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                        <button
                          type="button"
                          onClick={() => { setFormData({ ...formData, projectId: "" }); setShowProjectDropdown(false); }}
                          className="w-full text-left px-4 py-2.5 text-sm hover:bg-[#8a9df0]/10 border-b border-slate-100"
                        >
                          No project
                        </button>
                        {projects.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => { setFormData({ ...formData, projectId: p.id }); setShowProjectDropdown(false); }}
                            className="w-full text-left px-4 py-2.5 text-sm hover:bg-[#8a9df0]/10 border-b border-slate-100 last:border-0"
                          >
                            {p.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 w-full">
                <label className="text-xs font-medium text-slate-500 flex items-center gap-1.5 ml-0.5">
                  <AlertCircle size={12} className="text-red-400" />
                  Issue Description <span className="text-red-400">*</span>
                </label>
                <Textarea
                  value={formData.issue}
                  onChange={(e) => setFormData({ ...formData, issue: e.target.value })}
                  placeholder="Describe the issue..."
                  className="bg-white/60 border border-white/70 rounded-xl min-h-[80px] resize-none text-sm shadow-sm hover:border-[#8a9df0]/30 focus-visible:ring-[#8a9df0]/30 transition-all placeholder:text-slate-300 w-full"
                  required
                  disabled={saving}
                />
              </div>

              <div className="space-y-1.5 w-full">
                <label className="text-xs font-medium text-slate-500 flex items-center gap-1.5 ml-0.5">
                  <MapPin size={12} className="text-amber-400" />
                  Location
                </label>
                <Input
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g., src/auth/login.ts:42"
                  className={inputCls + " w-full"}
                  disabled={saving}
                />
              </div>

              <div className="space-y-1.5 w-full">
                <label className="text-xs font-medium text-slate-500 flex items-center gap-1.5 ml-0.5">
                  <Zap size={12} className="text-orange-400" />
                  Impact <span className="text-red-400">*</span>
                </label>
                <Textarea
                  value={formData.impact}
                  onChange={(e) => setFormData({ ...formData, impact: e.target.value })}
                  placeholder="What is the impact of this issue?"
                  className="bg-white/60 border border-white/70 rounded-xl min-h-[80px] resize-none text-sm shadow-sm hover:border-[#8a9df0]/30 focus-visible:ring-[#8a9df0]/30 transition-all placeholder:text-slate-300 w-full"
                  required
                  disabled={saving}
                />
              </div>

              <div className="space-y-1.5 w-full">
                <label className="text-xs font-medium text-slate-500 flex items-center gap-1.5 ml-0.5">
                  <Lightbulb size={12} className="text-green-400" />
                  Solution <span className="text-red-400">*</span>
                </label>
                <Textarea
                  value={formData.solution}
                  onChange={(e) => setFormData({ ...formData, solution: e.target.value })}
                  placeholder="How was it resolved?"
                  className="bg-white/60 border border-white/70 rounded-xl min-h-[80px] resize-none text-sm shadow-sm hover:border-[#8a9df0]/30 focus-visible:ring-[#8a9df0]/30 transition-all placeholder:text-slate-300 w-full"
                  required
                  disabled={saving}
                />
              </div>

              <div className="space-y-1.5 w-full">
                <label className="text-xs font-medium text-slate-500 ml-0.5">Status</label>
                <div className="flex gap-2 flex-wrap">
                  {(["OPEN", "RESOLVED", "BLOCKED"] as const).map((s) => {
                    const config = {
                      OPEN: "bg-red-100 text-red-700 border-red-200",
                      RESOLVED: "bg-green-100 text-green-700 border-green-200",
                      BLOCKED: "bg-yellow-100 text-yellow-700 border-yellow-200",
                    };
                    return (
                      <Badge
                        key={s}
                        onClick={() => setFormData({ ...formData, status: s })}
                        className={`cursor-pointer border px-3 py-1.5 text-xs font-medium transition-all ${
                          formData.status === s
                            ? `${config[s]} ring-2 ring-offset-1`
                            : "bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        {s}
                      </Badge>
                    );
                  })}
                </div>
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
                  className="bg-gradient-to-r from-[#8a9df0] to-[#F995E1] text-white rounded-xl h-10 text-sm gap-2 shadow-md hover:opacity-90"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                  Create Issue
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { dailyIssueApi } from "@/services/daily-issue.service";
import { projectApi } from "@/services/project.service";
import { DailyIssue } from "@/types/daily-issue.types";
import { Project } from "@/types/project.types";
import { toast } from "sonner";
import { DayPicker } from "react-day-picker";
import { format } from "date-fns";
import "react-day-picker/dist/style.css";
import {
  ArrowLeft, Loader2, AlertCircle, CheckCircle2, Ban, Save, Edit3,
  Trash2, MapPin, Zap, Lightbulb, FolderKanban, ChevronDown, Clock, Calendar,
} from "lucide-react";

const inputCls =
  "bg-white/60 border border-white/70 rounded-xl h-11 text-sm shadow-sm hover:border-[#8a9df0]/30 focus-visible:ring-[#8a9df0]/30 focus-visible:border-[#8a9df0]/50 transition-all placeholder:text-slate-300";

export default function IssueDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [issue, setIssue] = useState<DailyIssue | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [showProjectDropdown, setShowProjectDropdown] = useState(false);
  const projectRef = useRef<HTMLDivElement>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const datePickerRef = useRef<HTMLDivElement>(null);
  const [selectedDates, setSelectedDates] = useState<Date[]>([]);

  const [formData, setFormData] = useState({
    issueDates: [""] as string[],
    issue: "",
    location: "",
    impact: "",
    solution: "",
    status: "OPEN" as "OPEN" | "RESOLVED" | "BLOCKED",
    projectId: "",
  });

  const [selectedProjectName, setSelectedProjectName] = useState("No project");

  useEffect(() => { fetchIssue(); fetchProjects(); }, [id]);
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (projectRef.current && !projectRef.current.contains(e.target as Node)) {
        setShowProjectDropdown(false);
      }
      if (datePickerRef.current && !datePickerRef.current.contains(e.target as Node)) {
        setShowDatePicker(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  useEffect(() => {
    if (selectedDates.length > 0) {
      setFormData(prev => ({
        ...prev,
        issueDates: selectedDates.map(d => format(d, "yyyy-MM-dd")),
      }));
    }
  }, [selectedDates]);
  useEffect(() => {
    if (formData.projectId) {
      const p = projects.find(x => x.id === formData.projectId);
      setSelectedProjectName(p ? p.name : "No project");
    } else {
      setSelectedProjectName("No project");
    }
  }, [formData.projectId, projects]);

  const fetchIssue = async () => {
    try {
      setLoading(true);
      const data = await dailyIssueApi.getById(id);
      setIssue(data);
      const dates = data.issueDates?.length
        ? data.issueDates.map((d: string) => new Date(d))
        : [new Date()];
      setSelectedDates(dates);
      setFormData({
        issueDates: data.issueDates?.length ? data.issueDates : [new Date().toISOString().split("T")[0]],
        issue: data.issue,
        location: data.location || "",
        impact: data.impact,
        solution: data.solution,
        status: data.status,
        projectId: data.projectId || "",
      });
    } catch {
      toast.error("Failed to load issue");
      router.push("/dashboard/issues");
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

  const handleUpdate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!formData.issue.trim()) return toast.error("Issue description is required");
    if (!formData.impact.trim()) return toast.error("Impact is required");
    if (!formData.solution.trim()) return toast.error("Solution is required");

    try {
      setSaving(true);
      const updated = await dailyIssueApi.update(id, {
        ...formData,
        issueDates: selectedDates.map(d => format(d, "yyyy-MM-dd")),
        projectId: formData.projectId || undefined,
      });
      setIssue(updated);
      setEditMode(false);
      toast.success("Issue updated successfully");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update issue");
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (newStatus: "OPEN" | "RESOLVED" | "BLOCKED") => {
    try {
      setSaving(true);
      const updated = await dailyIssueApi.update(id, { status: newStatus });
      setIssue(updated);
      setFormData(prev => ({ ...prev, status: newStatus }));
      toast.success(`Status changed to ${newStatus}`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update status");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this issue?")) return;
    try {
      setDeleting(true);
      await dailyIssueApi.remove(id);
      toast.success("Issue deleted successfully");
      router.push("/dashboard/issues");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to delete issue");
    } finally {
      setDeleting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const config: Record<string, { icon: any; className: string; label: string }> = {
      OPEN: { icon: AlertCircle, className: "bg-red-100 text-red-700 border-red-200", label: "Open" },
      RESOLVED: { icon: CheckCircle2, className: "bg-green-100 text-green-700 border-green-200", label: "Resolved" },
      BLOCKED: { icon: Ban, className: "bg-yellow-100 text-yellow-700 border-yellow-200", label: "Blocked" },
    };
    const item = config[status] || config.OPEN;
    const Icon = item.icon;
    return (
      <Badge className={`${item.className} border px-2.5 py-1 gap-1.5 text-xs font-medium`}>
        <Icon size={13} />{item.label}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full w-full">
        <Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" />
      </div>
    );
  }

  if (!issue) return null;

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] w-full">
        <div className="w-full">
          
          <div className="flex mb-3 flex-col sm:flex-row justify-between items-start sm:items-center gap-4 w-full">
            <div className="flex items-center gap-3">
              <button
                onClick={() => router.push("/dashboard/issues")}
                className="p-2 hover:bg-white/60 rounded-xl transition-colors text-slate-500 hover:text-[#8a9df0]"
              >
                <ArrowLeft size={20} />
              </button>
              <div>
                <h2 className="text-2xl font-bold text-slate-800">
                  {editMode ? "Edit Issue" : "Issue Details"}
                </h2>
                <p className="text-sm text-slate-400 mt-0.5">
                  {editMode ? "Modify issue information" : "View and manage this issue"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {!editMode ? (
                <>
                  <Button
                    variant="outline"
                    onClick={() => setEditMode(true)}
                    className="rounded-xl border-[#8a9df0]/40 text-[#8a9df0] hover:bg-[#8a9df0]/10 h-10 text-sm gap-2"
                  >
                    <Edit3 size={15} />Edit
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleDelete}
                    disabled={deleting}
                    className="rounded-xl border-red-300 text-red-500 hover:bg-red-50 h-10 text-sm gap-2"
                  >
                    {deleting ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
                    Delete
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setEditMode(false);
                      if (issue) {
                        const dates = issue.issueDates?.length
                          ? issue.issueDates.map((d: string) => new Date(d))
                          : [new Date()];
                        setSelectedDates(dates);
                        setFormData({
                          issueDates: issue.issueDates?.length ? issue.issueDates : [new Date().toISOString().split("T")[0]],
                          issue: issue.issue,
                          location: issue.location || "",
                          impact: issue.impact,
                          solution: issue.solution,
                          status: issue.status,
                          projectId: issue.projectId || "",
                        });
                      }
                    }}
                    className="rounded-xl h-10 text-sm"
                    disabled={saving}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleUpdate}
                    disabled={saving}
                    className="bg-gradient-to-r from-[#8a9df0] to-[#F995E1] text-white rounded-xl h-10 text-sm gap-2 shadow-md hover:opacity-90"
                  >
                    {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                    Save Changes
                  </Button>
                </>
              )}
            </div>
          </div>

          <div className="bg-white/50 backdrop-blur-xl border border-white/60 rounded-3xl p-6 sm:p-8 shadow-xl w-full">
            
            <div className="pb-6 mb-6 border-b border-slate-100 w-full">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 w-full">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-gradient-to-br from-red-100 to-orange-100 rounded-xl text-red-500 shadow-sm shrink-0">
                    <AlertCircle size={20} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-700">Status</h3>
                    <div className="mt-1">{getStatusBadge(formData.status)}</div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs text-slate-400 mr-1">Change to:</span>
                  {(["OPEN", "RESOLVED", "BLOCKED"] as const).map((s) => {
                    const config = {
                      OPEN: { icon: AlertCircle, className: "bg-red-50 text-red-600 border-red-200 hover:bg-red-100" },
                      RESOLVED: { icon: CheckCircle2, className: "bg-green-50 text-green-600 border-green-200 hover:bg-green-100" },
                      BLOCKED: { icon: Ban, className: "bg-yellow-50 text-yellow-600 border-yellow-200 hover:bg-yellow-100" },
                    };
                    const item = config[s];
                    const Icon = item.icon;
                    return (
                      <Button
                        key={s}
                        variant="outline"
                        size="sm"
                        disabled={saving || formData.status === s}
                        onClick={() => handleStatusChange(s)}
                        className={`rounded-xl border h-8 text-xs gap-1.5 transition-all ${item.className} ${
                          formData.status === s ? "opacity-50 cursor-not-allowed ring-2 ring-offset-1" : ""
                        }`}
                      >
                        <Icon size={12} />{s}
                      </Button>
                    );
                  })}
                </div>
              </div>
            </div>

            {editMode ? (
              <form onSubmit={handleUpdate} className="space-y-5 w-full">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                  <div className="space-y-1.5 w-full relative" ref={datePickerRef}>
                    <label className="text-xs font-medium text-slate-500 ml-0.5">Issue Dates</label>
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
                              Clear All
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
                            onClick={() => {
                              setFormData({ ...formData, projectId: "" });
                              setShowProjectDropdown(false);
                            }}
                            className="w-full text-left px-4 py-2.5 text-sm hover:bg-[#8a9df0]/10 border-b border-slate-100"
                          >
                            No project
                          </button>
                          {projects.map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => {
                                setFormData({ ...formData, projectId: p.id });
                                setShowProjectDropdown(false);
                              }}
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
                    className="bg-white/60 border border-white/70 rounded-xl min-h-[100px] resize-none text-sm shadow-sm hover:border-[#8a9df0]/30 focus-visible:ring-[#8a9df0]/30 transition-all placeholder:text-slate-300 w-full"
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
                    className="bg-white/60 border border-white/70 rounded-xl min-h-[100px] resize-none text-sm shadow-sm hover:border-[#8a9df0]/30 focus-visible:ring-[#8a9df0]/30 transition-all placeholder:text-slate-300 w-full"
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
                    className="bg-white/60 border border-white/70 rounded-xl min-h-[100px] resize-none text-sm shadow-sm hover:border-[#8a9df0]/30 focus-visible:ring-[#8a9df0]/30 transition-all placeholder:text-slate-300 w-full"
                    required
                    disabled={saving}
                  />
                </div>
              </form>
            ) : (
              <div className="space-y-6 w-full">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                  <div className="bg-white/40 rounded-2xl p-4 border border-white/50 w-full">
                    <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                      <Clock size={12} />Created At
                    </div>
                    <p className="text-sm font-medium text-slate-700">
                      {issue?.createdAt ? new Date(issue.createdAt).toLocaleDateString("en-US", {
                        weekday: "short",
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      }) : "-"}
                    </p>
                  </div>
                  <div className="bg-white/40 rounded-2xl p-4 border border-white/50 w-full">
                    <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                      <FolderKanban size={12} />Project
                    </div>
                    <p className="text-sm font-medium text-slate-700">
                      {selectedProjectName !== "No project" ? selectedProjectName : "-"}
                    </p>
                  </div>
                </div>

                <div className="bg-white/40 rounded-2xl p-4 border border-white/50 w-full">
                  <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
                    <Calendar size={12} />Issue Dates
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {formData.issueDates?.map((date, i) => (
                      <Badge key={i} className="bg-[#8a9df0]/10 text-[#8a9df0] border-0 text-xs">
                        {new Date(date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="bg-white/40 rounded-2xl p-5 border border-white/50 w-full">
                  <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
                    <AlertCircle size={13} />Issue Description
                  </div>
                  <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed break-words">
                    {formData.issue || "-"}
                  </p>
                </div>

                {formData.location && (
                  <div className="bg-white/40 rounded-2xl p-5 border border-white/50 w-full">
                    <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
                      <MapPin size={13} />Location
                    </div>
                    <p className="text-sm text-slate-700 font-mono bg-slate-50 px-3 py-1.5 rounded-lg inline-block break-all">
                      {formData.location}
                    </p>
                  </div>
                )}

                <div className="bg-white/40 rounded-2xl p-5 border border-white/50 w-full">
                  <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
                    <Zap size={13} />Impact
                  </div>
                  <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed break-words">
                    {formData.impact || "-"}
                  </p>
                </div>

                <div className="bg-white/40 rounded-2xl p-5 border border-white/50 w-full">
                  <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
                    <Lightbulb size={13} />Solution
                  </div>
                  <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed break-words">
                    {formData.solution || "-"}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
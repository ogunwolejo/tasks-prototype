"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { dailyTaskApi } from "@/services/daily-task.service";
import { projectApi } from "@/services/project.service";
import { authApi, technicalRoleApi } from "@/services/auth.service";
import { useUserStore } from "@/stores/useUserStore";
import { Project, TechnicalRole } from "@/types/project.types";
import { toast } from "sonner";
import {
  ArrowLeft,
  Plus,
  Loader2,
  User,
  Tag,
  Flag,
  AlertCircle,
  ChevronDown,
  FolderKanban,
} from "lucide-react";

export default function AssignTaskPage() {
  const router = useRouter();
  const { user: currentUser } = useUserStore();
  const isOwner = currentUser?.role === "OWNER";

  useEffect(() => {
    if (currentUser && !isOwner) {
      router.replace("/dashboard/daily-tasks/new");
    }
  }, [currentUser]);

  const [saving, setSaving] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [technicalRoles, setTechnicalRoles] = useState<TechnicalRole[]>([]);

  const [showAssigneeDropdown, setShowAssigneeDropdown] = useState(false);
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [showProjectDropdown, setShowProjectDropdown] = useState(false);
  const [showPriorityDropdown, setShowPriorityDropdown] = useState(false);

  const [selectedAssignee, setSelectedAssignee] = useState<any>(null);
  const [selectedRole, setSelectedRole] = useState<TechnicalRole | null>(null);
  const [selectedProjectName, setSelectedProjectName] = useState("No project");
  const [selectedPriority, setSelectedPriority] = useState("MEDIUM");

  const assigneeRef = useRef<HTMLDivElement>(null);
  const roleRef = useRef<HTMLDivElement>(null);
  const projectRef = useRef<HTMLDivElement>(null);
  const priorityRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    issue: "",
    issueStatus: "OPEN" as "OPEN" | "RESOLVED" | "BLOCKED",
    projectId: "",
    assigneeId: "",
    technicalRoleId: "",
    priority: "MEDIUM" as "LOW" | "MEDIUM" | "HIGH" | "URGENT",
  });

  useEffect(() => { fetchData(); }, []);
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (assigneeRef.current && !assigneeRef.current.contains(e.target as Node)) setShowAssigneeDropdown(false);
      if (roleRef.current && !roleRef.current.contains(e.target as Node)) setShowRoleDropdown(false);
      if (projectRef.current && !projectRef.current.contains(e.target as Node)) setShowProjectDropdown(false);
      if (priorityRef.current && !priorityRef.current.contains(e.target as Node)) setShowPriorityDropdown(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  useEffect(() => { if (formData.projectId) { const p = projects.find(x => x.id === formData.projectId); setSelectedProjectName(p ? p.name : "No project"); } else setSelectedProjectName("No project"); }, [formData.projectId, projects]);
  useEffect(() => { setSelectedAssignee(employees.find(e => e.id === formData.assigneeId) || null); }, [formData.assigneeId, employees]);
  useEffect(() => { setSelectedRole(technicalRoles.find(r => r.id === formData.technicalRoleId) || null); }, [formData.technicalRoleId, technicalRoles]);

  const fetchData = async () => {
    try {
      const [projectsRes, employeesRes, rolesRes] = await Promise.all([projectApi.getAll(1, 100), authApi.getAllUsers(), technicalRoleApi.getAll()]);
      setProjects(projectsRes.data.filter((p: Project) => p.status === "ACTIVE"));
      setEmployees(employeesRes);
      setTechnicalRoles(rolesRes);
    } catch {}
  };

  const priorityOptions = [
    { value: "LOW", label: "Low", color: "bg-slate-100 text-slate-700", icon: "🟢" },
    { value: "MEDIUM", label: "Medium", color: "bg-blue-100 text-blue-700", icon: "🟡" },
    { value: "HIGH", label: "High", color: "bg-orange-100 text-orange-700", icon: "🟠" },
    { value: "URGENT", label: "Urgent", color: "bg-red-100 text-red-700", icon: "🔴" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return toast.error("Task title is required");
    if (!formData.assigneeId) return toast.error("Please select an assignee");
    try {
      setSaving(true);
      await dailyTaskApi.create({
        taskDate: new Date().toISOString().split("T")[0],
        taskNumber: 1,
        title: formData.title,
        description: formData.description || "",
        filesChanged: [],
        commits: [],
        result: "",
        howToTest: "",
        projectId: formData.projectId || undefined,
        technicalRoleId: formData.technicalRoleId || undefined,
        issue: formData.issue.trim() || undefined,
        issueStatus: formData.issueStatus,
        status: "TODO",
      });
      toast.success("Task assigned successfully");
      router.push("/dashboard/daily-tasks");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to assign task");
    } finally { setSaving(false); }
  };

  if (!isOwner) return null;

  return (
    <div className="w-full h-full overflow-y-auto hide-scrollbar [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-4 space-y-6 mx-auto">
        <button onClick={() => router.back()} className="flex items-center gap-2 text-slate-600 hover:text-[#8a9df0] transition-colors group w-fit">
          <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" /><span>Back</span>
        </button>
        <div className="w-full bg-white/60 backdrop-blur-xl border border-white/60 rounded-3xl p-4 sm:p-6 lg:p-8 shadow-xl shadow-[#8a9df0]/5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-8">
            <div className="p-3 bg-gradient-to-br from-[#8a9df0]/20 to-[#E3D7FF]/20 rounded-2xl text-[#8a9df0]"><User size={28} /></div>
            <div><h2 className="text-2xl font-bold text-slate-800">Assign Task</h2><p className="text-sm text-slate-500">Create and assign a task to a team member.</p></div>
          </div>
          <form onSubmit={handleSubmit} className="space-y-5 w-full">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 w-full">
              <div className="space-y-2 w-full" ref={assigneeRef}>
                <label className="text-sm font-medium text-slate-700 ml-1">Assign To *</label>
                <div className="relative w-full">
                  <button type="button" onClick={() => setShowAssigneeDropdown(!showAssigneeDropdown)} disabled={saving} className="w-full h-12 bg-white/50 border border-border rounded-xl px-4 flex items-center justify-between text-foreground outline-none focus:ring-2 focus:ring-ring focus:border-primary disabled:opacity-50 transition-all text-sm">
                    {selectedAssignee ? (
                      <div className="flex items-center gap-2 min-w-0"><div className="w-6 h-6 rounded-lg bg-primary/20 flex items-center justify-center text-xs font-bold text-primary-foreground flex-shrink-0">{selectedAssignee.firstName?.[0]}{selectedAssignee.lastName?.[0]}</div><span className="truncate">{selectedAssignee.firstName} {selectedAssignee.lastName}</span></div>
                    ) : <span className="text-muted-foreground flex items-center gap-2 truncate"><User size={14} className="flex-shrink-0" /> Select employee...</span>}
                    <ChevronDown size={16} className={`text-primary flex-shrink-0 transition-transform ${showAssigneeDropdown ? "rotate-180" : ""}`} />
                  </button>
                  {showAssigneeDropdown && (
                    <div className="absolute z-20 mt-1 w-full bg-card rounded-2xl border border-border shadow-xl max-h-48 overflow-y-auto hide-scrollbar [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                      {employees.map((emp) => (
                        <button key={emp.id} type="button" onClick={() => { setFormData({ ...formData, assigneeId: emp.id }); setShowAssigneeDropdown(false); }} className={`w-full text-left px-4 py-3 text-sm hover:bg-primary/10 transition-colors border-b border-border last:border-0 ${formData.assigneeId === emp.id ? "bg-primary/20 text-primary-foreground font-medium" : "text-muted-foreground"}`}>
                          <div className="flex items-center gap-3"><div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-xs font-bold text-primary-foreground flex-shrink-0">{emp.firstName?.[0]}{emp.lastName?.[0]}</div><div className="min-w-0 flex-1"><span className="truncate block">{emp.firstName} {emp.lastName}</span><p className="text-xs text-muted-foreground truncate">{emp.email}</p></div><Badge className="ml-auto text-xs bg-primary/10 text-primary-foreground border-0 flex-shrink-0">{emp.role}</Badge></div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="space-y-2 w-full" ref={roleRef}>
                <label className="text-sm font-medium text-slate-700 ml-1">Technical Role</label>
                <div className="relative w-full">
                  <button type="button" onClick={() => setShowRoleDropdown(!showRoleDropdown)} disabled={saving} className="w-full h-12 bg-white/50 border border-border rounded-xl px-4 flex items-center justify-between text-foreground outline-none focus:ring-2 focus:ring-ring focus:border-primary disabled:opacity-50 transition-all text-sm">
                    {selectedRole ? <div className="flex items-center gap-2 min-w-0"><Tag size={14} className="text-primary flex-shrink-0" /><span className="capitalize truncate">{selectedRole.name}</span></div> : <span className="text-muted-foreground flex items-center gap-2 truncate"><Tag size={14} className="flex-shrink-0" /> Select role...</span>}
                    <ChevronDown size={16} className={`text-primary flex-shrink-0 transition-transform ${showRoleDropdown ? "rotate-180" : ""}`} />
                  </button>
                  {showRoleDropdown && (
                    <div className="absolute z-20 mt-1 w-full bg-card rounded-2xl border border-border shadow-xl max-h-48 overflow-y-auto hide-scrollbar [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                      {technicalRoles.map((role) => (
                        <button key={role.id} type="button" onClick={() => { setFormData({ ...formData, technicalRoleId: role.id }); setShowRoleDropdown(false); }} className={`w-full text-left px-4 py-3 text-sm hover:bg-primary/10 transition-colors border-b border-border last:border-0 ${formData.technicalRoleId === role.id ? "bg-primary/20 text-primary-foreground font-medium" : "text-muted-foreground"}`}>
                          <div className="flex items-center gap-3"><div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0"><Tag size={14} className="text-primary-foreground" /></div><span className="capitalize truncate">{role.name}</span></div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="space-y-2 w-full" ref={priorityRef}>
                <label className="text-sm font-medium text-slate-700 ml-1">Priority</label>
                <div className="relative w-full">
                  <button type="button" onClick={() => setShowPriorityDropdown(!showPriorityDropdown)} disabled={saving} className="w-full h-12 bg-white/50 border border-border rounded-xl px-4 flex items-center justify-between text-foreground outline-none focus:ring-2 focus:ring-ring focus:border-primary disabled:opacity-50 transition-all text-sm">
                    <div className="flex items-center gap-2 min-w-0"><Flag size={14} className="text-primary flex-shrink-0" /><Badge className={`${priorityOptions.find(p => p.value === formData.priority)?.color} border-0 text-xs truncate`}>{priorityOptions.find(p => p.value === formData.priority)?.label}</Badge></div>
                    <ChevronDown size={16} className={`text-primary flex-shrink-0 transition-transform ${showPriorityDropdown ? "rotate-180" : ""}`} />
                  </button>
                  {showPriorityDropdown && (
                    <div className="absolute z-20 mt-1 w-full bg-card rounded-2xl border border-border shadow-xl max-h-48 overflow-y-auto hide-scrollbar [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                      {priorityOptions.map((opt) => (
                        <button key={opt.value} type="button" onClick={() => { setFormData({ ...formData, priority: opt.value as any }); setShowPriorityDropdown(false); }} className={`w-full text-left px-4 py-3 text-sm hover:bg-primary/10 transition-colors border-b border-border last:border-0 ${formData.priority === opt.value ? "bg-primary/20 font-medium" : "text-muted-foreground"}`}>
                          <div className="flex items-center gap-3"><span className="text-lg flex-shrink-0">{opt.icon}</span><span className="truncate">{opt.label}</span></div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-2 w-full" ref={projectRef}>
              <label className="text-sm font-medium text-slate-700 ml-1">Project</label>
              <div className="relative w-full">
                <button type="button" onClick={() => setShowProjectDropdown(!showProjectDropdown)} disabled={saving} className="w-full h-12 bg-white/50 border border-border rounded-xl px-4 flex items-center justify-between text-foreground outline-none focus:ring-2 focus:ring-ring focus:border-primary disabled:opacity-50 transition-all text-sm">
                  <div className="flex items-center gap-2 min-w-0"><FolderKanban size={14} className="text-primary flex-shrink-0" /><span className={`truncate ${!formData.projectId ? "text-muted-foreground" : "text-foreground"}`}>{selectedProjectName}</span></div>
                  <ChevronDown size={16} className={`text-primary flex-shrink-0 transition-transform ${showProjectDropdown ? "rotate-180" : ""}`} />
                </button>
                {showProjectDropdown && (
                  <div className="absolute z-20 mt-1 w-full bg-card rounded-2xl border border-border shadow-xl max-h-48 overflow-y-auto hide-scrollbar [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                    <button type="button" onClick={() => { setFormData({ ...formData, projectId: "" }); setShowProjectDropdown(false); }} className={`w-full text-left px-4 py-3 text-sm hover:bg-primary/10 transition-colors border-b border-border ${!formData.projectId ? "bg-primary/20 text-primary-foreground font-medium" : "text-muted-foreground"}`}><span className="truncate block">No project</span></button>
                    {projects.map((p) => (
                      <button key={p.id} type="button" onClick={() => { setFormData({ ...formData, projectId: p.id }); setShowProjectDropdown(false); }} className={`w-full text-left px-4 py-3 text-sm hover:bg-primary/10 transition-colors border-b border-border last:border-0 ${formData.projectId === p.id ? "bg-primary/20 text-primary-foreground font-medium" : "text-muted-foreground"}`}><span className="truncate block">{p.name}</span></button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2 w-full"><label className="text-sm font-medium text-slate-700 ml-1">Title *</label><Input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="e.g., Fix login page bug" className="bg-white/50 border-border rounded-xl h-12 w-full" required disabled={saving} /></div>
            <div className="space-y-2 w-full"><label className="text-sm font-medium text-slate-700 ml-1">Description</label><Textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Detailed description..." className="bg-white/50 border-border rounded-xl min-h-[100px] resize-none w-full" disabled={saving} /></div>

            <div className="border-t border-border pt-5 w-full">
              <div className="flex items-center gap-2.5 mb-3"><div className="p-1.5 bg-destructive/10 rounded-lg text-destructive"><AlertCircle size={16} /></div><h3 className="font-semibold text-foreground text-sm">Issue / Bug (Optional)</h3></div>
              <div className="space-y-3 w-full">
                <Textarea value={formData.issue} onChange={(e) => setFormData({ ...formData, issue: e.target.value })} placeholder="Describe any issue or bug encountered..." className="bg-white/50 border-border rounded-xl min-h-[80px] resize-none w-full" disabled={saving} />
                <div className="flex flex-wrap gap-2">
                  {(["OPEN", "RESOLVED", "BLOCKED"] as const).map((s) => (
                    <Badge key={s} onClick={() => setFormData({ ...formData, issueStatus: s })} className={`cursor-pointer border-0 ${formData.issueStatus === s ? s === "OPEN" ? "bg-destructive/10 text-destructive" : s === "RESOLVED" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700" : "bg-muted text-muted-foreground"}`}>{s}</Badge>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row flex-wrap gap-3 sm:justify-end w-full">
              <Button type="button" variant="ghost" onClick={() => router.back()} className="rounded-xl text-muted-foreground hover:bg-muted w-full sm:w-auto" disabled={saving}>Cancel</Button>
              <Button type="submit" disabled={saving} className="gradient-button text-primary-foreground rounded-xl px-8 shadow-md shadow-primary/20 w-full sm:w-auto">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Assign Task"}</Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

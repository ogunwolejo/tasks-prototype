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
import { ArrowLeft, Plus, Loader2, AlertCircle, FolderKanban, ChevronDown } from "lucide-react";

export default function NewIssuePage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [showProjectDropdown, setShowProjectDropdown] = useState(false);
  const [selectedProjectName, setSelectedProjectName] = useState("No project");
  const projectRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState({
    issueDate: new Date().toISOString().split("T")[0],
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
        projectId: formData.projectId || undefined,
      });
      toast.success("Issue created successfully");
      router.push("/dashboard/issues");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to create issue");
    } finally { setSaving(false); }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-slate-600 hover:text-[#8a9df0] transition-colors group mb-6">
            <ArrowLeft size={20} /><span>Back</span>
          </button>
          <div className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-3xl p-6 sm:p-8 shadow-xl">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-gradient-to-br from-red-100 to-orange-100 rounded-2xl text-red-500"><AlertCircle size={28} /></div>
              <div><h2 className="text-2xl font-bold text-slate-800">New Issue</h2><p className="text-sm text-slate-500">Report a new daily issue.</p></div>
            </div>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 ml-1">Date *</label>
                  <Input type="date" value={formData.issueDate} onChange={(e) => setFormData({ ...formData, issueDate: e.target.value })} className="bg-white/50 border-border rounded-xl h-12" required disabled={saving} />
                </div>
                <div className="space-y-2" ref={projectRef}>
                  <label className="text-sm font-medium text-slate-700 ml-1">Project</label>
                  <div className="relative">
                    <button type="button" onClick={() => setShowProjectDropdown(!showProjectDropdown)} disabled={saving} className="w-full h-12 bg-white/50 border border-border rounded-xl px-4 flex items-center justify-between text-foreground text-sm">
                      <span className={!formData.projectId ? "text-muted-foreground" : ""}>{selectedProjectName}</span>
                      <ChevronDown size={16} className={`text-primary transition-transform ${showProjectDropdown ? "rotate-180" : ""}`} />
                    </button>
                    {showProjectDropdown && (
                      <div className="absolute z-20 mt-1 w-full bg-card rounded-2xl border border-border shadow-xl max-h-48 overflow-y-auto">
                        <button type="button" onClick={() => { setFormData({ ...formData, projectId: "" }); setShowProjectDropdown(false); }} className="w-full text-left px-4 py-3 text-sm hover:bg-primary/10 border-b border-border"><div className="flex items-center gap-2"><FolderKanban size={14} /><span>No project</span></div></button>
                        {projects.map((p) => (
                          <button key={p.id} type="button" onClick={() => { setFormData({ ...formData, projectId: p.id }); setShowProjectDropdown(false); }} className="w-full text-left px-4 py-3 text-sm hover:bg-primary/10 border-b border-border last:border-0"><div className="flex items-center gap-2"><FolderKanban size={14} /><span>{p.name}</span></div></button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="space-y-2"><label className="text-sm font-medium text-slate-700 ml-1">Issue *</label><Textarea value={formData.issue} onChange={(e) => setFormData({ ...formData, issue: e.target.value })} placeholder="Describe the issue..." className="bg-white/50 border-border rounded-xl min-h-[80px] resize-none" required disabled={saving} /></div>
              <div className="space-y-2"><label className="text-sm font-medium text-slate-700 ml-1">Location</label><Input value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} placeholder="e.g., src/auth/login.ts:42" className="bg-white/50 border-border rounded-xl h-12" disabled={saving} /></div>
              <div className="space-y-2"><label className="text-sm font-medium text-slate-700 ml-1">Impact *</label><Textarea value={formData.impact} onChange={(e) => setFormData({ ...formData, impact: e.target.value })} placeholder="What is the impact of this issue?" className="bg-white/50 border-border rounded-xl min-h-[80px] resize-none" required disabled={saving} /></div>
              <div className="space-y-2"><label className="text-sm font-medium text-slate-700 ml-1">Solution *</label><Textarea value={formData.solution} onChange={(e) => setFormData({ ...formData, solution: e.target.value })} placeholder="How was it resolved?" className="bg-white/50 border-border rounded-xl min-h-[80px] resize-none" required disabled={saving} /></div>
              <div className="flex gap-2">
                <label className="text-sm font-medium text-slate-700 ml-1">Status:</label>
                {(["OPEN", "RESOLVED", "BLOCKED"] as const).map((s) => (
                  <Badge key={s} onClick={() => setFormData({ ...formData, status: s })} className={`cursor-pointer border-0 ${formData.status === s ? (s === "OPEN" ? "bg-red-100 text-red-700" : s === "RESOLVED" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700") : "bg-muted text-muted-foreground"}`}>{s}</Badge>
                ))}
              </div>
              <div className="pt-4 flex gap-3 justify-end">
                <Button type="button" variant="ghost" onClick={() => router.back()} className="rounded-xl" disabled={saving}>Cancel</Button>
                <Button type="submit" disabled={saving} className="gradient-button text-primary-foreground rounded-xl px-8">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create Issue"}</Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
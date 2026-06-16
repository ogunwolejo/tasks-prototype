"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { dailyTaskApi } from "@/services/daily-task.service";
import { projectApi } from "@/services/project.service";
import { Project } from "@/types/project.types";
import { toast } from "sonner";
import { ArrowLeft, Save, Plus, Trash2, Loader2 } from "lucide-react";

export default function EditDailyTaskPage() {
  const params = useParams();
  const router = useRouter();
  const taskId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [formData, setFormData] = useState({
    taskDate: "",
    taskNumber: 1,
    title: "",
    description: "",
    filesChanged: [""],
    commits: [""],
    result: "",
    howToTest: "",
    projectId: "",
  });

  useEffect(() => {
    fetchTask();
    fetchProjects();
  }, [taskId]);

  const fetchTask = async () => {
    try {
      setLoading(true);
      const data = await dailyTaskApi.getById(taskId);
      setFormData({
        taskDate: new Date(data.taskDate).toISOString().split("T")[0],
        taskNumber: data.taskNumber,
        title: data.title,
        description: data.description,
        filesChanged: data.filesChanged.length ? data.filesChanged : [""],
        commits: data.commits.length ? data.commits : [""],
        result: data.result,
        howToTest: data.howToTest,
        projectId: data.projectId || "",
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
    } catch (error) {
      console.error("Failed to fetch projects");
    }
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

    try {
      setSaving(true);
      const payload = {
        ...formData,
        filesChanged: formData.filesChanged.filter(f => f.trim()),
        commits: formData.commits.filter(c => c.trim()),
        projectId: formData.projectId || undefined,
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
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-slate-600 hover:text-[#8a9df0] transition-colors group mb-6"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            <span>Back</span>
          </button>

          <div className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-3xl p-6 sm:p-8 shadow-xl shadow-[#8a9df0]/5">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-gradient-to-br from-[#8a9df0]/20 to-[#E3D7FF]/20 rounded-2xl text-[#8a9df0]">
                <Save size={28} />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-800">Edit Task</h2>
                <p className="text-sm text-slate-500">Update your daily task details.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 ml-1">Date *</label>
                  <Input
                    type="date"
                    value={formData.taskDate}
                    onChange={(e) => setFormData({ ...formData, taskDate: e.target.value })}
                    className="bg-white/50 border-white/60 focus-visible:ring-[#C8D9FC] rounded-xl h-12"
                    required
                    disabled={saving}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 ml-1">Task Number *</label>
                  <Input
                    type="number"
                    min={1}
                    max={20}
                    value={formData.taskNumber}
                    onChange={(e) => setFormData({ ...formData, taskNumber: parseInt(e.target.value) })}
                    className="bg-white/50 border-white/60 focus-visible:ring-[#C8D9FC] rounded-xl h-12"
                    required
                    disabled={saving}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 ml-1">Project</label>
                  <select
                    value={formData.projectId}
                    onChange={(e) => setFormData({ ...formData, projectId: e.target.value })}
                    className="w-full h-12 bg-white/50 border border-white/60 rounded-xl px-4 text-slate-800 outline-none focus:ring-[#C8D9FC] focus:border-[#8a9df0]"
                    disabled={saving}
                  >
                    <option value="">No project</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 ml-1">Title *</label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Implement Google OAuth"
                  className="bg-white/50 border-white/60 focus-visible:ring-[#C8D9FC] rounded-xl h-12"
                  required
                  disabled={saving}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 ml-1">Description *</label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Detailed description of what you did..."
                  className="bg-white/50 border-white/60 focus-visible:ring-[#C8D9FC] rounded-xl min-h-[100px] resize-none"
                  required
                  disabled={saving}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 ml-1">Files Changed</label>
                {formData.filesChanged.map((file, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      value={file}
                      onChange={(e) => handleArrayChange("filesChanged", index, e.target.value)}
                      placeholder="src/auth/strategy.ts"
                      className="bg-white/50 border-white/60 focus-visible:ring-[#C8D9FC] rounded-xl h-12 flex-1"
                      disabled={saving}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeArrayItem("filesChanged", index)}
                      className="text-slate-400 hover:text-red-500 rounded-xl"
                      disabled={saving}
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => addArrayItem("filesChanged")}
                  className="text-[#8a9df0] rounded-xl"
                  disabled={saving}
                >
                  <Plus size={16} className="mr-1" /> Add file
                </Button>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 ml-1">Commits</label>
                {formData.commits.map((commit, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      value={commit}
                      onChange={(e) => handleArrayChange("commits", index, e.target.value)}
                      placeholder="feat: added feature"
                      className="bg-white/50 border-white/60 focus-visible:ring-[#C8D9FC] rounded-xl h-12 flex-1"
                      disabled={saving}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeArrayItem("commits", index)}
                      className="text-slate-400 hover:text-red-500 rounded-xl"
                      disabled={saving}
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => addArrayItem("commits")}
                  className="text-[#8a9df0] rounded-xl"
                  disabled={saving}
                >
                  <Plus size={16} className="mr-1" /> Add commit
                </Button>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 ml-1">Result *</label>
                <Textarea
                  value={formData.result}
                  onChange={(e) => setFormData({ ...formData, result: e.target.value })}
                  placeholder="What was the outcome?"
                  className="bg-white/50 border-white/60 focus-visible:ring-[#C8D9FC] rounded-xl min-h-[80px] resize-none"
                  required
                  disabled={saving}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 ml-1">How to Test</label>
                <Textarea
                  value={formData.howToTest}
                  onChange={(e) => setFormData({ ...formData, howToTest: e.target.value })}
                  placeholder="1. Run the app\n2. Test endpoint"
                  className="bg-white/50 border-white/60 focus-visible:ring-[#C8D9FC] rounded-xl min-h-[80px] resize-none"
                  disabled={saving}
                />
              </div>

              <div className="pt-4 flex gap-3 justify-end">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => router.back()}
                  className="rounded-xl text-slate-600 hover:bg-slate-100"
                  disabled={saving}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={saving}
                  className="bg-gradient-to-r from-[#8a9df0] to-[#F995E1] hover:opacity-90 text-white rounded-xl px-8 shadow-md shadow-[#8a9df0]/20"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Changes"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { projectApi } from "@/services/project.service";
import { toast } from "sonner";
import { ArrowLeft, Save, Loader2, Folder } from "lucide-react";
import { getImageUrl } from "@/lib/helpers";

export default function EditProjectPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [projectImage, setProjectImage] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: "", description: "" });

  useEffect(() => { fetchProject(); }, [projectId]);

  const fetchProject = async () => {
    try {
      setLoading(true);
      const data = await projectApi.getById(projectId);
      setFormData({ name: data.name, description: data.description || "" });
      setProjectImage(data.image || null);
    } catch {
      toast.error("Failed to load project");
      router.push("/dashboard/projects");
    } finally { setLoading(false); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return toast.error("Project name is required");
    try {
      setSaving(true);
      await projectApi.update(projectId, formData);
      toast.success("Project updated successfully");
      router.push(`/dashboard/projects/${projectId}`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update project");
    } finally { setSaving(false); }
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
        <div className="w-full">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-muted-foreground hover:text-[#8a9df0] transition-colors group mb-6">
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            <span>Back</span>
          </button>

          <div className="bg-gradient-to-br from-white/70 via-white/50 to-[#E3D7FF]/20 backdrop-blur-xl rounded-3xl p-6 sm:p-8 border-2 border-white/60 shadow-xl shadow-purple-200/30">
            {/* Header */}
            <div className="flex items-center gap-5 mb-8">
              {/* Project Logo */}
              <div className="w-16 h-16 rounded-2xl border-2 border-white/90 shadow-lg overflow-hidden bg-gradient-to-br from-[#8a9df0]/30 via-[#a78bfa]/30 to-[#F995E1]/30 shrink-0">
                {projectImage ? (
                  <img src={getImageUrl(projectImage) || ""} alt={formData.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#8a9df0]/20 to-[#F995E1]/20">
                    <Folder size={28} className="text-[#8a9df0]" />
                  </div>
                )}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground">Edit Project</h2>
                <p className="text-sm text-muted-foreground">Update your project details.</p>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-foreground ml-1">
                  Project Name <span className="text-[#F995E1]">*</span>
                </label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., E-Commerce Platform"
                  className="bg-white/60 border-2 border-[#8a9df0]/20 focus-visible:border-[#8a9df0] focus-visible:ring-2 focus-visible:ring-[#8a9df0]/30 rounded-xl h-12 text-foreground placeholder:text-muted-foreground transition-all"
                  required
                  disabled={saving}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-foreground ml-1">Description</label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Brief description of the project..."
                  className="bg-white/60 border-2 border-[#8a9df0]/20 focus-visible:border-[#8a9df0] focus-visible:ring-2 focus-visible:ring-[#8a9df0]/30 rounded-xl min-h-[120px] resize-none text-foreground placeholder:text-muted-foreground transition-all"
                  disabled={saving}
                />
              </div>

              <div className="pt-4 flex gap-3 justify-end">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => router.back()}
                  className="rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground transition-all"
                  disabled={saving}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={saving}
                  className="bg-gradient-to-r from-[#8a9df0] via-[#a78bfa] to-[#F995E1] hover:opacity-90 text-white rounded-xl px-8 shadow-lg shadow-purple-300/50 hover:shadow-xl hover:shadow-purple-300/70 hover:-translate-y-0.5 transition-all duration-300 font-semibold"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : (
                    <><Save size={16} className="mr-2" />Save Changes</>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
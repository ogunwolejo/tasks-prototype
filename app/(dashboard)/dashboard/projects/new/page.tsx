"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { projectApi } from "@/services/project.service";
import { toast } from "sonner";
import { FolderPlus, Loader2 } from "lucide-react";

export default function NewProjectPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return toast.error("Project name is required");

    try {
      setLoading(true);
      await projectApi.create(formData);
      toast.success("Project created successfully");
      router.push("/dashboard/projects");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to create project");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-3xl p-6 sm:p-8 shadow-xl shadow-[#8a9df0]/5">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-gradient-to-br from-[#8a9df0]/20 to-[#E3D7FF]/20 rounded-2xl text-[#8a9df0]">
                <FolderPlus size={28} />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-800">
                  Create Project
                </h2>
                <p className="text-sm text-slate-500">
                  Fill in the details to start a new project.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 ml-1">
                  Project Name <span className="text-red-500">*</span>
                </label>
                <Input
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="e.g., E-Commerce Platform"
                  className="bg-white/50 border-white/60 focus-visible:ring-[#C8D9FC] focus-visible:border-[#8a9df0] rounded-xl h-12"
                  required
                  disabled={loading}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 ml-1">
                  Description
                </label>
                <Textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Brief description of the project..."
                  className="bg-white/50 border-white/60 focus-visible:ring-[#C8D9FC] focus-visible:border-[#8a9df0] rounded-xl min-h-[120px] resize-none"
                  disabled={loading}
                />
              </div>

              <div className="pt-4 flex gap-3 justify-end">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => router.push("/dashboard/projects")}
                  className="rounded-xl text-slate-600 hover:bg-slate-100"
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={loading}
                  className="bg-gradient-to-r from-[#8a9df0] to-[#F995E1] hover:opacity-90 text-white rounded-xl px-8 shadow-md shadow-[#8a9df0]/20"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Create Project"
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
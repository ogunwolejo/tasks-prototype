"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { projectApi } from "@/services/project.service";
import { toast } from "sonner";
import { getImageUrl } from "@/lib/helpers";
import { withRoleGuard } from "@/components/auth/withRoleGuard";
import { ArrowLeft, Save, Loader2, GitBranch, Paperclip, X, Plus, FileText } from "lucide-react";

 function EditProjectPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [projectImage, setProjectImage] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: "", description: "" });
  
  const [repoInput, setRepoInput] = useState("");
  const [repositories, setRepositories] = useState<string[]>([]);
  const [documents, setDocuments] = useState<File[]>([]);
  const [existingDocuments, setExistingDocuments] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { fetchProject(); }, [projectId]);

  const fetchProject = async () => {
    try {
      setLoading(true);
      const data = await projectApi.getById(projectId);
      setFormData({ name: data.name, description: data.description || "" });
      setProjectImage(data.image || null);
      setRepositories(data.repositories || []);
      setExistingDocuments(data.documents || []);
    } catch {
      toast.error("Failed to load project");
      router.push("/dashboard/projects");
    } finally { setLoading(false); }
  };

  const addRepo = () => {
    if (repoInput.trim() && !repositories.includes(repoInput.trim())) {
      setRepositories([...repositories, repoInput.trim()]);
      setRepoInput("");
    }
  };

  const removeRepo = (index: number) => {
    setRepositories(repositories.filter((_, i) => i !== index));
  };

  const removeDocument = (index: number) => {
    setDocuments(documents.filter((_, i) => i !== index));
  };

  const getFileName = (path: string) => path.split("/").pop() || path;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return toast.error("Project name is required");
    try {
      setSaving(true);
      await projectApi.update(projectId, {
        ...formData,
        repositories,
      }, documents);
      toast.success("Project updated successfully");
      router.push(`/dashboard/projects/${projectId}`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update project");
    } finally { setSaving(false); }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full w-full">
        <Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] w-full">
        <div className="w-full space-y-6">
          
          <button onClick={() => router.back()} className="flex items-center gap-2 text-slate-500 hover:text-[#8a9df0] group">
            <ArrowLeft size={20} className="group-hover:-translate-x-1" />
            <span>Back</span>
          </button>

          <div className="bg-white/50 backdrop-blur-xl border border-white/60 rounded-3xl p-6 sm:p-8 shadow-xl w-full">
            
            <div className="flex items-center gap-4 mb-8 w-full">
              <div className="w-14 h-14 rounded-2xl border-2 border-white/90 shadow-lg overflow-hidden bg-gradient-to-br from-[#8a9df0]/30 to-[#F995E1]/30 shrink-0">
                {projectImage ? (
                  <img src={getImageUrl(projectImage) || ""} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xl font-bold text-[#8a9df0] bg-gradient-to-br from-[#8a9df0]/20 to-[#F995E1]/20">
                    {formData.name.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-800">Edit Project</h2>
                <p className="text-sm text-slate-400">Update project details, repositories, and documents.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 w-full">
              
              <div className="space-y-1.5 w-full">
                <label className="text-xs font-medium text-slate-500 ml-0.5">
                  Project Name <span className="text-red-400">*</span>
                </label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., E-Commerce Platform"
                  className="bg-white/60 border border-white/70 rounded-xl h-11 text-sm w-full"
                  required
                  disabled={saving}
                />
              </div>

              <div className="space-y-1.5 w-full">
                <label className="text-xs font-medium text-slate-500 ml-0.5">Description</label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Brief description of the project..."
                  className="bg-white/60 border border-white/70 rounded-xl min-h-[100px] resize-none text-sm w-full"
                  disabled={saving}
                />
              </div>

              <div className="space-y-2 w-full">
                <label className="text-xs font-medium text-slate-500 ml-0.5">Repositories</label>
                <div className="flex gap-2 w-full">
                  <Input
                    value={repoInput}
                    onChange={(e) => setRepoInput(e.target.value)}
                    placeholder="https://github.com/..."
                    className="bg-white/60 border border-white/70 rounded-xl h-11 text-sm flex-1"
                    disabled={saving}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addRepo())}
                  />
                  <Button type="button" variant="outline" onClick={addRepo} disabled={saving}
                    className="rounded-xl border-[#8a9df0]/40 text-[#8a9df0] text-sm gap-1 shrink-0">
                    <Plus size={14} />Add
                  </Button>
                </div>
                {repositories.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {repositories.map((repo, i) => (
                      <Badge key={i} className="bg-white/60 border border-slate-200 text-slate-600 gap-1.5 pl-2 pr-1 py-1.5 text-xs font-normal">
                        <GitBranch size={12} className="text-[#8a9df0]" />
                        <span className="max-w-[200px] truncate">{repo}</span>
                        <button type="button" onClick={() => removeRepo(i)} className="ml-1 p-0.5 hover:bg-red-50 hover:text-red-500 rounded-md">
                          <X size={12} />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              {existingDocuments.length > 0 && (
                <div className="space-y-2 w-full">
                  <label className="text-xs font-medium text-slate-500 ml-0.5">Current Documents</label>
                  <div className="flex flex-wrap gap-2">
                    {existingDocuments.map((doc, i) => (
                      <Badge key={i} className="bg-green-50 border border-green-200 text-green-700 gap-1.5 px-2 py-1.5 text-xs font-normal">
                        <FileText size={12} />
                        {getFileName(doc)}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2 w-full">
                <label className="text-xs font-medium text-slate-500 ml-0.5">Upload New Documents</label>
                <div className="flex items-center gap-3 flex-wrap">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={saving}
                    className="rounded-xl border-dashed border-[#8a9df0]/40 text-[#8a9df0] hover:bg-[#8a9df0]/5 h-10 text-sm gap-2"
                  >
                    <Paperclip size={14} />Add Files
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files) {
                        setDocuments(prev => [...prev, ...Array.from(e.target.files!)]);
                      }
                    }}
                  />
                  {documents.length > 0 && (
                    <span className="text-xs text-slate-400">{documents.length} new file(s)</span>
                  )}
                </div>
                {documents.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {documents.map((file, i) => (
                      <Badge key={i} className="bg-blue-50 border border-blue-200 text-blue-700 gap-1.5 pl-2 pr-1 py-1.5 text-xs font-normal">
                        <FileText size={12} />
                        <span className="max-w-[150px] truncate">{file.name}</span>
                        <button type="button" onClick={() => removeDocument(i)} className="ml-1 p-0.5 hover:bg-red-50 hover:text-red-500 rounded-md">
                          <X size={12} />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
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
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save size={15} />}
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
export default withRoleGuard(EditProjectPage, {
  allowedRoles: ["OWNER"],
});
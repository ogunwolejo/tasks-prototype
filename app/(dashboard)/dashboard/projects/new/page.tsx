"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { projectApi } from "@/services/project.service";
import { toast } from "sonner";
import { withRoleGuard } from "@/components/auth/withRoleGuard";
import { FolderPlus, Loader2, ArrowLeft, Upload, File, X, Plus, GitBranch, Paperclip } from "lucide-react";

function NewProjectPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [docFiles, setDocFiles] = useState<File[]>([]);
  const [repoInput, setRepoInput] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    repositories: [] as string[],
  });

  const handleDocFilesSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const newFiles = Array.from(files);
    if (docFiles.length + newFiles.length > 10) return toast.error("Max 10 files");
    const big = newFiles.find(f => f.size > 50 * 1024 * 1024);
    if (big) return toast.error(`Too large: ${big.name}`);
    setDocFiles([...docFiles, ...newFiles]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeDocFile = (i: number) => setDocFiles(docFiles.filter((_, idx) => idx !== i));

  const addRepo = () => {
    const url = repoInput.trim();
    if (!url) return;
    if (formData.repositories.includes(url)) return toast.error("Already added");
    setFormData({ ...formData, repositories: [...formData.repositories, url] });
    setRepoInput("");
  };

  const removeRepo = (url: string) => {
    setFormData({ ...formData, repositories: formData.repositories.filter(r => r !== url) });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return toast.error("Project name is required");
    try {
      setLoading(true);
      await projectApi.create(formData, docFiles.length > 0 ? docFiles : undefined);
      toast.success("Project created successfully");
      router.push("/dashboard/projects");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to create project");
    } finally { setLoading(false); }
  };

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] w-full">
        <div className="w-full space-y-8 px-6">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors group mb-6">
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" /><span>Back</span>
          </button>

          <div className="bg-gradient-to-br from-white/70 via-white/50 to-[#E3D7FF]/20 backdrop-blur-xl rounded-3xl p-6 sm:p-8 border-2 border-white/60 shadow-xl shadow-purple-200/30 w-full">
            <div className="flex items-center gap-4 mb-8 w-full">
              <div className="p-3 bg-gradient-to-br from-[#8a9df0]/20 to-[#F995E1]/20 rounded-2xl text-[#8a9df0] shrink-0"><FolderPlus size={28} /></div>
              <div><h2 className="text-2xl font-bold text-foreground">Create Project</h2><p className="text-sm text-muted-foreground">Fill in the details to start a new project.</p></div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 w-full">
              <div className="space-y-2 w-full">
                <label className="text-sm font-semibold text-foreground ml-1">Project Name <span className="text-[#F995E1]">*</span></label>
                <Input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="e.g., E-Commerce Platform" className="bg-white/60 border-2 border-[#8a9df0]/20 focus-visible:border-[#8a9df0] rounded-xl h-12 w-full" required disabled={loading} />
              </div>

              <div className="space-y-2 w-full">
                <label className="text-sm font-semibold text-foreground ml-1">Description</label>
                <Textarea value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} placeholder="Brief description..." className="bg-white/60 border-2 border-[#8a9df0]/20 rounded-xl min-h-[120px] resize-none w-full" disabled={loading} />
              </div>

              <div className="space-y-2 w-full">
                <label className="text-sm font-semibold text-foreground ml-1 flex items-center gap-2"><GitBranch size={16} className="text-[#8a9df0]" />Repositories</label>
                <div className="flex gap-2 w-full">
                  <Input value={repoInput} onChange={e => setRepoInput(e.target.value)} onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addRepo(); } }} placeholder="https://github.com/user/repo" className="bg-white/60 border-2 border-[#8a9df0]/20 rounded-xl h-12 flex-1" disabled={loading} />
                  <Button type="button" onClick={addRepo} disabled={loading || !repoInput.trim()} className="bg-[#8a9df0] hover:bg-[#7a8ce0] text-white rounded-xl px-4 shrink-0"><Plus size={18} /></Button>
                </div>
                {formData.repositories.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.repositories.map((repo, i) => (
                      <Badge key={i} className="bg-[#8a9df0]/10 text-[#8a9df0] border-0 gap-2 py-1.5 px-3">
                        <GitBranch size={12} />
                        <span className="text-xs truncate max-w-[200px]">{repo}</span>
                        <X size={12} className="cursor-pointer hover:text-red-500" onClick={() => removeRepo(repo)} />
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2 w-full">
                <label className="text-sm font-semibold text-foreground ml-1 flex items-center gap-2"><Paperclip size={16} className="text-[#8a9df0]" />Documents</label>
                <div className="border-2 border-dashed border-[#8a9df0]/20 rounded-2xl p-6 text-center bg-white/30 w-full">
                  <Upload size={24} className="text-[#8a9df0]/50 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground mb-3">Upload project documents (PDF, DOC, images, etc.)</p>
                  <input ref={fileInputRef} type="file" multiple onChange={handleDocFilesSelect} className="hidden" />
                  <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()} className="rounded-xl border-2 border-[#8a9df0] text-[#8a9df0] hover:bg-[#8a9df0]/10" disabled={loading}>
                    <Upload size={16} className="mr-2" />Select Files
                  </Button>
                  <p className="text-xs text-muted-foreground mt-2">Max 10 files, 50MB each</p>
                </div>
                {docFiles.length > 0 && (
                  <div className="space-y-1.5 mt-3">
                    {docFiles.map((file, i) => (
                      <div key={i} className="flex items-center justify-between bg-white/40 rounded-xl px-3 py-2 border border-white/60 w-full">
                        <div className="flex items-center gap-2 text-sm text-foreground min-w-0">
                          <File size={14} className="text-[#8a9df0] shrink-0" />
                          <span className="truncate max-w-[250px]">{file.name}</span>
                          <span className="text-xs text-muted-foreground shrink-0">({(file.size / 1024 / 1024).toFixed(1)} MB)</span>
                        </div>
                        <button onClick={() => removeDocFile(i)} className="text-muted-foreground hover:text-red-500 shrink-0" disabled={loading}><X size={16} /></button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-4 flex gap-3 justify-end w-full">
                <Button type="button" variant="ghost" onClick={() => router.push("/dashboard/projects")} className="rounded-xl text-muted-foreground hover:bg-muted" disabled={loading}>Cancel</Button>
                <Button type="submit" disabled={loading} className="bg-gradient-to-r from-[#8a9df0] via-[#a78bfa] to-[#F995E1] text-white rounded-xl px-8 shadow-lg shadow-purple-300/50 font-semibold">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create Project"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default withRoleGuard(NewProjectPage, {
  allowedRoles: ["OWNER"],
});
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Calendar, Activity, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { projectApi } from "@/services/project.service";
import { Project } from "@/types/project.types";
import { useUserStore } from "@/stores/useUserStore";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { getImageUrl } from "@/lib/helpers";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useUserStore();
  const isOwner = user?.role === "OWNER";

  useEffect(() => { fetchProjects(); }, []);

  const fetchProjects = async () => {
    try { setLoading(true); const res = await projectApi.getAll(1, 20); setProjects(res.data); }
    catch { toast.error("Failed to fetch projects"); }
    finally { setLoading(false); }
  };

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] w-full">
        <div className="w-full">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 w-full">
            <div>
              <h2 className="text-2xl font-bold text-foreground">All Projects</h2>
              <p className="text-sm text-muted-foreground mt-1">Manage and track your ongoing projects.</p>
            </div>
            {isOwner && (
              <Link href="/dashboard/projects/new">
                <Button className="bg-gradient-to-r from-[#8a9df0] via-[#a78bfa] to-[#F995E1] hover:opacity-90 text-white rounded-xl shadow-lg shadow-purple-300/50 transition-all duration-300 hover:shadow-xl hover:shadow-purple-300/70 hover:-translate-y-0.5">
                  <Plus className="mr-2 h-4 w-4" />New Project
                </Button>
              </Link>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-64 w-full">
              <div className="w-10 h-10 border-4 border-[#8a9df0] border-t-[#F995E1] rounded-full animate-spin" />
            </div>
          ) : projects.length === 0 ? (
            <div className="bg-gradient-to-br from-[#8a9df0]/5 via-[#E3D7FF]/10 to-[#F995E1]/5 rounded-3xl p-12 text-center flex flex-col items-center border-2 border-dashed border-[#8a9df0]/30 w-full">
              <div className="p-4 bg-gradient-to-br from-[#8a9df0]/20 to-[#F995E1]/20 rounded-2xl mb-4">
                <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-[#8a9df0]/30 to-[#F995E1]/30 flex items-center justify-center">
                  <span className="text-3xl">📁</span>
                </div>
              </div>
              <h3 className="text-lg font-semibold text-foreground">No projects found</h3>
              <p className="text-muted-foreground mb-6">Get started by creating a new project.</p>
              {isOwner && (
                <Link href="/dashboard/projects/new">
                  <Button className="bg-gradient-to-r from-[#8a9df0] to-[#a78bfa] text-white rounded-xl shadow-md shadow-purple-300/50">Create Project</Button>
                </Link>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
              {projects.map((project) => (
                <Link key={project.id} href={`/dashboard/projects/${project.id}`} className="w-full">
                  <div className="group relative bg-gradient-to-br from-white/70 via-white/50 to-[#E3D7FF]/20 backdrop-blur-xl rounded-3xl p-6 border-2 border-white/60 hover:border-[#8a9df0]/40 transition-all duration-300 cursor-pointer h-full flex flex-col overflow-hidden hover:shadow-2xl hover:shadow-purple-200/50 hover:-translate-y-1 w-full">
                    <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#8a9df0] via-[#a78bfa] to-[#F995E1] rounded-t-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                    <div className="flex items-start gap-3 mb-4 w-full">
                      <div className="w-12 h-12 rounded-2xl border-2 border-white/90 shadow-lg overflow-hidden bg-gradient-to-br from-[#8a9df0]/30 via-[#a78bfa]/30 to-[#F995E1]/30 shrink-0 group-hover:scale-110 group-hover:shadow-xl group-hover:shadow-purple-300/50 transition-all duration-300">
                        {project.image ? (
                          <img src={getImageUrl(project.image) || ""} alt={project.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#8a9df0]/20 to-[#F995E1]/20">
                            <span className="text-lg font-bold text-[#8a9df0]">{project.name.charAt(0).toUpperCase()}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0 pt-0.5">
                        <h3 className="text-base font-bold text-foreground group-hover:text-[#8a9df0] transition-colors truncate">
                          {project.name}
                        </h3>
                      </div>

                      <Badge className={`${project.status === "ACTIVE" ? "bg-gradient-to-r from-emerald-400 to-green-500 text-white" : "bg-muted text-muted-foreground"} border-0 shadow-sm font-medium shrink-0`}>
                        {project.status === "ACTIVE" && <Sparkles size={10} className="mr-1" />}
                        {project.status}
                      </Badge>
                    </div>

                    <p className="text-sm text-muted-foreground line-clamp-2 mb-6 flex-1">
                      {project.description || "No description provided."}
                    </p>

                    <div className="pt-4 border-t border-[#8a9df0]/20 flex items-center justify-between text-xs w-full">
                      <div className="flex items-center gap-1.5 bg-[#F995E1]/10 px-3 py-1.5 rounded-full">
                        <Activity size={14} className="text-[#F995E1]" />
                        <span className="text-[#c73e8d] font-semibold">{project._count?.dailyTasks || 0}</span>
                        <span className="text-[#c73e8d]/70">Tasks</span>
                      </div>
                      <div className="flex items-center gap-1.5 bg-[#8a9df0]/10 px-3 py-1.5 rounded-full">
                        <Calendar size={14} className="text-[#8a9df0]" />
                        <span className="text-[#5a6fc0]">{new Date(project.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Folder, Calendar, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { projectApi } from "@/services/project.service";
import { Project } from "@/types/project.types";
import { useUserStore } from "@/stores/useUserStore";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useUserStore();
  const isOwner = user?.role === "OWNER";

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const res = await projectApi.getAll(1, 20); // گرفتن صفحه اول
      setProjects(res.data);
    } catch (error) {
      toast.error("Failed to fetch projects");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full  ">
      <div className="p-4 sm:p-6 lg:p-8 flex-1 overflow-y-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">All Projects</h2>
            <p className="text-sm text-slate-500 mt-1">
              Manage and track your ongoing projects.
            </p>
          </div>
          {isOwner && (
            <Link href="/dashboard/projects/new">
              <Button className="bg-gradient-to-r from-[#8a9df0] to-[#F995E1] hover:opacity-90 text-white rounded-xl shadow-lg shadow-[#8a9df0]/20 transition-all duration-200">
                <Plus className="mr-2 h-4 w-4" />
                New Project
              </Button>
            </Link>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="w-8 h-8 border-4 border-[#8a9df0] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : projects.length === 0 ? (
          <div className="bg-white/40 backdrop-blur-xl border border-white/60 rounded-3xl p-12 text-center flex flex-col items-center">
            <Folder className="h-16 w-16 text-[#8a9df0]/50 mb-4" />
            <h3 className="text-lg font-semibold text-slate-700">
              No projects found
            </h3>
            <p className="text-slate-500 mb-6">
              Get started by creating a new project.
            </p>
            {isOwner && (
              <Link href="/projects/new">
                <Button className="bg-[#8a9df0] hover:bg-[#7a8ce0] text-white rounded-xl">
                  Create Project
                </Button>
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <Link key={project.id} href={`/projects/${project.id}`}>
                <div className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-3xl p-6 hover:shadow-xl hover:shadow-[#8a9df0]/10 transition-all duration-300 group cursor-pointer h-full flex flex-col">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-gradient-to-br from-[#8a9df0]/20 to-[#E3D7FF]/20 rounded-2xl text-[#8a9df0] group-hover:scale-110 transition-transform duration-300">
                      <Folder size={24} />
                    </div>
                    <Badge
                      className={`${
                        project.status === "ACTIVE"
                          ? "bg-green-100 text-green-700 hover:bg-green-100"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-100"
                      } border-0 shadow-sm`}
                    >
                      {project.status}
                    </Badge>
                  </div>

                  <h3 className="text-lg font-bold text-slate-800 mb-2 group-hover:text-[#8a9df0] transition-colors">
                    {project.name}
                  </h3>
                  <p className="text-sm text-slate-500 line-clamp-2 mb-6 flex-1">
                    {project.description || "No description provided."}
                  </p>

                  <div className="pt-4 border-t border-white/60 flex items-center justify-between text-xs text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <Activity size={14} className="text-[#F995E1]" />
                      <span>{project._count?.dailyTasks || 0} Tasks</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar size={14} className="text-[#8a9df0]" />
                      <span>
                        {new Date(project.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

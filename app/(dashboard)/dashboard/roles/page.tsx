"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { technicalRoleApi } from "@/services/auth.service";
import { TechnicalRole } from "@/types/auth.types";
import { useUserStore } from "@/stores/useUserStore";
import { toast } from "sonner";
import { Plus, Loader2, Tag } from "lucide-react";

export default function RolesPage() {
  const { user } = useUserStore();

  const [roles, setRoles] = useState<TechnicalRole[]>([]);
  const [loading, setLoading] = useState(true);

  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);

  const fetchRoles = async () => {
    try {
      setLoading(true);
      setRoles(await technicalRoleApi.getAll());
    } catch {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newName.trim()) {
      return toast.error("Role name required");
    }

    try {
      setCreating(true);

      await technicalRoleApi.create({
        name: newName.trim(),
      });

      toast.success(`"${newName.trim()}" created`);

      setNewName("");
      fetchRoles();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="flex flex-col h-full">

      <div className="flex-1 overflow-y-auto">

        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-800">
            Technical Roles
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Define roles for your team.
          </p>
        </div>

        {user?.role === "OWNER" && (
          <form
            onSubmit={handleCreate}
            className="flex gap-3 mb-8"
          >
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g., frontend"
              className="bg-white/50 border-white/60 rounded-xl h-12 flex-1"
            />

            <Button
              type="submit"
              disabled={creating || !newName.trim()}
              className="bg-gradient-to-r from-[#8a9df0] to-[#F995E1] text-white rounded-xl px-6"
            >
              {creating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus size={18} />
              )}
            </Button>
          </form>
        )}

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" />
          </div>
        ) : roles.length === 0 ? (
          <div className="bg-white/40 rounded-3xl p-12 text-center">
            <Tag className="h-16 w-16 text-[#8a9df0]/50 mx-auto mb-4" />
            <h3 className="text-lg font-semibold">No roles</h3>
          </div>
        ) : (
          <div className="space-y-3">

            {roles.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between bg-white/40 rounded-2xl p-4 border"
              >

                <div className="flex items-center gap-3">

                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#8a9df0]/20 to-[#E3D7FF]/20 flex items-center justify-center text-[#8a9df0] font-bold">
                    {r.name[0]?.toUpperCase()}
                  </div>

                  <span className="font-medium text-slate-800 capitalize">
                    {r.name}
                  </span>

                </div>

                <Badge className="bg-[#8a9df0]/10 text-[#8a9df0] border-0">
                  Role
                </Badge>

              </div>
            ))}

          </div>
        )}
      </div>
    </div>
  );
}

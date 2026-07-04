"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { technicalRoleApi } from "@/services/auth.service";
import { TechnicalRole } from "@/types/auth.types";
import { useUserStore } from "@/stores/useUserStore";
import { toast } from "sonner";
import { withRoleGuard } from "@/components/auth/withRoleGuard";
import { Plus, Loader2, Tag, Pencil, Trash2, Check, X } from "lucide-react";

const roleColors = [
  "bg-[#E3D7FF] text-[#5a4e8c] border-[#C8BFF4]",
  "bg-[#C0DAFD] text-[#4a6fa5] border-[#A3C6F9]",
  "bg-[#C5F2D0] text-[#3d7a4a] border-[#A3E4B8]",
  "bg-[#FDF0C8] text-[#8a7430] border-[#F9E4A0]",
  "bg-[#FDD4D4] text-[#8c3d3d] border-[#F9B0B0]",
  "bg-[#F995E1]/20 text-[#c73e8d] border-[#F995E1]/30",
  "bg-[#FDE0C8] text-[#8c5a30] border-[#F9C8A0]",
  "bg-[#E8E8E8] text-[#5c5c5c] border-[#D0D0D0]",
];

const inputCls =
  "bg-white/60 border border-white/70 rounded-xl h-11 text-sm shadow-sm hover:border-[#8a9df0]/30 focus-visible:ring-[#8a9df0]/30 focus-visible:border-[#8a9df0]/50 transition-all placeholder:text-slate-300";

function RolesPage() {
  const { user } = useUserStore();

  const [roles, setRoles] = useState<TechnicalRole[]>([]);
  const [loading, setLoading] = useState(true);

  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [updating, setUpdating] = useState(false);

  const [deletingId, setDeletingId] = useState<string | null>(null);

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

  const handleStartEdit = (role: TechnicalRole) => {
    setEditingId(role.id);
    setEditingName(role.name);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingName("");
  };

  const handleUpdate = async (id: string) => {
    if (!editingName.trim()) {
      return toast.error("Role name required");
    }

    try {
      setUpdating(true);

      await technicalRoleApi.update(id, {
        name: editingName.trim(),
      });

      toast.success(`Role updated to "${editingName.trim()}"`);

      setEditingId(null);
      setEditingName("");
      fetchRoles();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed");
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"? This will remove it from all users.`)) return;

    try {
      setDeletingId(id);

      await technicalRoleApi.delete(id);

      toast.success(`"${name}" deleted`);
      fetchRoles();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] w-full">
        <div className="w-full space-y-6 px-3 sm:px-4 lg:px-8 py-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-800">Technical Roles</h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">Define roles for your team.</p>
          </div>

          <div className="bg-white/40 backdrop-blur-sm rounded-2xl sm:rounded-3xl p-3 sm:p-6 border border-white/60 w-full space-y-4 sm:space-y-5 shadow-sm">
            {user?.role === "OWNER" && (
              <form onSubmit={handleCreate} className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full">
                <Input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g., Frontend Developer"
                  className={inputCls + " flex-1 min-w-0"}
                />

                <Button
                  type="submit"
                  disabled={creating || !newName.trim()}
                  className="bg-gradient-to-r from-[#8a9df0] via-[#a78bfa] to-[#F995E1] text-white rounded-xl px-4 sm:px-6 h-11 shrink-0 shadow-md hover:shadow-lg hover:opacity-95 transition-all w-full sm:w-auto"
                >
                  {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus size={18} />}
                  <span className="sm:hidden ml-2 text-sm">Add</span>
                  <span className="hidden sm:inline ml-2 text-sm">Add Role</span>
                </Button>
              </form>
            )}

            {loading ? (
              <div className="flex justify-center py-12 w-full">
                <Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" />
              </div>
            ) : roles.length === 0 ? (
              <div className="flex flex-col items-center py-12 text-slate-400">
                <Tag size={40} className="text-[#a78bfa] mb-3 opacity-60" />
                <p className="text-sm">No roles found</p>
              </div>
            ) : (
              <div className="space-y-2 sm:space-y-3 w-full mt-3 sm:mt-4">
                {roles.map((r, index) => {
                  const colorClass = roleColors[index % roleColors.length];
                  
                  return (
                    <div
                      key={r.id}
                      className="flex items-center justify-between bg-white/50 backdrop-blur-sm rounded-xl sm:rounded-2xl p-2.5 sm:p-4 border border-white/60 hover:shadow-sm transition-all w-full gap-2"
                    >
                      {editingId === r.id ? (
                        <div className="flex items-center gap-2 sm:gap-3 flex-1 w-full min-w-0">
                          <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl flex items-center justify-center font-bold shrink-0 border text-xs sm:text-sm ${colorClass}`}>
                            {editingName[0]?.toUpperCase() || r.name[0]?.toUpperCase()}
                          </div>
                          <Input
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            className={inputCls + " flex-1 min-w-0 text-sm"}
                            autoFocus
                            onKeyDown={(e) => {
                              if (e.key === "Enter") handleUpdate(r.id);
                              if (e.key === "Escape") handleCancelEdit();
                            }}
                            disabled={updating}
                          />
                          <div className="flex items-center gap-1 shrink-0">
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => handleUpdate(r.id)}
                              disabled={updating || !editingName.trim()}
                              className="text-[#3d7a4a] hover:bg-[#C5F2D0]/50 rounded-lg sm:rounded-xl shrink-0 transition-colors h-8 w-8"
                            >
                              {updating ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={handleCancelEdit}
                              disabled={updating}
                              className="text-slate-400 hover:bg-slate-100 rounded-lg sm:rounded-xl shrink-0 transition-colors h-8 w-8"
                            >
                              <X size={14} />
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                            <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl flex items-center justify-center font-bold shrink-0 border shadow-sm text-xs sm:text-sm ${colorClass}`}>
                              {r.name[0]?.toUpperCase()}
                            </div>
                            <span className="font-medium text-xs sm:text-sm text-slate-800 capitalize truncate">{r.name}</span>
                          </div>
                          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                            <Badge className={`border text-[10px] sm:text-[11px] py-0.5 px-2 sm:py-1 sm:px-2.5 ${colorClass} hidden sm:inline-flex`}>
                              Role
                            </Badge>
                            {user?.role === "OWNER" && (
                              <div className="flex items-center">
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => handleStartEdit(r)}
                                  className="text-slate-400 hover:text-[#8a9df0] hover:bg-[#8a9df0]/10 rounded-lg sm:rounded-xl transition-colors h-8 w-8"
                                >
                                  <Pencil size={14} />
                                </Button>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => handleDelete(r.id, r.name)}
                                  disabled={deletingId === r.id}
                                  className="text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg sm:rounded-xl transition-colors h-8 w-8"
                                >
                                  {deletingId === r.id ? (
                                    <Loader2 size={14} className="animate-spin" />
                                  ) : (
                                    <Trash2 size={14} />
                                  )}
                                </Button>
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default withRoleGuard(RolesPage, {
  allowedRoles: ["OWNER"],
});
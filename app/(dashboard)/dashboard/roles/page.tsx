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
        <div className="w-full">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-800">Technical Roles</h2>
            <p className="text-sm text-slate-500 mt-1">Define roles for your team.</p>
          </div>

          {user?.role === "OWNER" && (
            <form onSubmit={handleCreate} className="flex gap-3 mb-8 w-full">
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g., frontend"
                className="bg-white/50 border-white/60 rounded-xl h-12 flex-1"
              />

              <Button
                type="submit"
                disabled={creating || !newName.trim()}
                className="bg-gradient-to-r from-[#8a9df0] to-[#F995E1] text-white rounded-xl px-6 shrink-0"
              >
                {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus size={18} />}
              </Button>
            </form>
          )}

          {loading ? (
            <div className="flex justify-center py-12 w-full">
              <Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" />
            </div>
          ) : roles.length === 0 ? (
            <div className="bg-white/40 rounded-3xl p-12 text-center w-full">
              <Tag className="h-16 w-16 text-[#8a9df0]/50 mx-auto mb-4" />
              <h3 className="text-lg font-semibold">No roles</h3>
            </div>
          ) : (
            <div className="space-y-3 w-full">
              {roles.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between bg-white/40 rounded-2xl p-4 border w-full"
                >
                  {editingId === r.id ? (
                    <div className="flex items-center gap-3 flex-1 w-full">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#8a9df0]/20 to-[#E3D7FF]/20 flex items-center justify-center text-[#8a9df0] font-bold shrink-0">
                        {editingName[0]?.toUpperCase() || r.name[0]?.toUpperCase()}
                      </div>
                      <Input
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        className="bg-white/50 border-white/60 rounded-xl h-10 flex-1"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleUpdate(r.id);
                          if (e.key === "Escape") handleCancelEdit();
                        }}
                        disabled={updating}
                      />
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleUpdate(r.id)}
                        disabled={updating || !editingName.trim()}
                        className="text-green-600 hover:bg-green-50 rounded-xl shrink-0"
                      >
                        {updating ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={handleCancelEdit}
                        disabled={updating}
                        className="text-slate-400 hover:bg-slate-100 rounded-xl shrink-0"
                      >
                        <X size={16} />
                      </Button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#8a9df0]/20 to-[#E3D7FF]/20 flex items-center justify-center text-[#8a9df0] font-bold shrink-0">
                          {r.name[0]?.toUpperCase()}
                        </div>
                        <span className="font-medium text-slate-800 capitalize truncate">{r.name}</span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <Badge className="bg-[#8a9df0]/10 text-[#8a9df0] border-0">Role</Badge>
                        {user?.role === "OWNER" && (
                          <div className="flex items-center ml-2">
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => handleStartEdit(r)}
                              className="text-slate-400 hover:text-[#8a9df0] hover:bg-[#8a9df0]/10 rounded-xl"
                            >
                              <Pencil size={14} />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => handleDelete(r.id, r.name)}
                              disabled={deletingId === r.id}
                              className="text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl"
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
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
export default withRoleGuard(RolesPage, {
  allowedRoles: ["OWNER"],
});
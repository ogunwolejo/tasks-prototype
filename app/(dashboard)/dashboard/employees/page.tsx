"use client";

import { useEffect, useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { authApi, technicalRoleApi } from "@/services/auth.service";
import { useUserStore } from "@/stores/useUserStore";
import { TechnicalRole } from "@/types/auth.types";
import { toast } from "sonner";
import {
  Search,
  Loader2,
  UserPlus,
  Mail,
  User,
  X,
  Monitor,
  Server,
  Code,
  Palette,
  Wrench,
  Bug,
  ChevronDown,
  Pencil,
} from "lucide-react";

const roleIcons: Record<string, any> = {
  frontend: Monitor,
  backend: Server,
  fullstack: Code,
  designer: Palette,
  qa: Bug,
  devops: Wrench,
};

const roleColors: Record<string, string> = {
  frontend: "from-blue-400 to-cyan-400 text-blue-700",
  backend: "from-green-400 to-emerald-400 text-green-700",
  fullstack: "from-purple-400 to-violet-400 text-purple-700",
  designer: "from-pink-400 to-rose-400 text-pink-700",
  qa: "from-yellow-400 to-amber-400 text-yellow-700",
  devops: "from-orange-400 to-red-400 text-orange-700",
};

export default function EmployeesPage() {
  const { user } = useUserStore();

  const [employees, setEmployees] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const [roles, setRoles] = useState<TechnicalRole[]>([]);

  const [registerForm, setRegisterForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    role: "EMPLOYEE" as "EMPLOYEE" | "SUPPORTER" | "OWNER",
    technicalRoleIds: [] as string[],
  });

  const [editForm, setEditForm] = useState({
    userId: "",
    firstName: "",
    lastName: "",
    role: "EMPLOYEE" as "EMPLOYEE" | "SUPPORTER" | "OWNER",
    status: "ACTIVE" as "ACTIVE" | "INACTIVE",
    technicalRoleIds: [] as string[],
  });

  const [registering, setRegistering] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [registerDropdownOpen, setRegisterDropdownOpen] = useState(false);
  const [editDropdownOpen, setEditDropdownOpen] = useState(false);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [emps, rls] = await Promise.all([
        authApi.getAllUsers(),
        technicalRoleApi.getAll(),
      ]);
      setEmployees(emps);
      setFiltered(emps);
      setRoles(rls);
    } catch {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  useEffect(() => {
    if (!search.trim()) {
      setFiltered(employees);
      return;
    }
    const q = search.toLowerCase();
    setFiltered(
      employees.filter(
        (e) =>
          e.firstName?.toLowerCase().includes(q) ||
          e.lastName?.toLowerCase().includes(q) ||
          e.email?.toLowerCase().includes(q)
      )
    );
  }, [search, employees]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSearchDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleRegisterRole = (id: string) =>
    setRegisterForm((f) => ({
      ...f,
      technicalRoleIds: f.technicalRoleIds.includes(id)
        ? f.technicalRoleIds.filter((i) => i !== id)
        : [...f.technicalRoleIds, id],
    }));

  const toggleEditRole = (id: string) =>
    setEditForm((f) => ({
      ...f,
      technicalRoleIds: f.technicalRoleIds.includes(id)
        ? f.technicalRoleIds.filter((i) => i !== id)
        : [...f.technicalRoleIds, id],
    }));

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!registerForm.email.trim() || !registerForm.firstName.trim() || !registerForm.lastName.trim()) {
      return toast.error("All fields are required");
    }
    try {
      setRegistering(true);
      await authApi.register(registerForm);
      toast.success("Registered!");
      setShowRegisterModal(false);
      setRegisterForm({
        firstName: "",
        lastName: "",
        email: "",
        role: "EMPLOYEE",
        technicalRoleIds: [],
      });
      fetchAll();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed");
    } finally {
      setRegistering(false);
    }
  };

  const handleStartEdit = (emp: any) => {
    setEditForm({
      userId: emp.id,
      firstName: emp.firstName,
      lastName: emp.lastName,
      role: emp.role,
      status: emp.status,
      technicalRoleIds: emp.technicalRoles?.map((tr: any) => tr.technicalRole.id) || [],
    });
    setShowEditModal(true);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editForm.firstName.trim() || !editForm.lastName.trim()) {
      return toast.error("Name fields are required");
    }
    try {
      setUpdating(true);
      await authApi.updateUser(editForm.userId, {
        firstName: editForm.firstName,
        lastName: editForm.lastName,
        role: editForm.role,
        status: editForm.status,
        technicalRoleIds: editForm.technicalRoleIds,
      });
      toast.success("User updated!");
      setShowEditModal(false);
      fetchAll();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed");
    } finally {
      setUpdating(false);
    }
  };

  const handleSelectFromDropdown = (emp: any) => {
    setSearch(`${emp.firstName} ${emp.lastName}`);
    setShowSearchDropdown(false);
  };

  return (
    <>
      <div className="flex flex-col h-full">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Employees</h2>
            <p className="text-sm text-slate-500 mt-1">Manage your team members and their roles.</p>
          </div>
          {user?.role === "OWNER" && (
            <Button
              onClick={() => {
                setShowRegisterModal(true);
                fetchAll();
              }}
              className="bg-gradient-to-r from-[#8a9df0] to-[#F995E1] hover:opacity-90 text-white rounded-xl shadow-lg"
            >
              <UserPlus className="mr-2 h-4 w-4" />
              Register
            </Button>
          )}
        </div>

        <div className="mb-6">
          <div className="relative max-w-md" ref={searchRef}>
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 z-10" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setShowSearchDropdown(true);
              }}
              onFocus={() => setShowSearchDropdown(true)}
              placeholder="Search by name, email, or role..."
              className="pl-10 pr-10 bg-white/50 border-white/60 rounded-xl h-12"
            />
            {search && (
              <button
                onClick={() => {
                  setSearch("");
                  setShowSearchDropdown(false);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 z-10"
              >
                <X size={16} />
              </button>
            )}

            {showSearchDropdown && (
              <div className="absolute z-20 mt-1 w-full bg-white rounded-2xl border border-white/60 shadow-xl max-h-64 overflow-y-auto">
                {employees.length === 0 ? (
                  <p className="text-sm text-slate-400 text-center py-6">No users found</p>
                ) : (
                  employees
                    .filter((emp) => {
                      if (!search.trim()) return true;
                      const q = search.toLowerCase();
                      return (
                        emp.firstName?.toLowerCase().includes(q) ||
                        emp.lastName?.toLowerCase().includes(q) ||
                        emp.email?.toLowerCase().includes(q) ||
                        emp.role?.toLowerCase().includes(q)
                      );
                    })
                    .map((emp) => (
                      <button
                        key={emp.id}
                        onClick={() => handleSelectFromDropdown(emp)}
                        className="w-full flex items-center gap-3 p-3 hover:bg-[#8a9df0]/5 transition-colors text-left border-b border-white/40 last:border-0"
                      >
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#8a9df0]/20 to-[#E3D7FF]/20 flex items-center justify-center text-[#8a9df0] font-bold text-sm shrink-0">
                          {emp.firstName?.[0]}{emp.lastName?.[0]}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-slate-800 text-sm">
                            {emp.firstName} {emp.lastName}
                          </p>
                          <p className="text-xs text-slate-500 truncate">{emp.email}</p>
                        </div>
                        <Badge
                          className={`${
                            emp.role === "OWNER"
                              ? "bg-amber-100 text-amber-700"
                              : emp.role === "SUPPORTER"
                              ? "bg-purple-100 text-purple-700"
                              : "bg-[#8a9df0]/10 text-[#8a9df0]"
                          } border-0 text-xs shrink-0`}
                        >
                          {emp.role}
                        </Badge>
                      </button>
                    ))
                )}
              </div>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white/40 rounded-3xl p-12 text-center">
            <User className="h-16 w-16 text-[#8a9df0]/50 mx-auto mb-4" />
            <h3 className="text-lg font-semibold">No employees found</h3>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((emp) => (
              <div key={emp.id} className="flex items-center justify-between bg-white/40 rounded-2xl p-4 border border-white/40">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#8a9df0]/20 to-[#E3D7FF]/20 flex items-center justify-center text-[#8a9df0] font-bold">
                    {emp.firstName?.[0]}{emp.lastName?.[0]}
                  </div>
                  <div>
                    <p className="font-medium text-slate-800">{emp.firstName} {emp.lastName}</p>
                    <p className="text-xs text-slate-500"><Mail size={12} /> {emp.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {(emp.technicalRoles || []).map((tr: any) => {
                    const Icon = roleIcons[tr.technicalRole.name.toLowerCase()] || Code;
                    return (
                      <Badge key={tr.technicalRole.id} className={`bg-gradient-to-r ${roleColors[tr.technicalRole.name.toLowerCase()] || "from-[#8a9df0]/30 to-[#E3D7FF]/30"} border shadow-sm gap-1`}>
                        <Icon size={12} />{tr.technicalRole.name}
                      </Badge>
                    );
                  })}
                  <Badge className={`${emp.role === "OWNER" ? "bg-amber-100 text-amber-700" : emp.role === "SUPPORTER" ? "bg-purple-100 text-purple-700" : "bg-[#8a9df0]/10 text-[#8a9df0]"} border-0 ml-2`}>
                    {emp.role}
                  </Badge>
                  <Badge className={`${emp.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-700"} border-0`}>
                    {emp.status}
                  </Badge>
                  {user?.role === "OWNER" && (
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleStartEdit(emp)}
                      className="text-slate-400 hover:text-[#8a9df0] hover:bg-[#8a9df0]/10 rounded-xl ml-1"
                    >
                      <Pencil size={14} />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Register Modal */}
      {showRegisterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowRegisterModal(false)} />
          <div className="relative bg-white rounded-3xl shadow-2xl border border-white/60 w-full max-w-lg p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
            <button onClick={() => setShowRegisterModal(false)} className="absolute top-4 right-4 text-slate-400"><X size={20} /></button>
            <div className="text-center mb-6">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#8a9df0]/20 to-[#E3D7FF]/20 flex items-center justify-center mx-auto mb-3">
                <UserPlus size={28} className="text-[#8a9df0]" />
              </div>
              <h3 className="text-xl font-bold text-slate-800">Register User</h3>
              <p className="text-sm text-slate-500">Password auto-generated & emailed</p>
            </div>
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 ml-1">First Name *</label>
                  <Input value={registerForm.firstName} onChange={(e) => setRegisterForm({ ...registerForm, firstName: e.target.value })} placeholder="John" className="bg-white/50 border-white/60 rounded-xl h-12" required disabled={registering} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 ml-1">Last Name *</label>
                  <Input value={registerForm.lastName} onChange={(e) => setRegisterForm({ ...registerForm, lastName: e.target.value })} placeholder="Doe" className="bg-white/50 border-white/60 rounded-xl h-12" required disabled={registering} />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 ml-1">Email *</label>
                <Input type="email" value={registerForm.email} onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })} placeholder="john@example.com" className="bg-white/50 border-white/60 rounded-xl h-12" required disabled={registering} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 ml-1">Main Role *</label>
                <div className="flex gap-2">
                  {(["OWNER", "EMPLOYEE", "SUPPORTER"] as const).map((r) => (
                    <Button key={r} type="button" variant={registerForm.role === r ? "default" : "outline"} onClick={() => setRegisterForm({ ...registerForm, role: r })} disabled={registering} className={`flex-1 rounded-xl h-12 ${registerForm.role === r ? "bg-[#8a9df0] text-white" : ""}`}>
                      {r}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 ml-1">Technical Roles</label>
                <div className="relative">
                  <button type="button" onClick={() => setRegisterDropdownOpen(!registerDropdownOpen)} disabled={registering} className="w-full h-12 bg-white/50 border border-white/60 rounded-xl px-4 flex items-center justify-between text-slate-800 disabled:opacity-50">
                    <span className="text-sm">{registerForm.technicalRoleIds.length > 0 ? `${registerForm.technicalRoleIds.length} selected` : "Select roles..."}</span>
                    <ChevronDown size={16} className={`transition-transform ${registerDropdownOpen ? "rotate-180" : ""}`} />
                  </button>
                  {registerDropdownOpen && (
                    <div className="absolute z-10 mt-1 w-full bg-white rounded-2xl border border-white/60 shadow-xl max-h-48 overflow-y-auto p-2">
                      {roles.length === 0 && <p className="text-sm text-slate-400 text-center py-2">No roles defined yet</p>}
                      {roles.map((r) => (
                        <button key={r.id} type="button" onClick={() => toggleRegisterRole(r.id)} className={`w-full flex items-center gap-3 p-2.5 rounded-xl text-left text-sm transition-colors ${registerForm.technicalRoleIds.includes(r.id) ? "bg-[#8a9df0]/10 text-[#8a9df0] font-medium" : "text-slate-600 hover:bg-white/50"}`}>
                          <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center ${registerForm.technicalRoleIds.includes(r.id) ? "bg-[#8a9df0] border-[#8a9df0]" : "border-slate-300"}`}>
                            {registerForm.technicalRoleIds.includes(r.id) && (
                              <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M10 3L4.5 8.5L2 6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                            )}
                          </div>
                          <span className="capitalize">{r.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {registerForm.technicalRoleIds.length > 0 && (
                  <div className="flex gap-1 flex-wrap mt-2">
                    {registerForm.technicalRoleIds.map((id) => {
                      const r = roles.find((role) => role.id === id);
                      return r ? (
                        <Badge key={id} className="bg-[#8a9df0]/10 text-[#8a9df0] border-0 gap-1">
                          <X size={12} className="cursor-pointer hover:text-red-500" onClick={() => toggleRegisterRole(id)} />{r.name}
                        </Badge>
                      ) : null;
                    })}
                  </div>
                )}
              </div>
              <div className="pt-4 flex gap-3">
                <Button type="button" variant="ghost" onClick={() => setShowRegisterModal(false)} className="flex-1 rounded-xl text-slate-600 hover:bg-slate-100" disabled={registering}>Cancel</Button>
                <Button type="submit" disabled={registering} className="flex-1 bg-gradient-to-r from-[#8a9df0] to-[#F995E1] hover:opacity-90 text-white rounded-xl shadow-md shadow-[#8a9df0]/20">
                  {registering ? <Loader2 className="h-4 w-4 animate-spin" /> : "Register"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowEditModal(false)} />
          <div className="relative bg-white rounded-3xl shadow-2xl border border-white/60 w-full max-w-lg p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
            <button onClick={() => setShowEditModal(false)} className="absolute top-4 right-4 text-slate-400"><X size={20} /></button>
            <div className="text-center mb-6">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#8a9df0]/20 to-[#E3D7FF]/20 flex items-center justify-center mx-auto mb-3">
                <Pencil size={28} className="text-[#8a9df0]" />
              </div>
              <h3 className="text-xl font-bold text-slate-800">Edit User</h3>
              <p className="text-sm text-slate-500">Update employee information and roles</p>
            </div>
            <form onSubmit={handleUpdate} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 ml-1">First Name *</label>
                  <Input value={editForm.firstName} onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })} placeholder="First name" className="bg-white/50 border-white/60 rounded-xl h-12" required disabled={updating} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 ml-1">Last Name *</label>
                  <Input value={editForm.lastName} onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })} placeholder="Last name" className="bg-white/50 border-white/60 rounded-xl h-12" required disabled={updating} />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 ml-1">Main Role</label>
                <div className="flex gap-2">
                  {(["OWNER", "EMPLOYEE", "SUPPORTER"] as const).map((r) => (
                    <Button key={r} type="button" variant={editForm.role === r ? "default" : "outline"} onClick={() => setEditForm({ ...editForm, role: r })} disabled={updating} className={`flex-1 rounded-xl h-12 ${editForm.role === r ? "bg-[#8a9df0] text-white" : ""}`}>
                      {r}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 ml-1">Status</label>
                <div className="flex gap-2">
                  {(["ACTIVE", "INACTIVE"] as const).map((s) => (
                    <Button key={s} type="button" variant={editForm.status === s ? "default" : "outline"} onClick={() => setEditForm({ ...editForm, status: s })} disabled={updating} className={`flex-1 rounded-xl h-12 ${editForm.status === s ? (s === "ACTIVE" ? "bg-green-500 text-white" : "bg-slate-500 text-white") : ""}`}>
                      {s}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 ml-1">Technical Roles</label>
                <div className="relative">
                  <button type="button" onClick={() => setEditDropdownOpen(!editDropdownOpen)} disabled={updating} className="w-full h-12 bg-white/50 border border-white/60 rounded-xl px-4 flex items-center justify-between text-slate-800 disabled:opacity-50">
                    <span className="text-sm">{editForm.technicalRoleIds.length > 0 ? `${editForm.technicalRoleIds.length} selected` : "Select roles..."}</span>
                    <ChevronDown size={16} className={`transition-transform ${editDropdownOpen ? "rotate-180" : ""}`} />
                  </button>
                  {editDropdownOpen && (
                    <div className="absolute z-10 mt-1 w-full bg-white rounded-2xl border border-white/60 shadow-xl max-h-48 overflow-y-auto p-2">
                      {roles.length === 0 && <p className="text-sm text-slate-400 text-center py-2">No roles defined yet</p>}
                      {roles.map((r) => (
                        <button key={r.id} type="button" onClick={() => toggleEditRole(r.id)} className={`w-full flex items-center gap-3 p-2.5 rounded-xl text-left text-sm transition-colors ${editForm.technicalRoleIds.includes(r.id) ? "bg-[#8a9df0]/10 text-[#8a9df0] font-medium" : "text-slate-600 hover:bg-white/50"}`}>
                          <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center ${editForm.technicalRoleIds.includes(r.id) ? "bg-[#8a9df0] border-[#8a9df0]" : "border-slate-300"}`}>
                            {editForm.technicalRoleIds.includes(r.id) && (
                              <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M10 3L4.5 8.5L2 6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                            )}
                          </div>
                          <span className="capitalize">{r.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {editForm.technicalRoleIds.length > 0 && (
                  <div className="flex gap-1 flex-wrap mt-2">
                    {editForm.technicalRoleIds.map((id) => {
                      const r = roles.find((role) => role.id === id);
                      return r ? (
                        <Badge key={id} className="bg-[#8a9df0]/10 text-[#8a9df0] border-0 gap-1">
                          <X size={12} className="cursor-pointer hover:text-red-500" onClick={() => toggleEditRole(id)} />{r.name}
                        </Badge>
                      ) : null;
                    })}
                  </div>
                )}
              </div>
              <div className="pt-4 flex gap-3">
                <Button type="button" variant="ghost" onClick={() => setShowEditModal(false)} className="flex-1 rounded-xl text-slate-600 hover:bg-slate-100" disabled={updating}>Cancel</Button>
                <Button type="submit" disabled={updating} className="flex-1 bg-gradient-to-r from-[#8a9df0] to-[#F995E1] hover:opacity-90 text-white rounded-xl shadow-md shadow-[#8a9df0]/20">
                  {updating ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Changes"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
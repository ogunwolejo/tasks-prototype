"use client";

import { useEffect, useState } from "react";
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
  ChevronDown
} from "lucide-react";

const roleIcons: Record<string, any> = {
  frontend: Monitor,
  backend: Server,
  fullstack: Code,
  designer: Palette,
  qa: Bug,
  devops: Wrench
};

const roleColors: Record<string, string> = {
  frontend: "from-blue-400 to-cyan-400 text-blue-700",
  backend: "from-green-400 to-emerald-400 text-green-700",
  fullstack: "from-purple-400 to-violet-400 text-purple-700",
  designer: "from-pink-400 to-rose-400 text-pink-700",
  qa: "from-yellow-400 to-amber-400 text-yellow-700",
  devops: "from-orange-400 to-red-400 text-orange-700"
};

export default function EmployeesPage() {
  const { user } = useUserStore();

  const [employees, setEmployees] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);

  const [roles, setRoles] = useState<TechnicalRole[]>([]);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    role: "EMPLOYEE" as "EMPLOYEE" | "SUPPORTER" | "OWNER",
    technicalRoleIds: [] as string[],
  });

  const [registering, setRegistering] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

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

  const toggleRole = (id: string) =>
    setForm((f) => ({
      ...f,
      technicalRoleIds: f.technicalRoleIds.includes(id)
        ? f.technicalRoleIds.filter((i) => i !== id)
        : [...f.technicalRoleIds, id],
    }));

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email.trim() || !form.firstName.trim() || !form.lastName.trim()) {
      return toast.error("All fields are required");
    }
    try {
      setRegistering(true);
      await authApi.register(form);
      toast.success("Registered!");
      setShowModal(false);
      setForm({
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

  return (
    <>
      <div className="flex flex-col h-full">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Employees</h2>
            <p className="text-sm text-slate-500 mt-1">
              Manage your team members and their roles.
            </p>
          </div>

          {user?.role === "OWNER" && (
            <Button
              onClick={() => {
                setShowModal(true);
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
          <div className="relative max-w-md">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              className="pl-10 pr-10 bg-white/50 border-white/60 rounded-xl h-12"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              >
                <X size={16} />
              </button>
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
              <div
                key={emp.id}
                className="flex items-center justify-between bg-white/40 rounded-2xl p-4 border border-white/40"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#8a9df0]/20 to-[#E3D7FF]/20 flex items-center justify-center text-[#8a9df0] font-bold">
                    {emp.firstName?.[0]}
                    {emp.lastName?.[0]}
                  </div>
                  <div>
                    <p className="font-medium text-slate-800">
                      {emp.firstName} {emp.lastName}
                    </p>
                    <p className="text-xs text-slate-500">
                      <Mail size={12} /> {emp.email}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {(emp.technicalRoles || []).map((tr: any) => {
                    const Icon =
                      roleIcons[tr.technicalRole.name.toLowerCase()] || Code;
                    return (
                      <Badge
                        key={tr.technicalRole.id}
                        className={`bg-gradient-to-r ${
                          roleColors[tr.technicalRole.name.toLowerCase()] ||
                          "from-[#8a9df0]/30 to-[#E3D7FF]/30"
                        } border shadow-sm gap-1`}
                      >
                        <Icon size={12} />
                        {tr.technicalRole.name}
                      </Badge>
                    );
                  })}
                  <Badge
                    className={`${
                      emp.role === "OWNER"
                        ? "bg-amber-100 text-amber-700"
                        : emp.role === "SUPPORTER"
                        ? "bg-purple-100 text-purple-700"
                        : "bg-[#8a9df0]/10 text-[#8a9df0]"
                    } border-0 ml-2`}
                  >
                    {emp.role}
                  </Badge>
                  <Badge
                    className={`${
                      emp.status === "ACTIVE"
                        ? "bg-green-100 text-green-700"
                        : "bg-slate-100 text-slate-700"
                    } border-0`}
                  >
                    {emp.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setShowModal(false)}
          />
          <div className="relative bg-white rounded-3xl shadow-2xl border border-white/60 w-full max-w-lg p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-slate-400"
            >
              <X size={20} />
            </button>

            <div className="text-center mb-6">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#8a9df0]/20 to-[#E3D7FF]/20 flex items-center justify-center mx-auto mb-3">
                <UserPlus size={28} className="text-[#8a9df0]" />
              </div>
              <h3 className="text-xl font-bold text-slate-800">
                Register User
              </h3>
              <p className="text-sm text-slate-500">
                Password auto-generated & emailed
              </p>
            </div>

            <form onSubmit={handleRegister} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 ml-1">
                    First Name *
                  </label>
                  <Input
                    value={form.firstName}
                    onChange={(e) =>
                      setForm({ ...form, firstName: e.target.value })
                    }
                    placeholder="John"
                    className="bg-white/50 border-white/60 rounded-xl h-12"
                    required
                    disabled={registering}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 ml-1">
                    Last Name *
                  </label>
                  <Input
                    value={form.lastName}
                    onChange={(e) =>
                      setForm({ ...form, lastName: e.target.value })
                    }
                    placeholder="Doe"
                    className="bg-white/50 border-white/60 rounded-xl h-12"
                    required
                    disabled={registering}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 ml-1">
                  Email *
                </label>
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                  }
                  placeholder="john@example.com"
                  className="bg-white/50 border-white/60 rounded-xl h-12"
                  required
                  disabled={registering}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 ml-1">
                  Main Role *
                </label>
                <div className="flex gap-2">
                  {(["OWNER", "EMPLOYEE", "SUPPORTER"] as const).map((r) => (
                    <Button
                      key={r}
                      type="button"
                      variant={form.role === r ? "default" : "outline"}
                      onClick={() => setForm({ ...form, role: r })}
                      disabled={registering}
                      className={`flex-1 rounded-xl h-12 ${
                        form.role === r ? "bg-[#8a9df0] text-white" : ""
                      }`}
                    >
                      {r}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 ml-1">
                  Technical Roles
                </label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    disabled={registering}
                    className="w-full h-12 bg-white/50 border border-white/60 rounded-xl px-4 flex items-center justify-between text-slate-800 disabled:opacity-50"
                  >
                    <span className="text-sm">
                      {form.technicalRoleIds.length > 0
                        ? `${form.technicalRoleIds.length} selected`
                        : "Select roles..."}
                    </span>
                    <ChevronDown
                      size={16}
                      className={`transition-transform ${
                        dropdownOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {dropdownOpen && (
                    <div className="absolute z-10 mt-1 w-full bg-white rounded-2xl border border-white/60 shadow-xl max-h-48 overflow-y-auto p-2">
                      {roles.length === 0 && (
                        <p className="text-sm text-slate-400 text-center py-2">
                          No roles defined yet
                        </p>
                      )}
                      {roles.map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => toggleRole(r.id)}
                          className={`w-full flex items-center gap-3 p-2.5 rounded-xl text-left text-sm transition-colors ${
                            form.technicalRoleIds.includes(r.id)
                              ? "bg-[#8a9df0]/10 text-[#8a9df0] font-medium"
                              : "text-slate-600 hover:bg-white/50"
                          }`}
                        >
                          <div
                            className={`w-5 h-5 rounded-md border-2 flex items-center justify-center ${
                              form.technicalRoleIds.includes(r.id)
                                ? "bg-[#8a9df0] border-[#8a9df0]"
                                : "border-slate-300"
                            }`}
                          >
                            {form.technicalRoleIds.includes(r.id) && (
                              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                <path d="M10 3L4.5 8.5L2 6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                            )}
                          </div>
                          <span className="capitalize">{r.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {form.technicalRoleIds.length > 0 && (
                  <div className="flex gap-1 flex-wrap mt-2">
                    {form.technicalRoleIds.map((id) => {
                      const r = roles.find((role) => role.id === id);
                      return r ? (
                        <Badge
                          key={id}
                          className="bg-[#8a9df0]/10 text-[#8a9df0] border-0 gap-1"
                        >
                          <X
                            size={12}
                            className="cursor-pointer hover:text-red-500"
                            onClick={() => toggleRole(id)}
                          />
                          {r.name}
                        </Badge>
                      ) : null;
                    })}
                  </div>
                )}
              </div>

              <div className="pt-4 flex gap-3">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setShowModal(false)}
                  className="flex-1 rounded-xl text-slate-600 hover:bg-slate-100"
                  disabled={registering}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={registering}
                  className="flex-1 bg-gradient-to-r from-[#8a9df0] to-[#F995E1] hover:opacity-90 text-white rounded-xl shadow-md shadow-[#8a9df0]/20"
                >
                  {registering ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Register"
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
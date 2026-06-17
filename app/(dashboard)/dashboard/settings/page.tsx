"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Lock, Loader2, KeyRound } from "lucide-react";
import { authApi } from "@/services/auth.service";
import { useUserStore } from "@/stores/useUserStore";
import { useRouter } from "next/navigation";

export default function ChangePasswordPage() {
  const router = useRouter();
  const { user, clearUser } = useUserStore();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentPassword || !newPassword || !confirmPassword) {
      return toast.error("All fields required");
    }

    if (newPassword !== confirmPassword) {
      return toast.error("Passwords don't match");
    }

    if (newPassword.length < 6) {
      return toast.error("Min 6 characters");
    }

    try {
      setLoading(true);

      await authApi.changePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });

      toast.success("Password changed. Login again.");

      clearUser();
      router.push("/auth/login");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">

      <div className="flex-1 overflow-y-auto max-w-lg mx-auto">

        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-800">
            Change Password
          </h2>

          <p className="text-sm text-slate-500">
            Logged in as {user?.email}
          </p>
        </div>

        <div className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-3xl p-6 sm:p-8 shadow-xl">

          <form onSubmit={handleSubmit} className="space-y-5">

            <div className="space-y-2">
              <label className="text-sm font-medium ml-1">
                Current Password
              </label>

              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <Input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Current"
                  className="pl-10 bg-white/50 border-white/60 rounded-xl h-12"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium ml-1">
                New Password
              </label>

              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <Input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 6 chars"
                  className="pl-10 bg-white/50 border-white/60 rounded-xl h-12"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium ml-1">
                Confirm
              </label>

              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <Input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter"
                  className="pl-10 bg-white/50 border-white/60 rounded-xl h-12"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-[#8a9df0] to-[#F995E1] text-white rounded-xl h-12"
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                "Change Password"
              )}
            </Button>

          </form>
        </div>
      </div>
    </div>
  );
}

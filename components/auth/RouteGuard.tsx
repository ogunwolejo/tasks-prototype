"use client";

import { useRouter } from "next/navigation";
import { useRoleAccess } from "@/hooks/useRoleAccess";
import { Loader2, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

interface RouteGuardProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function RouteGuard({ children, fallback }: RouteGuardProps) {
  const router = useRouter();
  const { user, role, canAccess, isLoading } = useRoleAccess();  

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-4">
          <ShieldAlert className="h-16 w-16 text-red-400 mx-auto" />
          <h2 className="text-xl font-bold text-slate-800">Not Logged In</h2>
          <p className="text-sm text-slate-500">Please login to access this page.</p>
          <Button onClick={() => router.push("/auth/login")} className="bg-[#8a9df0] text-white rounded-xl">
            Go to Login
          </Button>
        </div>
      </div>
    );
  }

  if (!canAccess) {
    if (fallback) return <>{fallback}</>;

    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-4">
          <ShieldAlert className="h-16 w-16 text-amber-400 mx-auto" />
          <h2 className="text-xl font-bold text-slate-800">Access Denied</h2>
          <p className="text-sm text-slate-500">
            You don't have permission to access this page as <span className="font-semibold text-[#8a9df0]">{role}</span>.
          </p>
          <Button onClick={() => router.push("/dashboard")} className="bg-[#8a9df0] text-white rounded-xl">
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
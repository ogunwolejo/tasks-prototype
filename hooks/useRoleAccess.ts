// hooks/useRoleAccess.ts
"use client";

import { useMemo } from "react";
import { usePathname } from "next/navigation";
import { useUserStore } from "@/stores/useUserStore";
import { hasAccess, getAllowedRoutes, type UserRole } from "@/config/role-permissions";

export function useRoleAccess() {
  const pathname = usePathname();
  const { user, isLoading } = useUserStore(); 

  const role = (user?.role as UserRole) || null;

  const canAccess = useMemo(() => {
    if (!role) return false;
    return hasAccess(role, pathname);
  }, [role, pathname]);

  const allowedRoutes = useMemo(() => {
    if (!role) return [];
    return getAllowedRoutes(role);
  }, [role]);

  const canAccessRoute = (route: string) => {
    if (!role) return false;
    return hasAccess(role, route);
  };

  return {
    user,               
    role,
    isLoading,           
    canAccess,           
    canAccessRoute,      
    allowedRoutes,       
    isOwner: role === "OWNER",
    isEmployee: role === "EMPLOYEE",
    isSupporter: role === "SUPPORTER",
  };
}
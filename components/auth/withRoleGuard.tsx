"use client";

import { ComponentType } from "react";
import { RouteGuard } from "./RouteGuard";
import { UserRole } from "@/config/role-permissions";

interface WithRoleGuardOptions {
  allowedRoles?: UserRole[];     
  redirectTo?: string;            
  showFallback?: boolean;       
}

export function withRoleGuard<P extends object>(
  Component: ComponentType<P>,
  options: WithRoleGuardOptions = {}
) {
  function WrappedComponent(props: P) {
    return (
      <RouteGuard>
        <Component {...props} />
      </RouteGuard>
    );
  }

  WrappedComponent.displayName = `withRoleGuard(${Component.displayName || Component.name || "Component"})`;

  return WrappedComponent;
}
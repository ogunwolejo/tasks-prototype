"use client";

import { useState, useEffect, useRef } from "react";
import { taskPageTitle } from "@/config/project-task-navigation";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Header } from "@/components/dashboard/Header";
import { useUserStore } from "@/stores/useUserStore";
import { Loader2 } from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import { RouteGuard } from "@/components/auth/RouteGuard";

function getInitialCollapsedState(): boolean {
  if (typeof window === "undefined") return false;
  const savedState = localStorage.getItem("sidebar-collapsed");
  if (savedState !== null) return savedState === "true";
  const width = window.innerWidth;
  if (width >= 1024 && width < 1400) return true;
  if (width >= 1400) return false;
  return false;
}

const tabRoutes: Record<string, string> = {
  Dashboard: "/dashboard",
  Summary: "/dashboard/summary",
  Reports: "/dashboard/reports",
  Projects: "/dashboard/projects",
  "Tasks - All": "/dashboard/daily-tasks",
  "Tasks - New": "/dashboard/daily-tasks/new",
  "Issues & Bugs": "/dashboard/issues",
  Tickets: "/dashboard/tickets",
  Team: "/dashboard/team",
  Employees: "/dashboard/employees",
  "Technical Roles": "/dashboard/roles",
  Sessions: "/dashboard/sessions",
};

function getActiveTabFromPath(pathname: string): string {
  const taskTitle = taskPageTitle(pathname);
  if (taskTitle) return taskTitle;
  if (pathname.startsWith("/dashboard/summary")) return "Summary";
  if (pathname.startsWith("/dashboard/reports")) return "Reports";
  if (pathname.startsWith("/dashboard/projects")) return "Projects";
  if (pathname.startsWith("/dashboard/employees")) return "Employees";
  if (pathname.startsWith("/dashboard/team")) return "Team";
  if (pathname.startsWith("/dashboard/roles")) return "Technical Roles";
  if (pathname.startsWith("/dashboard/daily-tasks/new")) return "Tasks - New";
  if (pathname.startsWith("/dashboard/daily-tasks")) return "Tasks - All";
  if (pathname.startsWith("/dashboard/issues")) return "Issues & Bugs";
  if (pathname.startsWith("/dashboard/tickets")) return "Tickets";
  if (pathname.startsWith("/dashboard/sessions")) return "Sessions";
  return "Dashboard";
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(getInitialCollapsedState);
  const [isMounted, setIsMounted] = useState(false);

  const { user, isLoading, error, fetchUser } = useUserStore();
  const hasFetched = useRef(false);

  useEffect(() => { setIsMounted(true); }, []);

  useEffect(() => {
    if (!isMounted) return;
    const handleResize = () => {
      const width = window.innerWidth;
      const savedState = localStorage.getItem("sidebar-collapsed");
      if (savedState === null) {
        if (width >= 1024 && width < 1400) setIsCollapsed(true);
        else if (width >= 1400) setIsCollapsed(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isMounted]);

  useEffect(() => {
    setActiveTab(getActiveTabFromPath(pathname));
  }, [pathname]);

  useEffect(() => {
    if (!hasFetched.current) {
      hasFetched.current = true;
      fetchUser();
    }
  }, []);

  const handleSetActiveTab = (tab: string) => {
    setActiveTab(tab);
    const route = tabRoutes[tab];
    if (route && route !== pathname) router.push(route);
  };

  const handleToggleCollapse = () => {
    const newState = !isCollapsed;
    setIsCollapsed(newState);
    localStorage.setItem("sidebar-collapsed", String(newState));
  };

  if (!isMounted) return null;

  if (!user && isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#C0DAFD] via-[#E3D7FF] to-[#D7DAF9] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
          <p className="text-muted-foreground font-medium text-sm">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (error && !user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#C0DAFD] via-[#E3D7FF] to-[#D7DAF9] flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-destructive font-bold">Error fetching user profile</p>
          <button onClick={() => fetchUser(true)} className="text-sm text-primary hover:underline">Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#C0DAFD] via-[#E3D7FF] to-[#D7DAF9] p-2 sm:p-4 flex items-center justify-center">
      <div className="w-full max-w-[1980px] h-[95vh] sm:h-[96vh] rounded-2xl sm:rounded-[2rem] shadow-2xl overflow-hidden flex border-2 sm:border-4 lg:border-5 border-white/80">
        <Sidebar activeTab={activeTab} setActiveTab={handleSetActiveTab} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} isCollapsed={isCollapsed} onToggleCollapse={handleToggleCollapse} />
        <main className="flex-1 flex flex-col overflow-hidden">
          <Header title={activeTab} onMenuClick={() => setSidebarOpen(true)} />
          <div className="flex-1 p-2 sm:p-3 bg-white/30 overflow-hidden lg:rounded-br-3xl">
            <div className="h-full rounded-2xl sm:rounded-3xl bg-white/60 p-4 sm:p-6 lg:p-8 overflow-y-auto custom-scrollbar">
              <RouteGuard>
                {children}
              </RouteGuard>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
// app/dashboard/layout.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Header } from "@/components/dashboard/Header";
import { useUserStore } from "@/stores/useUserStore";
import { Loader2 } from "lucide-react";

// Helper function to get initial collapsed state
function getInitialCollapsedState(): boolean {
  if (typeof window === "undefined") return false;

  const savedState = localStorage.getItem("sidebar-collapsed");

  // If user has saved preference, use it
  if (savedState !== null) {
    return savedState === "true";
  }

  // Otherwise, set default based on screen size
  const width = window.innerWidth;
  if (width >= 1024 && width < 1400) {
    // Small laptops: default COLLAPSED
    return true;
  } else if (width >= 1400) {
    // Large screens: default EXPANDED
    return false;
  }

  // Mobile/tablet: default EXPANDED (doesn't matter in drawer mode)
  return false;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // ── Layout UI State ────────────────────────────────────
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(getInitialCollapsedState);
  const [isMounted, setIsMounted] = useState(false);

  // ── Authentication Guard ───────────────────────────────
  const { user, isLoading, error, fetchUser } = useUserStore();
  const userInitialized = useRef(false);

  // Mark as mounted to prevent hydration mismatch
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Handle window resize - but respect user's manual choice
  useEffect(() => {
    if (!isMounted) return;

    const handleResize = () => {
      const width = window.innerWidth;
      const savedState = localStorage.getItem("sidebar-collapsed");

      // Only auto-adjust if user hasn't manually set a preference
      if (savedState === null) {
        if (width >= 1024 && width < 1400) {
          setIsCollapsed(true);
        } else if (width >= 1400) {
          setIsCollapsed(false);
        }
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isMounted]);

  // Save collapsed state to localStorage when user manually toggles
  const handleToggleCollapse = () => {
    const newState = !isCollapsed;
    setIsCollapsed(newState);
    localStorage.setItem("sidebar-collapsed", String(newState));
  };

  // ── Fetch user (once) ──────────────────────────────────
  useEffect(() => {
    if (userInitialized.current) return;
    if (!user) {
      userInitialized.current = true;
      fetchUser();
    }
  }, [user, fetchUser]);

  // ── Render Guard ───────────────────────────────────────
  // Prevent hydration mismatch flash
  if (!isMounted) {
    return null;
  }

  // Loading state: only when user is not yet fetched and still loading
  if (!user && isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#C0DAFD] via-[#E3D7FF] to-[#D7DAF9] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
          <p className="text-muted-foreground font-medium text-sm">
            Loading your dashboard...
          </p>
        </div>
      </div>
    );
  }

  // Error state: if user fetch failed
  if (error && !user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#C0DAFD] via-[#E3D7FF] to-[#D7DAF9] flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-destructive font-bold">
            Error fetching user profile
          </p>
          <button
            onClick={() => fetchUser(true)}
            className="text-sm text-primary hover:underline"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // ── Main Dashboard Layout ──────────────────────────────
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#C0DAFD] via-[#E3D7FF] to-[#D7DAF9] p-2 sm:p-4 flex items-center justify-center">
      <div className="w-full max-w-[1980px] h-[95vh] sm:h-[96vh] rounded-2xl sm:rounded-[2rem] shadow-2xl overflow-hidden flex border-2 sm:border-4 lg:border-5 border-white/80">
        {/* Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          isCollapsed={isCollapsed}
          onToggleCollapse={handleToggleCollapse}
        />

        {/* Main Content */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <Header title={activeTab} onMenuClick={() => setSidebarOpen(true)} />

          {/* Dashboard Content - Scrollable */}
          <div className="flex-1 p-2 sm:p-3 bg-white/30 overflow-hidden lg:rounded-br-3xl">
            <div className="h-full rounded-2xl sm:rounded-3xl bg-white/60 p-4 sm:p-6 lg:p-8 overflow-y-auto custom-scrollbar">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

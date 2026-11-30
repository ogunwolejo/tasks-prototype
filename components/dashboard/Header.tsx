"use client";

import {
  Bell,
  Menu,
  User,
  Settings,
  LogOut,
  HelpCircle,
  ChevronRight,
  Home,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useUserStore } from "@/stores/useUserStore";
import { authApi } from "@/services/auth.service";
import { toast } from "sonner";
import { getImageUrl } from "@/lib/helpers";
import { taskWorkspace } from "@/config/project-task-navigation";
import { GlobalSearch } from "./GlobalSearch";

interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: React.ReactNode;
}

interface HeaderProps {
  title: string;
  breadcrumbs?: BreadcrumbItem[];
  onMenuClick?: () => void;
}

export function Header({ title, breadcrumbs, onMenuClick }: HeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, clearUser } = useUserStore();
  const workspaceSearch = pathname === taskWorkspace || pathname.startsWith(taskWorkspace + "/");
  const isSearchPage = pathname === "/dashboard/search" || pathname === taskWorkspace + "/search";

 const handleLogout = async () => {
  try {
    await authApi.logout();
  } catch (error) {
    console.error("Logout error:", error);
  } finally {

    if (typeof window !== "undefined") {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      sessionStorage.clear();
      
      toast.success("Logged out successfully");

      window.location.href = "/auth/login?reason=logged_out";
    }
    

    setTimeout(() => {
      clearUser();
    }, 500);
  }
};


  const fullName = user ? `${user.firstName} ${user.lastName}` : "Loading...";
  const initials = user ? `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}` : "U";

  const [notifications] = useState([
  { 
    id: 1, 
    title: "Notification System", 
    description: "The notification feature is currently under development and will be available soon. Stay tuned!", 
    time: "", 
    unread: true 
  },
]);

  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <header className="flex-shrink-0 bg-white/30 backdrop-blur-xl lg:rounded-tr-3xl border-b lg:border-b-0 border-white/40 w-full">
      <div className="h-14 sm:h-16 lg:h-16 px-3 sm:px-4 lg:px-8 flex items-center justify-between w-full">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <Button variant="ghost" size="icon" className="lg:hidden text-slate-600 hover:text-[#8a9df0] hover:bg-white/50 rounded-xl shrink-0" aria-label="Open navigation menu" onClick={onMenuClick}>
            <Menu size={22} />
          </Button>
          <h1 className={`text-base sm:text-lg lg:text-2xl font-semibold text-slate-800 truncate ${breadcrumbs?.length ? "hidden lg:block" : ""}`}>
            {title}
          </h1>
        </div>

        {!isSearchPage && (
          <div className="flex-1 max-w-full sm:max-w-md mx-4 hidden sm:block w-full">
            <GlobalSearch key={String(workspaceSearch)} workspace={workspaceSearch} />
          </div>
        )}

        <div className="flex items-center gap-2 sm:gap-3 lg:gap-4 shrink-0">
          {!isSearchPage && (
            <div className="sm:hidden w-full max-w-[200px]">
              <GlobalSearch key={String(workspaceSearch)} workspace={workspaceSearch} />
            </div>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative text-slate-600 hover:text-[#8a9df0] hover:bg-white/50 rounded-full h-9 w-9 lg:h-10 lg:w-10 shrink-0">
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 lg:top-2 lg:right-2 w-2 h-2 bg-[#F995E1] rounded-full ring-2 ring-white animate-pulse" />
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={8} className="w-[320px] sm:w-[380px] bg-white/95 backdrop-blur-xl border-white/60 shadow-2xl rounded-2xl p-0">
              <DropdownMenuLabel className="px-4 py-3.5 border-b border-white/40 bg-gradient-to-r from-[#8a9df0]/10 via-[#E3D7FF]/10 to-[#F995E1]/5">
                <div className="flex items-center justify-between w-full">
                  <span className="text-base font-semibold text-slate-800">Notifications</span>
                  {unreadCount > 0 && <Badge className="bg-gradient-to-r from-[#F995E1] to-[#E3D7FF] text-white border-0 text-xs px-2.5 py-0.5 shrink-0">{unreadCount} new</Badge>}
                </div>
              </DropdownMenuLabel>
              <div className="max-h-[400px] overflow-y-auto hide-scrollbar [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                {notifications.map((n, i) => (
                  <DropdownMenuItem key={n.id} className={`px-4 py-3.5 cursor-pointer hover:bg-[#E3D7FF]/30 ${i !== notifications.length - 1 ? "border-b border-white/20" : ""} w-full`}>
                    <div className="flex gap-3 w-full">
                      <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${n.unread ? "bg-[#F995E1]" : "bg-slate-300"}`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-800 truncate">{n.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{n.description}</p>
                        <p className="text-xs text-slate-400 mt-1.5">{n.time}</p>
                      </div>
                    </div>
                  </DropdownMenuItem>
                ))}
              </div>
              <div className="p-2 border-t border-white/40 bg-gradient-to-r from-[#E3D7FF]/5 to-[#F995E1]/5 w-full">
                <Button variant="ghost" className="w-full text-[#8a9df0] hover:bg-[#E3D7FF]/40 rounded-xl text-sm font-medium">View all</Button>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

  <DropdownMenu>
  <DropdownMenuTrigger asChild>
    <Button variant="ghost" className="flex items-center gap-2 lg:gap-3 pl-2 sm:pl-3 lg:pl-4 border-l border-white/40 hover:bg-white/50 rounded-r-xl h-9 lg:h-12 shrink-0">
      <div className="text-right hidden md:block">
        <p className="text-xs lg:text-sm font-medium text-slate-800 leading-tight">{fullName}</p>
        <p className="text-[10px] lg:text-xs text-slate-500 leading-tight capitalize">{user?.role?.toLowerCase() || "User"}</p>
      </div>
      <Avatar className="h-8 w-8 lg:h-10 lg:w-10 border-2 border-white shadow-sm ring-2 ring-white/50 shrink-0">
        <AvatarImage src={getImageUrl(user?.profileImage) || ""} alt={fullName} />
        <AvatarFallback className="bg-gradient-to-br from-[#C0DAFD] to-[#8a9df0] text-white text-xs lg:text-sm font-semibold uppercase">{initials}</AvatarFallback>
      </Avatar>
    </Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent align="end" sideOffset={8} className="w-[240px] sm:w-[260px] bg-white/95 backdrop-blur-xl border-white/60 shadow-2xl rounded-2xl p-2">
    <DropdownMenuLabel className="px-3 py-3 bg-gradient-to-r from-[#8a9df0]/10 via-[#E3D7FF]/10 to-[#F995E1]/5 rounded-xl mb-1 w-full">
      <div className="flex items-center gap-3 w-full">
        <Avatar className="h-12 w-12 border-2 border-white shadow-md ring-2 ring-[#8a9df0]/20 shrink-0">
          <AvatarImage src={getImageUrl(user?.profileImage) || ""} alt={fullName} />
          <AvatarFallback className="bg-gradient-to-br from-[#C0DAFD] to-[#8a9df0] text-white font-semibold uppercase">{initials}</AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-slate-800 truncate">{fullName}</p>
          <p className="text-xs text-slate-500 truncate">{user?.email || ""}</p>
        </div>
      </div>
    </DropdownMenuLabel>
    <DropdownMenuSeparator className="bg-white/40 my-2 w-full" />
    <DropdownMenuItem className="cursor-pointer hover:bg-[#E3D7FF]/30 rounded-xl px-3 py-2.5 w-full" onClick={() => router.push("/dashboard/profile")}>
      <User className="mr-3 h-4 w-4 text-slate-600 shrink-0" />
      <span className="text-sm text-slate-700 font-medium">Profile</span>
    </DropdownMenuItem>
    <DropdownMenuItem className="cursor-pointer hover:bg-[#E3D7FF]/30 rounded-xl px-3 py-2.5 w-full" onClick={() => router.push("/dashboard/sessions")}>
      <Settings className="mr-3 h-4 w-4 text-slate-600 shrink-0" />
      <span className="text-sm text-slate-700 font-medium">Sessions</span>
    </DropdownMenuItem>
    <DropdownMenuSeparator className="bg-white/40 my-2 w-full" />
    <DropdownMenuItem onClick={handleLogout} className="cursor-pointer hover:bg-red-50 rounded-xl px-3 py-2.5 text-red-600 w-full">
      <LogOut className="mr-3 h-4 w-4 shrink-0" />
      <span className="text-sm font-medium">Log out</span>
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
        </div>
      </div>

      {breadcrumbs && breadcrumbs.length > 0 && (
        <div className="px-3 sm:px-4 lg:px-8 pb-3 lg:pb-4 pt-1 w-full overflow-hidden">
          <nav className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto hide-scrollbar [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] pb-1 w-full">
            <Link href="/dashboard" className="flex items-center gap-1.5 text-slate-500 hover:text-[#8a9df0] transition-colors shrink-0 group">
              <div className="p-1.5 rounded-lg group-hover:bg-[#E3D7FF]/30 transition-all"><Home size={14} /></div>
            </Link>
            {breadcrumbs.map((item, index) => {
              const isLast = index === breadcrumbs.length - 1;
              return (
                <div key={index} className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                  <ChevronRight size={14} className="text-slate-400 shrink-0" />
                  {item.href && !isLast ? (
                    <Link href={item.href} className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-600 hover:text-[#8a9df0] transition-colors group">
                      {item.icon && <span className="shrink-0 group-hover:scale-110 transition-transform">{item.icon}</span>}
                      <span className="font-medium whitespace-nowrap group-hover:underline underline-offset-2">{item.label}</span>
                    </Link>
                  ) : (
                    <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-gradient-to-r from-[#8a9df0]/20 via-[#E3D7FF]/20 to-[#F995E1]/10 rounded-lg border border-[#8a9df0]/20 shadow-sm shrink-0">
                      {item.icon && <span className="shrink-0 text-[#8a9df0]">{item.icon}</span>}
                      <span className="text-xs sm:text-sm font-semibold text-[#8a9df0] whitespace-nowrap">{item.label}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
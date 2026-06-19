"use client";

import {
  Search,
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
import { Input } from "@/components/ui/input";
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
import { useRouter } from "next/navigation";
import { useUserStore } from "@/stores/useUserStore";
import { authApi } from "@/services/auth.service";
import { toast } from "sonner"; // با فرض اینکه از sonner استفاده می‌کنید
import { getImageUrl } from "@/lib/helpers";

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
  const [searchOpen, setSearchOpen] = useState(false);
  const router = useRouter();

  // دریافت کاربر و متد پاک‌کردن از استور
  const { user, clearUser } = useUserStore();

  // تابع خروج از حساب
  const handleLogout = async () => {
    try {
      await authApi.logout();
      clearUser();
      router.push("/login");
      toast.success("Logged out successfully");
    } catch (error) {
      toast.error("Failed to log out properly, clearing session.");
      // در صورت خطا هم بهتر است استیت کلاینت پاک شود
      clearUser();
      router.push("/login");
    }
  };

  // Mock notifications
  const notifications = [
    {
      id: 1,
      title: "New task assigned",
      description: "Design Dashboard UI",
      time: "5 min ago",
      unread: true,
    },
    {
      id: 2,
      title: "Bug reported",
      description: "Login page issue",
      time: "1 hour ago",
      unread: true,
    },
    {
      id: 3,
      title: "Project completed",
      description: "Mobile App v2.0",
      time: "2 hours ago",
      unread: false,
    },
  ];

  const unreadCount = notifications.filter((n) => n.unread).length;

  // محاسبه نام و حروف اختصاری آواتار
  const fullName = user ? `${user.firstName} ${user.lastName}` : "Loading...";
  const initials = user
    ? `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`
    : "U";

  return (
    <header className="flex-shrink-0 bg-white/30 backdrop-blur-xl lg:rounded-tr-3xl border-b lg:border-b-0 border-white/40">
      {/* Top Row - Main Header */}
      <div className="h-14 sm:h-16 lg:h-16 px-3 sm:px-4 lg:px-8 flex items-center justify-between">
        {/* Left Section */}
        <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
          {/* Mobile menu button */}
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden text-slate-600 hover:text-[#8a9df0] hover:bg-white/50 rounded-xl flex-shrink-0 h-9 w-9 transition-all duration-200"
            onClick={onMenuClick}
            aria-label="Open menu"
          >
            <Menu size={22} />
          </Button>

          {/* Title - Hidden on mobile if breadcrumbs exist */}
          <h1
            className={`text-base sm:text-lg lg:text-2xl font-semibold text-slate-800 truncate ${
              breadcrumbs && breadcrumbs.length > 0 ? "hidden lg:block" : ""
            }`}
          >
            {title}
          </h1>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-2 sm:gap-3 lg:gap-4 flex-shrink-0">
          {/* Search - Desktop */}
          <div className="relative hidden md:block">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              size={18}
            />
            <Input
              placeholder="Search tasks, projects..."
              className="pl-10 pr-4 w-48 lg:w-64 xl:w-72 bg-white/50 border-white/60 focus-visible:ring-[#C8D9FC] focus-visible:border-[#8a9df0] rounded-full text-sm h-9 lg:h-10 transition-all duration-200"
            />
          </div>

          {/* Search - Mobile (Icon only) */}
          <DropdownMenu open={searchOpen} onOpenChange={setSearchOpen}>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden text-slate-600 hover:text-[#8a9df0] hover:bg-white/50 rounded-full h-9 w-9 transition-all duration-200"
                aria-label="Search"
              >
                <Search size={20} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              sideOffset={8}
              className="w-[280px] sm:w-[320px] bg-white/95 backdrop-blur-xl border-white/60 shadow-2xl rounded-2xl p-3 animate-in slide-in-from-top-2 fade-in-0 duration-200"
            >
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={16}
                />
                <Input
                  placeholder="Search tasks, projects..."
                  className="pl-9 bg-white/50 border-white/60 focus-visible:ring-[#C8D9FC] focus-visible:border-[#8a9df0] rounded-xl text-sm h-10"
                  autoFocus
                />
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Notifications Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="relative text-slate-600 hover:text-[#8a9df0] hover:bg-white/50 rounded-full h-9 w-9 lg:h-10 lg:w-10 transition-all duration-200"
                aria-label="Notifications"
              >
                <Bell size={20} className="lg:w-[22px] lg:h-[22px]" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 lg:top-2 lg:right-2 w-2 h-2 bg-[#F995E1] rounded-full ring-2 ring-white animate-pulse" />
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              sideOffset={8}
              className="w-[320px] sm:w-[380px] bg-white/95 backdrop-blur-xl border-white/60 shadow-2xl rounded-2xl p-0 animate-in slide-in-from-top-2 fade-in-0 duration-200"
            >
              <DropdownMenuLabel className="px-4 py-3.5 border-b border-white/40 bg-gradient-to-r from-[#8a9df0]/10 via-[#E3D7FF]/10 to-[#F995E1]/5">
                <div className="flex items-center justify-between">
                  <span className="text-base font-semibold text-slate-800">
                    Notifications
                  </span>
                  {unreadCount > 0 && (
                    <Badge className="bg-gradient-to-r from-[#F995E1] to-[#E3D7FF] text-white hover:from-[#F995E1]/90 hover:to-[#E3D7FF]/90 border-0 text-xs px-2.5 py-0.5 shadow-sm">
                      {unreadCount} new
                    </Badge>
                  )}
                </div>
              </DropdownMenuLabel>
              <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                {notifications.map((notification, index) => (
                  <DropdownMenuItem
                    key={notification.id}
                    className={`px-4 py-3.5 cursor-pointer hover:bg-[#E3D7FF]/30 focus:bg-[#E3D7FF]/30 transition-all duration-200 ${
                      index !== notifications.length - 1
                        ? "border-b border-white/20"
                        : ""
                    }`}
                  >
                    <div className="flex gap-3 w-full">
                      <div
                        className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 transition-all duration-200 ${
                          notification.unread
                            ? "bg-[#F995E1] shadow-md shadow-[#F995E1]/50"
                            : "bg-slate-300"
                        }`}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-800 truncate">
                          {notification.title}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                          {notification.description}
                        </p>
                        <p className="text-xs text-slate-400 mt-1.5">
                          {notification.time}
                        </p>
                      </div>
                    </div>
                  </DropdownMenuItem>
                ))}
              </div>
              <div className="p-2 border-t border-white/40 bg-gradient-to-r from-[#E3D7FF]/5 to-[#F995E1]/5">
                <Button
                  variant="ghost"
                  className="w-full text-[#8a9df0] hover:bg-[#E3D7FF]/40 hover:text-[#8a9df0] rounded-xl text-sm font-medium transition-all duration-200"
                >
                  View all notifications
                </Button>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* User Profile Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="flex items-center gap-2 lg:gap-3 pl-2 sm:pl-3 lg:pl-4 border-l border-white/40 hover:bg-white/50 rounded-r-xl transition-all duration-200 h-9 lg:h-12"
              >
                <div className="text-right hidden md:block">
                  <p className="text-xs lg:text-sm font-medium text-slate-800 leading-tight">
                    {fullName}
                  </p>
                  <p className="text-[10px] lg:text-xs text-slate-500 leading-tight capitalize">
                    {user?.role?.toLowerCase() || "User"}
                  </p>
                </div>
                <Avatar className="h-8 w-8 lg:h-10 lg:w-10 border-2 border-white shadow-sm ring-2 ring-white/50 transition-all duration-200 hover:ring-[#8a9df0]/30">
                  <AvatarImage src={getImageUrl(user?.profileImage) || ""} alt={fullName} />
                  <AvatarFallback className="bg-gradient-to-br from-[#C0DAFD] to-[#8a9df0] text-white text-xs lg:text-sm font-semibold uppercase">
                    {initials}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              sideOffset={8}
              className="w-[240px] sm:w-[260px] bg-white/95 backdrop-blur-xl border-white/60 shadow-2xl rounded-2xl p-2 animate-in slide-in-from-top-2 fade-in-0 duration-200"
            >
              <DropdownMenuLabel className="px-3 py-3 bg-gradient-to-r from-[#8a9df0]/10 via-[#E3D7FF]/10 to-[#F995E1]/5 rounded-xl mb-1">
                <div className="flex items-center gap-3">
                  <Avatar className="h-12 w-12 border-2 border-white shadow-md ring-2 ring-[#8a9df0]/20">
                    <AvatarImage
                      src={user?.profileImage || ""}
                      alt={fullName}
                    />
                    <AvatarFallback className="bg-gradient-to-br from-[#C0DAFD] to-[#8a9df0] text-white font-semibold uppercase">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800 truncate">
                      {fullName}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {user?.email || ""}
                    </p>
                  </div>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-white/40 my-2" />
              <DropdownMenuItem className="cursor-pointer hover:bg-[#E3D7FF]/30 focus:bg-[#E3D7FF]/30 rounded-xl px-3 py-2.5 transition-all duration-200">
                <User className="mr-3 h-4 w-4 text-slate-600" />
                <span className="text-sm text-slate-700 font-medium">
                  Profile
                </span>
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer hover:bg-[#E3D7FF]/30 focus:bg-[#E3D7FF]/30 rounded-xl px-3 py-2.5 transition-all duration-200">
                <Settings className="mr-3 h-4 w-4 text-slate-600" />
                <span className="text-sm text-slate-700 font-medium">
                  Settings
                </span>
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer hover:bg-[#E3D7FF]/30 focus:bg-[#E3D7FF]/30 rounded-xl px-3 py-2.5 transition-all duration-200">
                <HelpCircle className="mr-3 h-4 w-4 text-slate-600" />
                <span className="text-sm text-slate-700 font-medium">
                  Help & Support
                </span>
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-white/40 my-2" />

              {/* بخش لاگ‌اوت پیاده‌سازی شده */}
              <DropdownMenuItem
                onClick={handleLogout}
                className="cursor-pointer hover:bg-red-50 focus:bg-red-50 rounded-xl px-3 py-2.5 text-red-600 transition-all duration-200"
              >
                <LogOut className="mr-3 h-4 w-4" />
                <span className="text-sm font-medium">Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* بقیه کد Breadcrumbs همانند قبل */}
      {breadcrumbs && breadcrumbs.length > 0 && (
        <div className="px-3 sm:px-4 lg:px-8 pb-3 lg:pb-4 pt-1">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto custom-scrollbar pb-1"
          >
            {/* Home Icon - Always visible */}
            <Link
              href="/dashboard"
              className="flex items-center gap-1.5 text-slate-500 hover:text-[#8a9df0] transition-colors duration-200 flex-shrink-0 group"
            >
              <div className="p-1.5 rounded-lg group-hover:bg-[#E3D7FF]/30 transition-all duration-200">
                <Home size={14} className="sm:w-4 sm:h-4" />
              </div>
            </Link>

            {/* Breadcrumb Items */}
            {breadcrumbs.map((item, index) => {
              const isLast = index === breadcrumbs.length - 1;

              return (
                <div
                  key={index}
                  className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0"
                >
                  {/* Separator */}
                  <ChevronRight
                    size={14}
                    className="text-slate-400 flex-shrink-0 sm:w-4 sm:h-4"
                  />

                  {/* Breadcrumb Item */}
                  {item.href && !isLast ? (
                    <Link
                      href={item.href}
                      className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-600 hover:text-[#8a9df0] transition-colors duration-200 group"
                    >
                      {item.icon && (
                        <span className="flex-shrink-0 group-hover:scale-110 transition-transform duration-200">
                          {item.icon}
                        </span>
                      )}
                      <span className="font-medium whitespace-nowrap group-hover:underline underline-offset-2">
                        {item.label}
                      </span>
                    </Link>
                  ) : (
                    <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-gradient-to-r from-[#8a9df0]/20 via-[#E3D7FF]/20 to-[#F995E1]/10 rounded-lg border border-[#8a9df0]/20 shadow-sm">
                      {item.icon && (
                        <span className="flex-shrink-0 text-[#8a9df0]">
                          {item.icon}
                        </span>
                      )}
                      <span className="text-xs sm:text-sm font-semibold text-[#8a9df0] whitespace-nowrap">
                        {item.label}
                      </span>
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

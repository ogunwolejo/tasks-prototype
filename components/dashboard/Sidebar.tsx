"use client";

import {
  LayoutDashboard,
  FolderKanban,
  Users,
  CheckSquare,
  Bug,
  Ticket,
  X,
  Tag,
  User,
  Settings,
  FileText,
} from "lucide-react";
import { ProjectTasksMenu } from "./ProjectTasksMenu";
import { NavItem } from "./NavItem";
import { Button } from "@/components/ui/button";
import { Fragment, useEffect, useState, useCallback } from "react";
import { useUserStore } from "@/stores/useUserStore";
import { useRoleAccess } from "@/hooks/useRoleAccess";
import Image from "next/image";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen?: boolean;
  onClose?: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function Sidebar({
  activeTab,
  setActiveTab,
  isOpen,
  onClose,
  isCollapsed,
  onToggleCollapse,
}: SidebarProps) {
  const [isAnimating, setIsAnimating] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [openTooltipIndex, setOpenTooltipIndex] = useState<number | null>(null);

  const { user } = useUserStore();
  const { isOwner, isEmployee, isSupporter } = useRoleAccess();

  useEffect(() => {
    const checkDesktop = () => setIsDesktop(window.innerWidth >= 1024);
    checkDesktop();
    window.addEventListener("resize", checkDesktop);
    return () => window.removeEventListener("resize", checkDesktop);
  }, []);

  useEffect(() => {
    if (isOpen && !isDesktop) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "unset";
  }, [isOpen, isDesktop]);

  const handleToggleCollapse = () => {
    setIsAnimating(true);
    onToggleCollapse?.();
    setTimeout(() => setIsAnimating(false), 300);
  };

  const handleTooltipChange = useCallback(
    (index: number, isOpen: boolean) => {
      if (isOpen) setOpenTooltipIndex(index);
      else if (openTooltipIndex === index) setOpenTooltipIndex(null);
    },
    [openTooltipIndex],
  );

  const isDrawerMode = !isDesktop;
  const [ticketBadge, setTicketBadge] = useState(0);

  useEffect(() => {
    const fetchTicketBadge = async () => {
      try {
        const { supportTicketApi } = await import("@/services/support-ticket.service");
        const tickets = await supportTicketApi.getMy();
        const pending = Array.isArray(tickets) 
          ? tickets.filter((t: any) => t.status === "PENDING" || t.status === "ASSIGNED").length 
          : 0;
        setTicketBadge(pending);
      } catch {}
    };
    if (user) fetchTicketBadge();
  }, [user]);

  const navItems = [
     { 
      icon: <LayoutDashboard size={20} />, 
      label: "Dashboard", 
      tab: "Dashboard",
      activeColor: "from-[#8a9df0]/20 to-[#E3D7FF]/20 text-[#8a9df0] border-[#8a9df0]/30",
      hoverColor: "hover:bg-[#8a9df0]/10 hover:text-[#8a9df0]",
      iconColor: "text-[#8a9df0]",
    },
    ...(isOwner ? [
      { 
        icon: <FileText size={20} />, 
        label: "Summary", 
        tab: "Summary",
        activeColor: "from-violet-100/50 to-purple-100/50 text-violet-600 border-violet-200",
        hoverColor: "hover:bg-violet-50 hover:text-violet-600",
        iconColor: "text-violet-500",
      },
    ] : []),
    { 
      icon: <FileText size={20} />, 
      label: "Reports", 
      tab: "Reports",
      activeColor: "from-rose-100/50 to-pink-100/50 text-rose-600 border-rose-200",
      hoverColor: "hover:bg-rose-50 hover:text-rose-600",
      iconColor: "text-rose-500",
    },
    { 
      icon: <FolderKanban size={20} />, 
      label: "Projects", 
      tab: "Projects",
      activeColor: "from-cyan-100/50 to-blue-100/50 text-cyan-600 border-cyan-200",
      hoverColor: "hover:bg-cyan-50 hover:text-cyan-600",
      iconColor: "text-cyan-500",
    },
    {
      icon: <CheckSquare size={20} />,
      label: "Tasks",
      tab: "Tasks",
      activeColor: "from-emerald-100/50 to-green-100/50 text-emerald-600 border-emerald-200",
      hoverColor: "hover:bg-emerald-50 hover:text-emerald-600",
      iconColor: "text-emerald-500",
      subItems: [
        { label: "All Tasks", tab: "Tasks - All" },
        { label: "Create New Task", tab: "Tasks - New" },
      ],
    },
    { 
      icon: <Bug size={20} />, 
      label: "Issues & Bugs", 
      tab: "Issues & Bugs",
      activeColor: "from-red-100/50 to-orange-100/50 text-red-500 border-red-200",
      hoverColor: "hover:bg-red-50 hover:text-red-500",
      iconColor: "text-red-400",
    },
    { 
      icon: <Ticket size={20} />, 
      label: "Tickets", 
      tab: "Tickets", 
      badge: ticketBadge,
      activeColor: "from-purple-100/50 to-violet-100/50 text-purple-600 border-purple-200",
      hoverColor: "hover:bg-purple-50 hover:text-purple-600",
      iconColor: "text-purple-500",
    },
    { 
      icon: <Users size={20} />, 
      label: "Diagonally Team", 
      tab: "Team",
      activeColor: "from-[#F995E1]/20 to-[#c73e8d]/20 text-[#c73e8d] border-[#F995E1]/30",
      hoverColor: "hover:bg-[#F995E1]/10 hover:text-[#c73e8d]",
      iconColor: "text-[#F995E1]",
    },
    ...(isOwner ? [
      { 
        icon: <Users size={20} />, 
        label: "Employees", 
        tab: "Employees",
        activeColor: "from-amber-100/50 to-orange-100/50 text-amber-600 border-amber-200",
        hoverColor: "hover:bg-amber-50 hover:text-amber-600",
        iconColor: "text-amber-500",
      },
      { 
        icon: <Tag size={20} />, 
        label: "Technical Roles", 
        tab: "Technical Roles",
        activeColor: "from-indigo-100/50 to-blue-100/50 text-indigo-600 border-indigo-200",
        hoverColor: "hover:bg-indigo-50 hover:text-indigo-600",
        iconColor: "text-indigo-500",
      },
    ] : []),
  ];

  return (
    <>
      <div
        className={`fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300 ease-in-out w-full ${isOpen ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 bg-white/40 backdrop-blur-xl flex flex-col transition-all duration-300 ease-in-out border-r border-white/50
          ${isOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full lg:translate-x-0"}
          lg:translate-x-0 lg:shadow-none
          ${isCollapsed ? "lg:w-[72px] w-64" : "w-64 xl:w-72"}
          rounded-tr-3xl rounded-br-3xl lg:rounded-tl-3xl lg:rounded-bl-3xl lg:rounded-tr-none lg:rounded-br-none`}
        role="navigation"
        aria-label="Main navigation"
      >
        <div className={`flex flex-col h-full w-full transition-all duration-300 ${isCollapsed ? "lg:px-2 lg:py-4 p-4 sm:p-5" : "p-4 sm:p-5 lg:p-6"}`}>
          
          <div className={`flex items-center w-full transition-all duration-300 ${isCollapsed ? "lg:justify-center lg:mb-6 lg:flex-col justify-between mb-8" : "justify-between mb-6"}`}>
            <button 
              onClick={handleToggleCollapse}
              className={`flex items-center gap-2 px-2 transition-all duration-300 hover:opacity-80 ${isCollapsed ? "lg:px-0 lg:flex-col lg:gap-1" : ""}`}
              title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              <div className={`relative overflow-hidden flex items-center justify-center transition-all hover:scale-105 shrink-0 rounded-full ${isCollapsed ? "lg:w-10 lg:h-10 w-10 h-10" : "w-9 h-9 lg:w-10 lg:h-10"}`}>
                <Image
                  src="/images/logo3.png"
                  alt="DiagonallyTask Logo"
                  width={60}
                  height={60}
                  className="w-full h-full object-cover rounded-full"
                  priority
                />
              </div>
              <span className={`font-semibold text-slate-800 tracking-tight transition-all duration-300 ${isCollapsed ? "lg:hidden text-lg lg:text-xl" : "text-lg lg:text-xl"}`}>
                DiagonallyTask
              </span>
            </button>
            <Button variant="ghost" size="icon" className="lg:hidden text-slate-600 hover:text-slate-800 hover:bg-white/50 rounded-xl transition-all" onClick={onClose} aria-label="Close menu">
              <X size={22} />
            </Button>
          </div>

          {/* Navigation Items */}
          <nav className={`flex-1 w-full overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] transition-all duration-300 ${isCollapsed ? "lg:space-y-2 space-y-1.5" : "space-y-1.5"} ${isCollapsed ? "lg:pr-0 pr-1" : "pr-1"} ${isAnimating ? "pointer-events-none" : ""}`}>
            {navItems.map((item, index) => (
              <Fragment key={item.tab}>
                <NavItem
                  icon={item.icon}
                  label={item.label}
                  active={item.subItems ? activeTab.startsWith(item.tab) : activeTab === item.tab}
                  onClick={() => { setActiveTab(item.tab); onClose?.(); }}
                  badge={item.badge}
                  collapsed={isCollapsed && !isAnimating}
                  isDrawerMode={isDrawerMode}
                  activeColor={item.activeColor}
                  hoverColor={item.hoverColor}
                  iconColor={item.iconColor}
                  subItems={item.subItems?.map((sub) => ({
                    label: sub.label,
                    active: activeTab === sub.tab,
                    onClick: () => { setActiveTab(sub.tab); onClose?.(); }
                  }))}
                  onTooltipChange={(isOpen) => handleTooltipChange(index, isOpen)}
                  forceCloseTooltip={openTooltipIndex !== null && openTooltipIndex !== index}
                />
                {item.tab === "Tasks" && <ProjectTasksMenu collapsed={!!isCollapsed && !isDrawerMode} owner={isOwner} onNavigate={onClose} />}
              </Fragment>
            ))}
          </nav>

          {/* Sessions at bottom */}
          <div className={`pt-3 border-t border-white/30 w-full transition-all duration-300 ${isCollapsed ? "lg:mt-2" : "mt-3"} ${isAnimating ? "pointer-events-none" : ""}`}>
            <NavItem 
              icon={<Settings size={20} />} 
              label="Sessions" 
              active={activeTab === "Sessions"}
              onClick={() => { setActiveTab("Sessions"); onClose?.(); }}
              collapsed={isCollapsed && !isAnimating} 
              isDrawerMode={isDrawerMode}
              activeColor="from-slate-100/50 to-gray-100/50 text-slate-600 border-slate-200"
              hoverColor="hover:bg-slate-50 hover:text-slate-700"
              iconColor="text-slate-500"
              onTooltipChange={(isOpen) => handleTooltipChange(999, isOpen)}
              forceCloseTooltip={openTooltipIndex !== null && openTooltipIndex !== 999}
            />
          </div>
        </div>
      </aside>
    </>
  );
}
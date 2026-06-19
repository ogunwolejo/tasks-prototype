"use client";

import {
  LayoutDashboard,
  FolderKanban,
  Users,
  CheckSquare,
  Bug,
  FileText,
  MessageSquare,
  Settings,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  Tag,
  User,
} from "lucide-react";
import { NavItem } from "./NavItem";
import { Button } from "@/components/ui/button";
import { useEffect, useState, useCallback } from "react";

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

  // Detect if we're on desktop (lg breakpoint)
  useEffect(() => {
    const checkDesktop = () => {
      setIsDesktop(window.innerWidth >= 1024);
    };

    checkDesktop();
    window.addEventListener("resize", checkDesktop);
    return () => window.removeEventListener("resize", checkDesktop);
  }, []);

  // Lock body scroll when sidebar is open on mobile/tablet
  useEffect(() => {
    if (isOpen && !isDesktop) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen, isDesktop]);

  // Handle collapse animation state
  const handleToggleCollapse = () => {
    setIsAnimating(true);
    onToggleCollapse?.();

    // Reset animation state after sidebar animation completes
    setTimeout(() => {
      setIsAnimating(false);
    }, 300);
  };

  // Handle tooltip state changes - close other tooltips when one opens
  const handleTooltipChange = useCallback(
    (index: number, isOpen: boolean) => {
      if (isOpen) {
        // Close previous tooltip by updating the index
        setOpenTooltipIndex(index);
      } else if (openTooltipIndex === index) {
        setOpenTooltipIndex(null);
      }
    },
    [openTooltipIndex],
  );

  // Determine if we're in drawer mode (mobile/tablet)
  const isDrawerMode = !isDesktop;

  const navItems = [
    {
      icon: <LayoutDashboard size={20} />,
      label: "Dashboard",
      tab: "Dashboard",
    },
    {
      icon: <FolderKanban size={20} />,
      label: "Projects",
      tab: "Projects",
    },
    {
      icon: <Users size={20} />,
      label: "Employees",
      tab: "Employees",
    },
     {
    icon: <User size={20} />,
    label: "Profile",
    tab: "Profile",
  },
    { icon: <Tag size={20} />, 
    label: "Technical Roles", 
    tab: "Technical Roles" },
    {
      icon: <CheckSquare size={20} />,
      label: "Tasks",
      tab: "Tasks",
      subItems: [
        { label: "All Tasks", tab: "Tasks - All" },
        { label: "Daily Tasks", tab: "Tasks - Daily" },
        { label: "Scheduled", tab: "Tasks - Scheduled" },
      ],
    },
    {
      icon: <Bug size={20} />,
      label: "Issues & Bugs",
      tab: "Issues & Bugs",
      badge: 3,
    },
    {
      icon: <FileText size={20} />,
      label: "Reports",
      tab: "Reports",
    },
    {
      icon: <MessageSquare size={20} />,
      label: "Messages",
      tab: "Messages",
      badge: 5,
    },
  ];

  return (
    <>
      {/* Overlay for mobile/tablet - with animation */}
      <div
        className={`
          fixed inset-0 gradient-dashboard/40 backdrop-blur-sm z-40 lg:hidden
          transition-opacity duration-300 ease-in-out
          ${isOpen ? "opacity-100" : "opacity-0 pointer-events-none"}
        `}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sidebar - SAME STYLE for both drawer and desktop */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-50
          bg-white/40 backdrop-blur-xl 
          flex flex-col
          transition-all duration-300 ease-in-out
          border-r border-white/50
          
          ${
            // Mobile/Tablet: drawer behavior
            isOpen
              ? "translate-x-0 shadow-2xl"
              : "-translate-x-full lg:translate-x-0"
          }
          
          ${
            // Desktop: always visible
            "lg:translate-x-0 lg:shadow-none"
          }
          
          ${
            // Width - SAME for both modes, only changes with collapse on desktop
            isCollapsed ? "lg:w-[72px] w-64" : "w-64 xl:w-72"
          }
          
          ${
            // Border radius - SAME for both modes
            "rounded-tr-3xl rounded-br-3xl lg:rounded-tl-3xl lg:rounded-bl-3xl lg:rounded-tr-none lg:rounded-br-none"
          }
        `}
        role="navigation"
        aria-label="Main navigation"
      >
        <div
          className={`flex flex-col h-full transition-all duration-300 ${
            isCollapsed ? "lg:px-2 lg:py-4 p-4 sm:p-5" : "p-4 sm:p-5 lg:p-6"
          }`}
        >
          {/* Header Section - SAME STYLE */}
          <div
            className={`flex items-center transition-all duration-300 ${
              isCollapsed
                ? "lg:justify-center lg:mb-6 lg:flex-col justify-between mb-8"
                : "justify-between mb-8 lg:mb-10"
            }`}
          >
            {/* Logo */}
            <div
              className={`flex items-center gap-3 px-2 transition-all duration-300 ${
                isCollapsed ? "lg:px-0 lg:flex-col lg:gap-1" : ""
              }`}
            >
              <div
                className={`rounded-xl bg-gradient-to-tr from-[#8a9df0] to-[#E3D7FF] flex items-center justify-center shadow-lg text-white font-bold transition-all hover:scale-105 ${
                  isCollapsed
                    ? "lg:w-10 lg:h-10 lg:text-lg w-10 h-10 text-xl"
                    : "w-10 h-10 lg:w-11 lg:h-11 text-xl"
                }`}
              >
                DT
              </div>
              <span
                className={`font-semibold text-slate-800 tracking-tight transition-all duration-300 ${
                  isCollapsed
                    ? "lg:hidden text-xl lg:text-2xl"
                    : "text-xl lg:text-2xl"
                }`}
              >
                DiagonallyTask
              </span>
            </div>

            {/* Close button for mobile/tablet only */}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden text-slate-600 hover:text-slate-800 hover:bg-white/50 rounded-xl transition-all"
              onClick={onClose}
              aria-label="Close menu"
            >
              <X size={22} />
            </Button>
          </div>

          {/* Collapse/Expand button - at top on desktop */}
          <div
            className={`hidden lg:flex items-center justify-center transition-all duration-300 ${
              isCollapsed ? "mb-4" : "mb-6"
            }`}
          >
            <Button
              variant="ghost"
              size="sm"
              onClick={handleToggleCollapse}
              className={`group relative transition-all duration-300 ${
                isCollapsed
                  ? "w-12 h-12 p-0 rounded-xl hover:bg-white/40 hover:shadow-md"
                  : "w-full h-10 rounded-xl hover:bg-white/40 hover:shadow-sm justify-start px-4 gap-3"
              }`}
              title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              <div
                className={`flex items-center gap-3 transition-all ${
                  isCollapsed
                    ? "text-slate-500 group-hover:text-[#8a9df0] group-hover:scale-110"
                    : "text-slate-600 group-hover:text-[#8a9df0]"
                }`}
              >
                {isCollapsed ? (
                  <PanelLeftOpen size={20} strokeWidth={2} />
                ) : (
                  <>
                    <PanelLeftClose size={20} strokeWidth={2} />
                    <span className="text-sm font-medium">Collapse Menu</span>
                  </>
                )}
              </div>
            </Button>
          </div>

          {/* Navigation Items */}
          <nav
            className={`flex-1 overflow-y-auto custom-scrollbar transition-all duration-300 ${
              isCollapsed ? "lg:space-y-2 space-y-1.5" : "space-y-1.5"
            } ${isCollapsed ? "lg:pr-0 pr-1" : "pr-1"} ${
              isAnimating ? "pointer-events-none" : ""
            }`}
          >
            {navItems.map((item, index) => (
              <NavItem
                key={item.tab}
                icon={item.icon}
                label={item.label}
                active={
                  item.subItems
                    ? activeTab.startsWith(item.tab)
                    : activeTab === item.tab
                }
                onClick={() => {
                  setActiveTab(item.tab);
                  onClose?.();
                }}
                badge={item.badge}
                collapsed={isCollapsed && !isAnimating}
                isDrawerMode={isDrawerMode}
                subItems={item.subItems?.map((sub) => ({
                  label: sub.label,
                  active: activeTab === sub.tab,
                  onClick: () => {
                    setActiveTab(sub.tab);
                    onClose?.();
                  },
                }))}
                onTooltipChange={(isOpen) => handleTooltipChange(index, isOpen)}
                forceCloseTooltip={
                  openTooltipIndex !== null && openTooltipIndex !== index
                }
              />
            ))}
          </nav>

          {/* Settings at bottom - SAME STYLE */}
          <div
            className={`pt-4 border-t border-white/30 transition-all duration-300 ${
              isCollapsed ? "lg:mt-2" : "mt-4"
            } ${isAnimating ? "pointer-events-none" : ""}`}
          >
            <NavItem
              icon={<Settings size={20} />}
              label="Settings"
              active={activeTab === "Settings"}
              onClick={() => {
                setActiveTab("Settings");
                onClose?.();
              }}
              collapsed={isCollapsed && !isAnimating}
              isDrawerMode={isDrawerMode}
              onTooltipChange={(isOpen) => handleTooltipChange(999, isOpen)}
              forceCloseTooltip={
                openTooltipIndex !== null && openTooltipIndex !== 999
              }
            />
          </div>
        </div>
      </aside>
    </>
  );
}

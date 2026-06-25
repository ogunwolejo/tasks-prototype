"use client";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";

interface SubMenuItem {
  label: string;
  onClick: () => void;
  active?: boolean;
}

interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
  badge?: number;
  collapsed?: boolean;
  subItems?: SubMenuItem[];
  isDrawerMode?: boolean;
  onTooltipChange?: (isOpen: boolean) => void;
  forceCloseTooltip?: boolean;
  activeColor?: string;
  hoverColor?: string;
  iconColor?: string;
}

export function NavItem({
  icon,
  label,
  active,
  onClick,
  badge,
  collapsed,
  subItems,
  isDrawerMode = false,
  onTooltipChange,
  forceCloseTooltip = false,
  activeColor = "from-[#8a9df0]/20 to-[#E3D7FF]/20 text-[#8a9df0] border-[#8a9df0]/30",
  hoverColor = "hover:bg-[#E3D7FF]/30 hover:text-slate-800",
  iconColor = "text-[#8a9df0]",
}: NavItemProps) {
  const [isSubMenuOpen, setIsSubMenuOpen] = useState(false);
  const [isTooltipOpen, setIsTooltipOpen] = useState(false);
  const hasSubItems = subItems && subItems.length > 0;

  useEffect(() => {
    if (active && isTooltipOpen) {
      setIsTooltipOpen(false);
    }
  }, [active]);

  useEffect(() => {
    if (forceCloseTooltip && isTooltipOpen) {
      setIsTooltipOpen(false);
    }
  }, [forceCloseTooltip]);

  useEffect(() => {
    onTooltipChange?.(isTooltipOpen);
  }, [isTooltipOpen, onTooltipChange]);

  const handleMainClick = () => {
    if (hasSubItems && !collapsed) {
      setIsSubMenuOpen(!isSubMenuOpen);
    } else if (!hasSubItems) {
      onClick();
      setIsTooltipOpen(false);
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (collapsed && !isDrawerMode) {
      e.preventDefault();
      e.stopPropagation();

      if (isTooltipOpen && !hasSubItems) {
        onClick();
        setIsTooltipOpen(false);
      } else {
        setIsTooltipOpen(true);
      }
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    if (isTooltipOpen && collapsed && !isDrawerMode) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    handleMainClick();
  };

  const handleTooltipMainClick = () => {
    onClick();
    setIsTooltipOpen(false);
  };

  const handleSubItemClick = (subItemOnClick: () => void) => {
    subItemOnClick();
    setIsTooltipOpen(false);
  };

  const buttonContent = (
    <div className="w-full">
      <Button
        variant="ghost"
        onClick={handleClick}
        onTouchEnd={handleTouchEnd}
        className={`
          w-full rounded-xl 
          transition-all duration-300 group
          h-11 
          ${collapsed ? "justify-center px-2" : "justify-start gap-3 px-3 lg:px-4"}
          ${
            active
              ? `bg-gradient-to-r ${activeColor} shadow-sm border`
              : `text-slate-600 ${hoverColor} border border-transparent`
          }
        `}
      >
        <div
          className={`
            transition-all duration-300 flex-shrink-0
            ${
              active
                ? `${iconColor} scale-110`
                : `text-slate-400 group-hover:${iconColor} group-hover:scale-105`
            }
          `}
        >
          {icon}
        </div>
        <span
          className={`font-medium text-sm lg:text-base flex-1 text-left truncate transition-all ${
            collapsed ? "lg:hidden" : ""
          } ${active ? iconColor : ""}`}
        >
          {label}
        </span>
        {badge !== undefined && badge > 0 && (
          <span
            className={`ml-auto bg-[#F995E1] text-white text-xs font-semibold px-2 py-0.5 rounded-full min-w-[20px] text-center shadow-sm ${
              collapsed ? "lg:hidden" : ""
            }`}
          >
            {badge > 99 ? "99+" : badge}
          </span>
        )}
        {hasSubItems && !collapsed && (
          <ChevronDown
            size={16}
            className={`ml-auto transition-transform duration-300 ${
              isSubMenuOpen ? "rotate-180" : ""
            }`}
          />
        )}
      </Button>

      {hasSubItems && !collapsed && (
        <div
          className={`
            overflow-hidden transition-all duration-300 ease-in-out w-full
            ${isSubMenuOpen ? "max-h-96 opacity-100 mt-1" : "max-h-0 opacity-0"}
          `}
        >
          <div className="space-y-1 pl-4 pr-1 w-full overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {subItems.map((subItem, index) => (
              <Button
                key={index}
                variant="ghost"
                onClick={subItem.onClick}
                className={`
                  w-full rounded-lg h-9 justify-start gap-2 px-3
                  text-sm transition-all duration-200
                  ${
                    subItem.active
                      ? `bg-gradient-to-r ${activeColor} font-medium`
                      : `text-slate-500 ${hoverColor}`
                  }
                `}
              >
                <div className={`w-1.5 h-1.5 rounded-full ${subItem.active ? iconColor : "bg-slate-400"} opacity-60`} />
                <span className="truncate">{subItem.label}</span>
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  if (collapsed && !isDrawerMode) {
    return (
      <TooltipProvider delayDuration={200} skipDelayDuration={0}>
        <Tooltip open={isTooltipOpen} onOpenChange={setIsTooltipOpen}>
          <TooltipTrigger asChild>{buttonContent}</TooltipTrigger>
          <TooltipContent
            side="right"
            align="start"
            sideOffset={12}
            alignOffset={0}
            className="
              bg-white/50 backdrop-blur-xl
              border border-white shadow-2xl 
              rounded-2xl p-0 overflow-hidden
              data-[state=delayed-open]:animate-in 
              data-[state=closed]:animate-out 
              data-[state=closed]:fade-out-0 
              data-[state=delayed-open]:fade-in-0 
              data-[state=closed]:zoom-out-95 
              data-[state=delayed-open]:zoom-in-95 
              data-[side=right]:slide-in-from-left-2
              data-[side=left]:slide-in-from-right-2
              duration-200 w-full
            "
            onPointerDownOutside={() => {
              setIsTooltipOpen(false);
            }}
          >
            <div className="gradient-dashboard w-full">
              <div className="min-w-[220px] max-w-[280px] w-full bg-white/30">
                <div
                  className={`
                    px-4 py-2.5 border-b border-white w-full backdrop-blur-sm
                    ${!hasSubItems ? "cursor-pointer hover:bg-white/40 transition-all duration-200" : ""}
                  `}
                  onClick={!hasSubItems ? handleTooltipMainClick : undefined}
                  onTouchEnd={!hasSubItems ? (e) => { e.preventDefault(); handleTooltipMainClick(); } : undefined}
                >
                  <div className="flex items-center justify-between gap-3 w-full">
                    <p className={`font-semibold text-base ${iconColor}`}>{label}</p>
                    {badge !== undefined && badge > 0 && (
                      <span className="bg-[#F995E1] text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-lg">
                        {badge > 99 ? "99+" : badge}
                      </span>
                    )}
                  </div>
                </div>

                {hasSubItems && (
                  <div className="py-2 px-2 w-full">
                    <div className="space-y-1 w-full overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] max-h-60">
                      {subItems.map((subItem, index) => (
                        <button
                          key={index}
                          onClick={() => handleSubItemClick(subItem.onClick)}
                          onTouchEnd={(e) => { e.preventDefault(); handleSubItemClick(subItem.onClick); }}
                          className={`
                            w-full text-left px-3 py-2.5 rounded-xl transition-all duration-200 flex items-center gap-2.5
                            ${subItem.active
                              ? `bg-gradient-to-r ${activeColor} font-medium shadow-sm border`
                              : `text-slate-600 ${hoverColor} border border-transparent`
                            }
                          `}
                        >
                          <div className={`w-1.5 h-1.5 rounded-full transition-all ${subItem.active ? iconColor + " shadow-md" : "bg-slate-400"}`} />
                          <span className="text-sm">{subItem.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="px-4 py-2.5 border-t border-white/30 bg-gradient-to-r from-[#E3D7FF]/10 to-[#F995E1]/5 w-full">
                  <p className="text-xs text-slate-500 text-center font-medium">
                    {hasSubItems ? "Tap to select" : "Tap header to navigate"}
                  </p>
                </div>
              </div>
            </div>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return buttonContent;
}
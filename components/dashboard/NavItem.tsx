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
}: NavItemProps) {
  const [isSubMenuOpen, setIsSubMenuOpen] = useState(false);
  const [isTooltipOpen, setIsTooltipOpen] = useState(false);
  const hasSubItems = subItems && subItems.length > 0;

  // Close tooltip when active state changes (item was selected)
  useEffect(() => {
    if (active && isTooltipOpen) {
      setIsTooltipOpen(false);
    }
  }, [active]);

  // Force close tooltip from parent (when another tooltip opens)
  useEffect(() => {
    if (forceCloseTooltip && isTooltipOpen) {
      setIsTooltipOpen(false);
    }
  }, [forceCloseTooltip]);

  // Notify parent when tooltip state changes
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

  // Handle touch events for tooltip
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (collapsed && !isDrawerMode) {
      e.preventDefault();
      e.stopPropagation();

      // If tooltip is already open, execute the action
      if (isTooltipOpen && !hasSubItems) {
        onClick();
        setIsTooltipOpen(false);
      } else {
        // Open tooltip (parent will close others)
        setIsTooltipOpen(true);
      }
    }
  };

  // Prevent default click when tooltip is open on touch
  const handleClick = (e: React.MouseEvent) => {
    if (isTooltipOpen && collapsed && !isDrawerMode) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    handleMainClick();
  };

  // Handle main item click from tooltip (for items without submenu)
  const handleTooltipMainClick = () => {
    onClick();
    setIsTooltipOpen(false);
  };

  // Handle submenu click from tooltip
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
              ? "bg-white/60 shadow-sm border border-white/70 text-[#8a9df0] hover:bg-white/70"
              : "text-slate-600 hover:bg-[#E3D7FF]/40 hover:text-slate-800 border border-transparent"
          }
        `}
      >
        <div
          className={`
            transition-all duration-300 flex-shrink-0
            ${
              active
                ? "text-[#8a9df0] scale-110"
                : "text-slate-400 group-hover:text-[#8a9df0] group-hover:scale-105"
            }
          `}
        >
          {icon}
        </div>
        <span
          className={`font-medium text-sm lg:text-base flex-1 text-left truncate transition-all ${
            collapsed ? "lg:hidden" : ""
          }`}
        >
          {label}
        </span>
        {badge !== undefined && badge > 0 && (
          <span
            className={`ml-auto bg-[#F995E1] text-white text-xs font-semibold px-2 py-0.5 rounded-full min-w-[20px] text-center ${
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

      {/* Submenu - Only visible when expanded */}
      {hasSubItems && !collapsed && (
        <div
          className={`
            overflow-hidden transition-all duration-300 ease-in-out
            ${isSubMenuOpen ? "max-h-96 opacity-100 mt-1" : "max-h-0 opacity-0"}
          `}
        >
          <div className="space-y-1 pl-4 pr-1">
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
                      ? "bg-white/50 text-[#8a9df0] font-medium"
                      : "text-slate-500 hover:bg-white/30 hover:text-slate-700"
                  }
                `}
              >
                <div className="w-1.5 h-1.5 rounded-full bg-current opacity-60" />
                <span className="truncate">{subItem.label}</span>
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  // Show enhanced tooltip ONLY in collapsed mode on desktop (NOT in drawer mode)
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
              border border-white  shadow-2xl 
              rounded-2xl p-0 overflow-hidden
              data-[state=delayed-open]:animate-in 
              data-[state=closed]:animate-out 
              data-[state=closed]:fade-out-0 
              data-[state=delayed-open]:fade-in-0 
              data-[state=closed]:zoom-out-95 
              data-[state=delayed-open]:zoom-in-95 
              data-[side=right]:slide-in-from-left-2
              data-[side=left]:slide-in-from-right-2
              duration-200
            "
            onPointerDownOutside={() => {
              setIsTooltipOpen(false);
            }}
          >
            <div className="gradient-dashboard">
              <div className="min-w-[220px] max-w-[280px] bg-white/30">
                {/* Header - Clickable for items without submenu */}
                <div
                  className={`
                  px-4 py-2.5
                  border-b border-white 
                    
                  backdrop-blur-sm
                  ${
                    !hasSubItems
                      ? "cursor-pointer hover:from-[#8a9df0]/30 hover:via-[#E3D7FF]/30 hover:to-[#F995E1]/20 active:from-[#8a9df0]/40 active:via-[#E3D7FF]/40 active:to-[#F995E1]/30 transition-all duration-200"
                      : ""
                  }
                `}
                  onClick={!hasSubItems ? handleTooltipMainClick : undefined}
                  onTouchEnd={
                    !hasSubItems
                      ? (e) => {
                          e.preventDefault();
                          handleTooltipMainClick();
                        }
                      : undefined
                  }
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold text-base text-slate-800  ">
                      {label}
                    </p>
                    {badge !== undefined && badge > 0 && (
                      <span className=" bg-[#F995E1] text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-lg">
                        {badge > 99 ? "99+" : badge}
                      </span>
                    )}
                  </div>
                </div>

                {/* Submenu Items - Only for items with submenu */}
                {hasSubItems && (
                  <div className="py-2 px-2">
                    <div className="space-y-1">
                      {subItems.map((subItem, index) => (
                        <button
                          key={index}
                          onClick={() => handleSubItemClick(subItem.onClick)}
                          onTouchEnd={(e) => {
                            e.preventDefault();
                            handleSubItemClick(subItem.onClick);
                          }}
                          className={`
                          w-full text-left px-3 py-2.5 rounded-xl
                          transition-all duration-200
                          flex items-center gap-2.5
                          ${
                            subItem.active
                              ? "bg-gradient-to-r from-[#8a9df0]/20 to-[#E3D7FF]/20 text-[#8a9df0] font-medium shadow-sm border border-[#8a9df0]/20"
                              : "text-slate-600 hover:bg-white/40 hover:text-slate-800 active:bg-white/60 border border-transparent"
                          }
                        `}
                        >
                          <div
                            className={`w-1.5 h-1.5 rounded-full transition-all ${
                              subItem.active
                                ? "bg-[#8a9df0] shadow-md shadow-[#8a9df0]/50"
                                : "bg-slate-400"
                            }`}
                          />
                          <span className="text-sm">{subItem.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Footer hint for touch devices */}
                <div className="px-4 py-2.5 border-t border-white/30 bg-gradient-to-r from-[#E3D7FF]/10 to-[#F995E1]/5">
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

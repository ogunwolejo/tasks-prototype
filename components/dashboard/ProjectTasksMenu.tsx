"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  ChartColumn,
  ChevronDown,
  Columns3,
  FileText,
  Inbox,
  PanelsTopLeft,
  Search,
} from "lucide-react";
import {
  taskPages,
  activeTaskPage,
  taskPageTitle,
} from "@/config/project-task-navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const icons = {
  "Project boards": Columns3,
  "My project tasks": Inbox,
  "Task search": Search,
  "Weekly reports": FileText,
  "Task summary": ChartColumn,
};

export function ProjectTasksMenu({
  collapsed,
  owner,
  onNavigate,
}: {
  collapsed: boolean;
  owner: boolean;
  onNavigate?: () => void;
}) {
  const path = usePathname();
  const inWorkspace = Boolean(taskPageTitle(path));
  const current = activeTaskPage(path);
  const [toggle, setToggle] = useState<{ path: string; open: boolean }>();
  const open = toggle?.path === path ? toggle.open : inWorkspace;
  const pages = taskPages.filter((page) => owner || !page.ownerOnly);
  const buttonStyle = cn(
    "flex h-11 w-full items-center gap-3 rounded-xl border border-transparent px-3 text-sm font-medium text-slate-600 hover:bg-primary/50 lg:text-base",
    inWorkspace && "border-border bg-primary text-primary-foreground",
    collapsed && "justify-center px-2",
  );
  const links = pages.map(({ path: href, label }) => {
    const Icon = icons[label];
    const selected = current?.path === href;
    const link = (
      <Link
        href={href}
        key={href}
        onClick={onNavigate}
        aria-current={
          selected ? (path === href ? "page" : "location") : undefined
        }
        className={cn(
          "flex min-h-9 items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-primary/50 focus-visible:outline-primary-foreground",
          selected && "bg-primary font-medium text-primary-foreground",
        )}
      >
        <Icon size={16} aria-hidden />
        {label}
      </Link>
    );
    return collapsed ? (
      <DropdownMenuItem asChild key={href}>
        {link}
      </DropdownMenuItem>
    ) : (
      link
    );
  });

  if (collapsed)
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className={buttonStyle}
            aria-label="Project Tasks"
            title="Project Tasks"
          >
            <PanelsTopLeft size={20} aria-hidden />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          side="right"
          sideOffset={10}
          className="min-w-52 bg-white"
        >
          <DropdownMenuLabel>Project Tasks</DropdownMenuLabel>
          {links}
        </DropdownMenuContent>
      </DropdownMenu>
    );

  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="project-task-pages"
        className={buttonStyle}
        onClick={() => setToggle({ path, open: !open })}
      >
        <PanelsTopLeft size={20} aria-hidden />
        <span className="flex-1 text-left">Project Tasks</span>
        <ChevronDown
          size={16}
          className={cn(open && "rotate-180")}
          aria-hidden
        />
      </button>
      <div
        id="project-task-pages"
        hidden={!open}
        className="mt-1 space-y-1 pl-4"
      >
        {links}
      </div>
    </div>
  );
}

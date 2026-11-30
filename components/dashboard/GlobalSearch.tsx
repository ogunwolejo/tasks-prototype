"use client";

import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { searchApi } from "@/services/search.service";
import { SearchResult } from "@/types/search.types";
import { Loader2, Search, X, CheckCircle2, AlertCircle, FolderKanban, Ticket, User } from "lucide-react";
import { createPortal } from "react-dom";

const TYPE_ICONS: Record<string, any> = {
  projectTask: FolderKanban,
  task: CheckCircle2,
  issue: AlertCircle,
  project: FolderKanban,
  ticket: Ticket,
  employee: User,
};

const TYPE_LABELS: Record<string, string> = {
  projectTask: "Project task",
  task: "Task",
  issue: "Issue",
  project: "Project",
  ticket: "Ticket",
  employee: "Employee",
};

export function GlobalSearch({ workspace = false }: { workspace?: boolean }) {
  const pathname = usePathname();
  const isSearchPage = pathname === "/dashboard/search";

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [total, setTotal] = useState(0);
  const [mounted, setMounted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    const term = query.trim();
    if (!term) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setOpen(true);
      try {
        const response = workspace
          ? await searchApi.projectTasks(term, controller.signal)
          : await searchApi.global(term, 1, 15, controller.signal);
        if (controller.signal.aborted) return;
        setResults(Array.isArray(response) ? response : response.data);
        setTotal(Array.isArray(response) ? response.length : response.meta.total);
      } catch {
        if (!controller.signal.aborted) { setResults([]); setTotal(0); }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 300);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [query, workspace]);

  function updateQuery(value: string) {
    setQuery(value); setResults([]); setTotal(0); setLoading(false); setOpen(false);
  }

  const handleSelect = (result: SearchResult) => {
    setOpen(false);
    setQuery("");
    setResults([]);
    if (result.url && result.url !== "#") {
      window.location.href = result.url;
    }
  };

  const handleViewAll = () => {
    setOpen(false);
    setQuery("");
    setResults([]);
    window.location.href = `${workspace ? "/dashboard/project-tasks/search" : "/dashboard/search"}?q=${encodeURIComponent(query)}`;
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && query.trim()) handleViewAll();
  };

  const dropdown = open && mounted
    ? createPortal(
        <div
          ref={dropdownRef}
          className="fixed bg-white/95 backdrop-blur-xl rounded-2xl border border-white/60 shadow-2xl overflow-y-auto hide-scrollbar [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
          style={{
            top: containerRef.current
              ? containerRef.current.getBoundingClientRect().bottom + 8
              : 0,
            left: containerRef.current
              ? containerRef.current.getBoundingClientRect().left
              : 0,
            width: containerRef.current
              ? containerRef.current.getBoundingClientRect().width
              : 400,
            maxHeight: 384,
            zIndex: 99999,
          }}
        >
          {results.length === 0 && !loading ? (
            <div className="px-4 py-8 text-center w-full">
              <Search size={24} className="text-slate-300 mx-auto mb-2" />
              <p className="text-sm text-slate-500">No results found for "{query}"</p>
            </div>
          ) : (
            <div className="w-full">
              {results.map((result, index) => {
                const Icon = TYPE_ICONS[result.type] || CheckCircle2;
                return (
                  <button
                    key={`${result.type}-${result.id}-${index}`}
                    onClick={() => handleSelect(result)}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[#8a9df0]/5 transition-colors text-left border-b border-slate-100 last:border-0"
                  >
                    <div className={`p-1.5 rounded-lg bg-white/50 shrink-0 ${
                      result.type === "task" ? "text-blue-500" :
                      result.type === "issue" ? "text-red-500" :
                      result.type === "project" ? "text-[#8a9df0]" :
                      result.type === "ticket" ? "text-purple-500" : "text-cyan-500"
                    }`}>
                      <Icon size={16} />
                    </div>
                    <div className="flex-1 min-w-0 w-full">
                      <p className="text-sm font-medium text-slate-800 truncate">{result.title}</p>
                      {result.subtitle && <p className="text-xs text-slate-500 truncate">{result.subtitle}</p>}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {result.status && (
                        <Badge className={`text-[10px] border-0 ${
                          result.status === "DONE" || result.status === "RESOLVED" ? "bg-green-100 text-green-700" :
                          result.status === "IN_PROGRESS" ? "bg-blue-100 text-blue-700" :
                          result.status === "PENDING" || result.status === "OPEN" ? "bg-yellow-100 text-yellow-700" :
                          "bg-slate-100 text-slate-600"
                        }`}>{result.status}</Badge>
                      )}
                      <Badge className={`text-[10px] border-0 ${
                        result.type === "task" ? "bg-blue-50 text-blue-600" :
                        result.type === "issue" ? "bg-red-50 text-red-600" :
                        result.type === "project" ? "bg-[#8a9df0]/10 text-[#8a9df0]" :
                        "bg-purple-50 text-purple-600"
                      }`}>{TYPE_LABELS[result.type]}</Badge>
                    </div>
                  </button>
                );
              })}
              {total > 0 && (
                <button
                  onClick={handleViewAll}
                  className="w-full text-center text-sm text-[#8a9df0] hover:bg-[#8a9df0]/5 py-3 border-t border-slate-100 font-medium"
                >
                  View all {total} results →
                </button>
              )}
            </div>
          )}
        </div>,
        document.body
      )
    : null;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        containerRef.current && !containerRef.current.contains(target) &&
        dropdownRef.current && !dropdownRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (isSearchPage) return null;

  return (
    <div ref={containerRef} className="relative w-full max-w-full sm:max-w-md">
      <div className="relative w-full">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 z-10" />
        <Input
          value={query}
          onChange={(e) => updateQuery(e.target.value)}
          onFocus={() => { if (results.length > 0) setOpen(true); }}
          onKeyDown={handleKeyDown}
          aria-label={workspace ? "Search across project tasks" : "Search"}
          placeholder={workspace ? "Search project tasks..." : "Search..."}
          className="pl-10 pr-10 bg-white/40 border border-white/50 rounded-xl h-10 text-sm placeholder:text-slate-400 focus:ring-2 focus:ring-[#C8D9FC] focus:border-[#8a9df0] transition-all w-full"
        />
        {loading && <Loader2 size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8a9df0] animate-spin z-10" />}
        {query && !loading && (
          <button onClick={() => updateQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 z-10 shrink-0">
            <X size={16} />
          </button>
        )}
      </div>
      {dropdown}
    </div>
  );
}
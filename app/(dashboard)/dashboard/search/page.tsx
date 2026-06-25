"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { searchApi } from "@/services/search.service";
import { SearchResult } from "@/types/search.types";
import {
  Search,
  Loader2,
  CheckCircle2,
  AlertCircle,
  FolderKanban,
  Ticket,
  User,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";

const TYPE_ICONS: Record<string, any> = {
  task: CheckCircle2,
  issue: AlertCircle,
  project: FolderKanban,
  ticket: Ticket,
  employee: User,
};

const TYPE_LABELS: Record<string, string> = {
  task: "Task",
  issue: "Issue",
  project: "Project",
  ticket: "Ticket",
  employee: "Employee",
};

const TYPE_GRADIENTS: Record<string, string> = {
  task: "from-blue-100 to-blue-50 border-blue-200",
  issue: "from-red-100 to-orange-50 border-red-200",
  project: "from-[#E3D7FF]/40 to-[#8a9df0]/10 border-[#8a9df0]/20",
  ticket: "from-purple-100 to-violet-50 border-purple-200",
  employee: "from-cyan-100 to-teal-50 border-cyan-200",
};

function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") || "";

  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const limit = 20;

  const performSearch = useCallback(async (q: string, p: number) => {
    if (!q || q.length < 1) return;
    setLoading(true);
    try {
      const res = await searchApi.global(q, p, limit);
      setResults(res.data);
      setTotal(res.meta.total);
      setPage(p);
    } catch (error) {
      console.error("Search failed:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialQ) performSearch(initialQ, 1);
  }, [initialQ]);

  const totalPages = Math.ceil(total / limit);

  const groupedResults = results.reduce((acc, result) => {
    if (!acc[result.type]) acc[result.type] = [];
    acc[result.type].push(result);
    return acc;
  }, {} as Record<string, SearchResult[]>);

  const typeOrder = ["task", "issue", "project", "ticket", "employee"];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full w-full">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-[#8a9df0] mx-auto mb-4" />
          <p className="text-slate-500 text-sm">Searching for "<strong>{initialQ}</strong>"...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] w-full">
        <div className="w-full space-y-8">
          <div className="flex items-center justify-between w-full flex-wrap gap-3">
            <button onClick={() => router.back()} className="flex items-center gap-2 text-slate-600 hover:text-[#8a9df0] transition-colors group">
              <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
              <span>Back</span>
            </button>
            {total > 0 && (
              <p className="text-sm text-slate-500">
                <strong>{total}</strong> result{total > 1 ? "s" : ""} for "<strong>{initialQ}</strong>"
              </p>
            )}
          </div>

          {!loading && total === 0 && initialQ && (
            <div className="bg-white/40 rounded-3xl p-16 text-center w-full">
              <div className="w-20 h-20 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-6">
                <Search size={36} className="text-slate-300" />
              </div>
              <h3 className="text-xl font-bold text-slate-700 mb-2">No results found</h3>
              <p className="text-slate-500 max-w-md mx-auto">
                We couldn't find anything for "<strong>{initialQ}</strong>". Try different keywords or check your spelling.
              </p>
            </div>
          )}

          {typeOrder.map((type) => {
            const items = groupedResults[type];
            if (!items || items.length === 0) return null;
            const Icon = TYPE_ICONS[type] || CheckCircle2;

            return (
              <div key={type} className="space-y-3 w-full">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl bg-gradient-to-br ${TYPE_GRADIENTS[type]} border`}>
                    <Icon size={20} className={
                      type === "task" ? "text-blue-600" :
                      type === "issue" ? "text-red-500" :
                      type === "project" ? "text-[#8a9df0]" :
                      type === "ticket" ? "text-purple-600" : "text-cyan-600"
                    } />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800">{TYPE_LABELS[type]}s</h3>
                  <Badge className="bg-slate-100 text-slate-600 border-0 text-xs">{items.length}</Badge>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full">
                  {items.map((result, index) => (
                    <Link
                      key={`${result.type}-${result.id}-${index}`}
                      href={result.url !== "#" ? result.url : "#"}
                      className={`block bg-gradient-to-br ${TYPE_GRADIENTS[type]} rounded-2xl p-5 hover:shadow-lg hover:scale-[1.02] transition-all duration-200 group w-full`}
                    >
                      <div className="flex items-start gap-3 w-full">
                        <div className={`p-2 rounded-xl bg-white/70 ${type === "task" ? "text-blue-500" : type === "issue" ? "text-red-500" : type === "project" ? "text-[#8a9df0]" : type === "ticket" ? "text-purple-500" : "text-cyan-500"} group-hover:scale-110 transition-transform shrink-0`}>
                          <Icon size={18} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-slate-800 group-hover:text-[#8a9df0] transition-colors truncate">
                            {result.title}
                          </h4>
                          {result.subtitle && (
                            <p className="text-xs text-slate-500 mt-1 truncate">{result.subtitle}</p>
                          )}
                          <div className="flex items-center gap-2 mt-3 flex-wrap">
                            {result.status && (
                              <Badge className={`text-[10px] border-0 ${
                                result.status === "DONE" || result.status === "RESOLVED" ? "bg-green-100 text-green-700" :
                                result.status === "IN_PROGRESS" ? "bg-blue-100 text-blue-700" :
                                result.status === "PENDING" || result.status === "OPEN" ? "bg-yellow-100 text-yellow-700" :
                                result.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-600"
                              }`}>
                                {result.status}
                              </Badge>
                            )}
                            {result.badge && (
                              <Badge className="text-[10px] border-0 bg-white/60 text-slate-500">
                                {result.badge}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4 pb-8 w-full flex-wrap">
              <button
                onClick={() => performSearch(initialQ, page - 1)}
                disabled={page === 1}
                className="px-5 py-2.5 rounded-xl bg-white/40 border border-border text-sm text-slate-600 hover:bg-white/60 disabled:opacity-40 disabled:cursor-not-allowed transition-all font-medium"
              >
                ← Previous
              </button>
              <div className="flex items-center gap-1 flex-wrap justify-center">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => performSearch(initialQ, p)}
                    className={`w-9 h-9 rounded-xl text-sm font-medium transition-all ${
                      p === page
                        ? "bg-gradient-to-r from-[#8a9df0] to-[#E3D7FF] text-white shadow-md"
                        : "bg-white/40 border border-border text-slate-600 hover:bg-white/60"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
              <button
                onClick={() => performSearch(initialQ, page + 1)}
                disabled={page === totalPages}
                className="px-5 py-2.5 rounded-xl bg-white/40 border border-border text-sm text-slate-600 hover:bg-white/60 disabled:opacity-40 disabled:cursor-not-allowed transition-all font-medium"
              >
                Next →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-full w-full">
        <Loader2 className="h-10 w-10 animate-spin text-[#8a9df0]" />
      </div>
    }>
      <SearchContent />
    </Suspense>
  );
}
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { dailyIssueApi } from "@/services/daily-issue.service";
import { DailyIssue } from "@/types/daily-issue.types";
import { toast } from "sonner";
import {
  Plus, AlertTriangle, CheckCircle2, Ban, MapPin, Calendar,
  ChevronLeft, ChevronRight,
} from "lucide-react";

const PER_PAGE = 6;

export default function IssuesPage() {
  const searchParams = useSearchParams();
  const statusFilter = searchParams.get("status") || "";

  const [issues, setIssues] = useState<DailyIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchIssues = async (currentPage: number) => {
    try {
      setLoading(true);
      const res = await dailyIssueApi.getAll({
        limit: PER_PAGE,
        page: currentPage,
        ...(statusFilter ? { status: statusFilter } : {}),
      });
      setIssues(res.data);
      setTotalPages(res.meta?.totalPages || 1);
    } catch {
      toast.error("Failed to load issues");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssues(page);
  }, [page, statusFilter]);

  useEffect(() => {
    setPage(1);
  }, [statusFilter]);

  const getStatusBadge = (status: string) => {
    const config: Record<string, { icon: any; className: string }> = {
      OPEN: { icon: AlertTriangle, className: "bg-orange-100 text-orange-700" },
      RESOLVED: { icon: CheckCircle2, className: "bg-green-100 text-green-700" },
      BLOCKED: { icon: Ban, className: "bg-red-100 text-red-700" },
    };
    const item = config[status] || config.OPEN;
    const Icon = item.icon;
    return (
      <Badge className={`${item.className} border-0 shadow-sm gap-1`}>
        <Icon size={12} />{status}
      </Badge>
    );
  };

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] w-full">
        <div className="w-full">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 w-full">
            <div>
              <h2 className="text-2xl font-bold text-foreground">Daily Issues</h2>
              <p className="text-sm text-muted-foreground mt-1">
                {statusFilter
                  ? `Filtered by status: ${statusFilter}`
                  : "Track and manage daily issues."}
              </p>
            </div>
            <Link href="/dashboard/issues/new">
              <Button className="bg-gradient-to-r from-orange-400 via-amber-400 to-yellow-400 hover:opacity-90 text-white rounded-xl shadow-lg shadow-orange-300/50 transition-all duration-300 hover:shadow-xl hover:shadow-orange-300/70 hover:-translate-y-0.5">
                <Plus className="mr-2 h-4 w-4" />New Issue
              </Button>
            </Link>
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-64 w-full">
              <div className="w-10 h-10 border-4 border-orange-400 border-t-yellow-400 rounded-full animate-spin" />
            </div>
          ) : issues.length === 0 ? (
            <div className="bg-gradient-to-br from-orange-400/5 via-amber-400/10 to-yellow-400/5 rounded-3xl p-12 text-center flex flex-col items-center border-2 border-dashed border-orange-400/30 w-full">
              <div className="p-4 bg-gradient-to-br from-orange-400/20 to-yellow-400/20 rounded-2xl mb-4">
                <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-orange-400/30 to-yellow-400/30 flex items-center justify-center">
                  <AlertTriangle className="h-8 w-8 text-orange-500" />
                </div>
              </div>
              <h3 className="text-lg font-semibold text-foreground">
                {statusFilter ? `No ${statusFilter} issues` : "No issues found"}
              </h3>
              <p className="text-muted-foreground mb-6">
                {statusFilter ? "Try another filter." : "Get started by creating a new issue."}
              </p>
              <Link href="/dashboard/issues/new">
                <Button className="bg-gradient-to-r from-orange-400 to-amber-400 text-white rounded-xl shadow-md shadow-orange-300/50">
                  Create Issue
                </Button>
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
                {issues.map((issue) => (
                  <Link key={issue.id} href={`/dashboard/issues/${issue.id}`} className="w-full">
                    <div className="group relative bg-gradient-to-br from-white/70 via-white/50 to-orange-50/20 backdrop-blur-xl rounded-3xl p-6 border-2 border-white/60 hover:border-orange-400/40 transition-all duration-300 cursor-pointer h-full flex flex-col overflow-hidden hover:shadow-2xl hover:shadow-orange-200/50 hover:-translate-y-1 w-full">
                      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-orange-400 via-amber-400 to-yellow-400 rounded-t-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                      <div className="flex items-start gap-3 mb-4 w-full">
                        <div className="w-12 h-12 rounded-2xl border-2 border-white/90 shadow-lg overflow-hidden bg-gradient-to-br from-orange-400/30 via-amber-400/30 to-yellow-400/30 shrink-0 group-hover:scale-110 group-hover:shadow-xl group-hover:shadow-orange-300/50 transition-all duration-300 flex items-center justify-center">
                          <AlertTriangle className="h-6 w-6 text-orange-600" />
                        </div>

                        <div className="flex-1 min-w-0 pt-0.5">
                          <h3 className="text-base font-bold text-foreground group-hover:text-orange-600 transition-colors line-clamp-2">
                            {issue.issue}
                          </h3>
                        </div>

                        {getStatusBadge(issue.status)}
                      </div>

                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mb-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Calendar size={12} />
                            {issue.issueDates?.slice(0, 3).map((date, i) => (
                              <span key={i} className="bg-orange-50 text-orange-700 px-1.5 py-0.5 rounded text-[10px] font-medium">
                                {new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                              </span>
                            ))}
                            {issue.issueDates && issue.issueDates.length > 3 && (
                              <span className="text-slate-400 text-[10px]">+{issue.issueDates.length - 3} more</span>
                            )}
                          </div>
                          {issue.location && (
                            <span className="flex items-center gap-1.5">
                              <MapPin size={12} />
                              {issue.location}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="pt-4 border-t border-orange-400/20 flex items-center justify-between w-full">
                        <div className="flex items-center gap-1.5 bg-orange-400/10 px-3 py-1.5 rounded-full">
                          <AlertTriangle size={14} className="text-orange-500" />
                          <span className="text-orange-600 font-semibold text-xs">Issue #{issue.id.slice(0, 8)}</span>
                        </div>
                        {issue.status === "RESOLVED" && issue.resolvedBy ? (
                          <div className="flex items-center gap-1.5 bg-green-400/10 px-3 py-1.5 rounded-full">
                            <CheckCircle2 size={14} className="text-green-500" />
                            <span className="text-green-600 font-semibold text-xs">
                              {issue.resolvedBy.firstName} {issue.resolvedBy.lastName}
                            </span>
                          </div>
                        ) : issue.status === "RESOLVED" ? (
                          <div className="flex items-center gap-1.5 bg-green-400/10 px-3 py-1.5 rounded-full">
                            <CheckCircle2 size={14} className="text-green-500" />
                            <span className="text-green-600 font-semibold text-xs">Resolved</span>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 mt-10 w-full">
                  <Button
                    variant="outline"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1 || loading}
                    className="rounded-xl border-orange-400/40 text-orange-600 hover:bg-orange-50 disabled:opacity-40"
                  >
                    <ChevronLeft size={16} className="mr-1" /> Previous
                  </Button>

                  <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-orange-400/10 via-amber-400/10 to-yellow-400/10 border border-orange-400/20">
                    <span className="text-sm font-semibold text-orange-600">{page}</span>
                    <span className="text-sm text-slate-400">/</span>
                    <span className="text-sm text-slate-500">{totalPages}</span>
                  </div>

                  <Button
                    variant="outline"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages || loading}
                    className="rounded-xl border-orange-400/40 text-orange-600 hover:bg-orange-50 disabled:opacity-40"
                  >
                    Next <ChevronRight size={16} className="ml-1" />
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
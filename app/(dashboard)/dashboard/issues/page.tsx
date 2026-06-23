"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { dailyIssueApi } from "@/services/daily-issue.service";
import { DailyIssue } from "@/types/daily-issue.types";
import { toast } from "sonner";
import { Plus, AlertCircle, Loader2, CheckCircle2, ShieldAlert, Ban, Clock } from "lucide-react";

export default function IssuesPage() {
  const [issues, setIssues] = useState<DailyIssue[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchIssues = async () => {
    try {
      setLoading(true);
      const res = await dailyIssueApi.getAll({ limit: 50 });
      setIssues(res.data);
    } catch {
      toast.error("Failed to load issues");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssues();
  }, []);

  const getStatusBadge = (status: string) => {
    const config: Record<string, { icon: any; className: string }> = {
      OPEN: { icon: AlertCircle, className: "bg-red-100 text-red-700" },
      RESOLVED: { icon: CheckCircle2, className: "bg-green-100 text-green-700" },
      BLOCKED: { icon: Ban, className: "bg-yellow-100 text-yellow-700" },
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
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto">
        <div className="w-full space-y-6">
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-800">Daily Issues</h2>
              <p className="text-sm text-slate-400 mt-1">Track and manage daily issues.</p>
            </div>
            <Link href="/dashboard/issues/new">
              <Button className="bg-gradient-to-r from-[#8a9df0] to-[#F995E1] hover:opacity-90 text-white rounded-xl shadow-lg h-10 text-sm gap-2">
                <Plus className="h-4 w-4" />New Issue
              </Button>
            </Link>
          </div>

          {/* Content */}
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" />
            </div>
          ) : issues.length === 0 ? (
            <div className="bg-white/40 rounded-3xl p-12 text-center">
              <ShieldAlert className="h-16 w-16 text-[#8a9df0]/50 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-700">No issues found</h3>
              <p className="text-sm text-slate-400 mt-1">Create your first issue to get started</p>
            </div>
          ) : (
            <div className="space-y-3">
              {issues.map((issue) => (
                <Link key={issue.id} href={`/dashboard/issues/${issue.id}`}>
                  <div className="bg-white/40 backdrop-blur-sm rounded-2xl p-5 border border-white/40 hover:border-[#8a9df0]/30 hover:bg-white/60 transition-all shadow-sm">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-800 truncate">{issue.issue}</p>
                        <div className="flex items-center gap-4 mt-2">
                          <span className="text-xs text-slate-400 flex items-center gap-1">
                            <Clock size={11} />
                            {new Date(issue.createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </span>
                          {issue.location && (
                            <span className="text-xs text-slate-400 truncate">📍 {issue.location}</span>
                          )}
                        </div>
                      </div>
                      {getStatusBadge(issue.status)}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
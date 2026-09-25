"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { weeklyReportApi, LatestReportInfo } from "@/services/weekly-report.service";
import { generateDocx } from "@/lib/generate-docx";
import { FileText, Calendar, ArrowRight, Download, Loader2 } from "lucide-react";
import { toast } from "sonner";

export function LatestReportBanner() {
  const [report, setReport] = useState<LatestReportInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const fetchLatest = async () => {
      try {
        const data = await weeklyReportApi.getMyLatest();
        setReport(data);
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    };
    fetchLatest();
  }, []);

  const handleDownloadDocx = async () => {
    try {
      setDownloading(true);
      const full = await weeklyReportApi.getMyLatestFull();
      if (!full) {
        toast.error("No report found to download");
        return;
      }
      const filename = `${full.employee.firstName}_${full.employee.lastName}_Report.docx`;
      await generateDocx(full.data, filename);
      toast.success("Report downloaded");
    } catch (e: any) {
      toast.error("Failed to download report");
    } finally {
      setDownloading(false);
    }
  };

  if (loading || !report) return null;

  const submittedAt = new Date(report.createdAt).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="bg-gradient-to-r from-[#F995E1]/5 via-[#a78bfa]/5 to-[#8a9df0]/5 backdrop-blur-sm rounded-3xl p-5 border border-white/60 w-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 w-full">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="p-2.5 bg-[#F995E1]/10 rounded-2xl text-[#c73e8d]/70 shrink-0">
            <FileText size={18} />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-slate-400 mb-0.5">Your last report was submitted on</p>
            <p className="text-sm font-medium text-slate-700 flex items-center gap-1.5">
              <Calendar size={13} className="text-[#c73e8d]/70" />
              {submittedAt}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleDownloadDocx}
            disabled={downloading}
            className="flex items-center gap-1.5 text-[#c73e8d] hover:text-[#a78bfa] text-xs font-medium bg-white/60 hover:bg-white/90 rounded-xl px-3 py-2 border border-[#c73e8d]/20 transition-all disabled:opacity-50"
          >
            {downloading ? <Loader2 size={12} className="animate-spin" /> : <Download size={12} />}
            Download DOCX
          </button>

          <Link href="/dashboard/reports">
            <button className="flex items-center gap-1.5 text-[#a78bfa] hover:text-[#8a9df0] text-xs font-medium bg-white/60 hover:bg-white/90 rounded-xl px-3 py-2 border border-[#a78bfa]/20 transition-all">
              View Reports
              <ArrowRight size={12} />
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
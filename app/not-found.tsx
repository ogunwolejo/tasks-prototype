"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { Home, ArrowLeft, Search, AlertTriangle } from "lucide-react";
import Link from "next/link";

export default function NotFoundPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#C0DAFD] via-[#E3D7FF] to-[#D7DAF9] flex items-center justify-center p-4">
      <div className="w-full max-w-lg text-center">
        
        {/* Decorative circles */}
        <div className="relative mb-8">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-[#F995E1]/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-[#8a9df0]/10 rounded-full blur-2xl" />
          
          <div className="relative">
            <div className="w-28 h-28 mx-auto rounded-3xl bg-gradient-to-br from-[#F995E1]/20 via-[#c73e8d]/20 to-[#8a9df0]/20 border-2 border-white/60 flex items-center justify-center shadow-xl backdrop-blur-sm">
              <AlertTriangle size={48} className="text-[#F995E1]" />
            </div>
            <div className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-white shadow-lg flex items-center justify-center border-2 border-[#F995E1]/20">
              <span className="text-lg">🔍</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <h1 className="text-7xl sm:text-8xl font-bold bg-gradient-to-r from-[#F995E1] via-[#c73e8d] to-[#8a9df0] bg-clip-text text-transparent mb-4">
          404
        </h1>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-800 mb-3">
          Page Not Found
        </h2>
        <p className="text-slate-500 text-sm sm:text-base max-w-sm mx-auto mb-8">
          The page you&apos;re looking for doesn&apos;t exist or has been moved. 
          Let&apos;s get you back on track.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button
            onClick={() => router.back()}
            variant="outline"
            className="rounded-xl border-[#8a9df0]/40 text-[#8a9df0] hover:bg-[#8a9df0]/5 h-10 text-sm gap-2 w-full sm:w-auto"
          >
            <ArrowLeft size={16} />Go Back
          </Button>
          <Button
            onClick={() => router.push("/dashboard")}
            className="bg-gradient-to-r from-[#8a9df0] to-[#F995E1] text-white rounded-xl h-10 text-sm gap-2 shadow-md hover:opacity-90 w-full sm:w-auto"
          >
            <Home size={16} />Back to Dashboard
          </Button>
        </div>

        {/* Quick Links */}
        <div className="mt-10 pt-8 border-t border-white/30">
          <p className="text-xs text-slate-400 mb-4">Quick Links</p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {[
              { label: "Dashboard", href: "/dashboard" },
              { label: "Projects", href: "/dashboard/projects" },
              { label: "Tasks", href: "/dashboard/daily-tasks" },
              { label: "Tickets", href: "/dashboard/tickets" },
              { label: "Team", href: "/dashboard/team" },
              { label: "Profile", href: "/dashboard/profile" },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="px-4 py-2 rounded-xl bg-white/40 border border-white/60 text-sm text-slate-600 hover:text-[#8a9df0] hover:bg-white/60 hover:border-[#8a9df0]/30 transition-all"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Footer */}
        <p className="text-xs text-slate-400 mt-8">
          © {new Date().getFullYear()} Diagonally Task
        </p>
      </div>
    </div>
  );
}
// components/dashboard/StatsCards.tsx
"use client";

import { FolderKanban, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function StatsCards() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
      <Card className="border-white/50 bg-gradient-to-br from-[#C0DAFD] to-[#C8D9FC] backdrop-blur-sm shadow-sm relative overflow-hidden group">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm lg:text-base font-medium text-slate-800">
            Active Projects
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl lg:text-3xl font-semibold text-slate-800">
            12
          </p>
        </CardContent>
        <FolderKanban
          className="absolute -bottom-4 -right-4 text-white/30 group-hover:scale-110 transition-transform"
          size={80}
          strokeWidth={1.5}
        />
      </Card>

      <Card className="border-white/50 bg-gradient-to-br from-[#E3D7FF] to-[#D7DAF9] backdrop-blur-sm shadow-sm relative overflow-hidden group">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm lg:text-base font-medium text-slate-800">
            Tasks Pending
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl lg:text-3xl font-semibold text-slate-800">8</p>
        </CardContent>
        <Clock
          className="absolute -bottom-4 -right-4 text-white/30 group-hover:scale-110 transition-transform"
          size={80}
          strokeWidth={1.5}
        />
      </Card>

      <Card className="border-white/50 bg-gradient-to-br from-[#F7CCF0] to-[#F995E1] backdrop-blur-sm shadow-sm relative overflow-hidden group sm:col-span-2 lg:col-span-1">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm lg:text-base font-medium text-slate-800">
            Productivity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl lg:text-3xl font-semibold text-slate-800">
            85%
          </p>
        </CardContent>
        <div className="absolute -bottom-4 -right-4 text-white/30 group-hover:scale-110 transition-transform">
          <svg
            width="80"
            height="80"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
          </svg>
        </div>
      </Card>
    </div>
  );
}

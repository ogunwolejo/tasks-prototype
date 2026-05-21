// components/dashboard/ProgressChart.tsx
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ProgressChart() {
  return (
    <Card className="bg-white/40 backdrop-blur-md border-white/60 shadow-sm">
      <CardHeader>
        <CardTitle className="text-sm lg:text-base font-medium text-slate-800">
          Today's Progress
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center">
        <div
          className="relative w-32 h-32 lg:w-40 lg:h-40 rounded-full flex items-center justify-center"
          style={{
            background:
              "conic-gradient(#8a9df0 0% 65%, #F995E1 65% 85%, #E3D7FF 85% 100%)",
          }}
        >
          <div className="w-24 h-24 lg:w-28 lg:h-28 bg-[#f2f4fe] rounded-full flex items-center justify-center flex-col shadow-inner backdrop-blur-xl">
            <span className="text-xl lg:text-2xl font-bold text-slate-800">
              65%
            </span>
            <span className="text-[10px] lg:text-xs text-slate-500">Done</span>
          </div>
        </div>
        <div className="mt-4 lg:mt-6 flex flex-wrap justify-center gap-3 lg:gap-4 w-full text-[10px] lg:text-xs text-slate-600">
          <div className="flex items-center gap-1">
            <div className="w-2.5 h-2.5 lg:w-3 lg:h-3 rounded-full bg-[#8a9df0]" />
            Done
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2.5 h-2.5 lg:w-3 lg:h-3 rounded-full bg-[#F995E1]" />
            In Progress
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2.5 h-2.5 lg:w-3 lg:h-3 rounded-full bg-[#E3D7FF]" />
            Todo
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

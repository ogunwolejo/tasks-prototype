// components/dashboard/WeeklyChart.tsx
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function WeeklyChart() {
  const data = [
    { day: "Mon", height: 40 },
    { day: "Tue", height: 70 },
    { day: "Wed", height: 45 },
    { day: "Thu", height: 90 },
    { day: "Fri", height: 65 },
    { day: "Sat", height: 30 },
    { day: "Sun", height: 80 },
  ];

  return (
    <Card className="bg-white/40 backdrop-blur-md border-white/60 shadow-sm">
      <CardHeader>
        <CardTitle className="text-sm lg:text-base font-medium text-slate-800">
          Task Completion (Weekly)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-40 lg:h-48 flex items-end justify-between gap-1 lg:gap-2 px-1 lg:px-2">
          {data.map((item, i) => (
            <div
              key={i}
              className="flex flex-col items-center gap-2 flex-1 group"
            >
              <div className="w-full bg-white/50 rounded-t-lg relative flex items-end overflow-hidden h-full">
                <div
                  className="w-full bg-gradient-to-t from-[#8a9df0] to-[#C8D9FC] rounded-t-lg group-hover:opacity-80 transition-opacity"
                  style={{ height: `${item.height}%` }}
                />
              </div>
              <span className="text-[10px] lg:text-xs text-slate-500 font-medium">
                {item.day}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

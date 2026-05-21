// app/dashboard/page.tsx
"use client";

import { StatsCards } from "@/components/dashboard/StatsCards";
import { WeeklyChart } from "@/components/dashboard/WeeklyChart";
import { ProgressChart } from "@/components/dashboard/ProgressChart";
import { TaskList } from "@/components/dashboard/TaskList";

export default function DashboardPage() {
  return (
    <div className="space-y-4 lg:space-y-6">
      {/* Top Cards */}
      <StatsCards />

      {/* Middle Section: Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        <div className="lg:col-span-2">
          <WeeklyChart />
        </div>
        <div className="lg:col-span-1">
          <ProgressChart />
        </div>
      </div>

      {/* Bottom Section: My Tasks */}
      <TaskList />
    </div>
  );
}

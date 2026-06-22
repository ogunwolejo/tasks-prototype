"use client";

import { useEffect, useState } from "react";
import { dashboardApi } from "@/services/dashboard.service";
import { WeeklyChartData } from "@/types/dashboard.types";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Loader2 } from "lucide-react";

const COLORS = ["#8a9df0", "#F995E1"];

export function WeeklyChart() {
  const [data, setData] = useState<WeeklyChartData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try { setLoading(true); setData(await dashboardApi.getWeeklyChart()); }
    catch { console.error("Failed to fetch weekly chart"); }
    finally { setLoading(false); }
  };

  if (loading) {
    return (
      <div className="bg-white/40 rounded-3xl p-6 border border-white/60 h-80 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" />
      </div>
    );
  }

  return (
    <div className="bg-white/40 rounded-3xl p-6 border border-white/60">
      <h3 className="text-lg font-bold text-slate-800 mb-4">This Week</h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} barGap={4}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="day" tick={{ fill: "#64748b", fontSize: 12 }} />
          <YAxis tick={{ fill: "#64748b", fontSize: 12 }} />
          <Tooltip contentStyle={{ backgroundColor: "rgba(255,255,255,0.9)", border: "1px solid #e2e8f0", borderRadius: "12px" }} />
          <Legend />
          <Bar dataKey="tasks" name="Tasks" fill={COLORS[0]} radius={[8, 8, 0, 0]} />
          <Bar dataKey="issues" name="Issues" fill={COLORS[1]} radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
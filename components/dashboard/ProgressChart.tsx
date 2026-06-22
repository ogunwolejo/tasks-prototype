"use client";

import { useEffect, useState } from "react";
import { dashboardApi } from "@/services/dashboard.service";
import { ProgressData } from "@/types/dashboard.types";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { Loader2 } from "lucide-react";

const COLORS = ["#94a3b8", "#8a9df0", "#4ade80", "#facc15", "#f87171"];

export function ProgressChart() {
  const [data, setData] = useState<ProgressData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try { setLoading(true); setData(await dashboardApi.getProgressChart()); }
    catch { console.error("Failed to fetch progress"); }
    finally { setLoading(false); }
  };

  if (loading) {
    return (
      <div className="bg-white/40 rounded-3xl p-6 border border-white/60 h-80 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" />
      </div>
    );
  }

  if (!data) return null;

  const chartData = [
    { name: "Todo", value: data.todo },
    { name: "In Progress", value: data.inProgress },
    { name: "Done", value: data.done },
    { name: "Suspended", value: data.suspended },
    { name: "Stopped", value: data.stopped },
  ].filter((d) => d.value > 0);

  return (
    <div className="bg-white/40 rounded-3xl p-6 border border-white/60">
      <h3 className="text-lg font-bold text-slate-800 mb-4">Task Progress</h3>
      {chartData.length === 0 ? (
        <p className="text-sm text-slate-500 text-center py-12">No data yet</p>
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <PieChart>
            <Pie data={chartData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3} dataKey="value">
              {chartData.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ backgroundColor: "rgba(255,255,255,0.9)", border: "1px solid #e2e8f0", borderRadius: "12px" }} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
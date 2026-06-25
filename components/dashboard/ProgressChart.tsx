"use client";

import { useEffect, useState } from "react";
import { dashboardApi } from "@/services/dashboard.service";
import { ProgressData } from "@/types/dashboard.types";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { Loader2, FolderKanban } from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  Todo: "#F995E1",
  "In Progress": "#8a9df0",
  Done: "#4ade80",
  Suspended: "#facc15",
  Stopped: "#f87171",
};

const STATUS_GRADIENTS: Record<string, string> = {
  Todo: "from-slate-400 to-slate-500",
  "In Progress": "from-[#8a9df0] to-[#a78bfa]",
  Done: "from-emerald-400 to-green-500",
  Suspended: "from-yellow-400 to-amber-500",
  Stopped: "from-red-400 to-rose-500",
};

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white/95 backdrop-blur-xl rounded-2xl p-4 border border-white/60 shadow-2xl min-w-[220px]">
        <div className="flex items-center gap-2 mb-2">
          <div 
            className="w-3 h-3 rounded-full" 
            style={{ backgroundColor: data.color }}
          />
          <span className="font-bold text-sm text-slate-800">{data.name}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-500">Count</span>
          <span className="text-lg font-bold text-slate-800">{data.value}</span>
        </div>
        <div className="mt-2 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-1 text-xs text-slate-400">
            <span className={`w-2 h-2 rounded-full bg-gradient-to-r ${STATUS_GRADIENTS[data.name] || "from-slate-400 to-slate-500"}`} />
            <span>{data.percentage}% of total</span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

const renderLegend = (props: any) => {
  const { payload } = props;
  return (
    <div className="flex flex-wrap justify-center gap-2 mt-4">
      {payload.map((entry: any, index: number) => (
        <div key={`legend-${index}`} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/50 border border-white/60">
          <div 
            className="w-2.5 h-2.5 rounded-full" 
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-xs font-medium text-slate-600">{entry.value}</span>
        </div>
      ))}
    </div>
  );
};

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
      <div className="bg-white/40 rounded-3xl p-6 border border-white/60 h-80 flex items-center justify-center w-full">
        <Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" />
      </div>
    );
  }

  if (!data) return null;

  const total = data.todo + data.inProgress + data.done + data.suspended + data.stopped;

  const chartData = [
    { name: "Todo", value: data.todo, color: STATUS_COLORS["Todo"], percentage: total > 0 ? ((data.todo / total) * 100).toFixed(1) : "0" },
    { name: "In Progress", value: data.inProgress, color: STATUS_COLORS["In Progress"], percentage: total > 0 ? ((data.inProgress / total) * 100).toFixed(1) : "0" },
    { name: "Done", value: data.done, color: STATUS_COLORS["Done"], percentage: total > 0 ? ((data.done / total) * 100).toFixed(1) : "0" },
    { name: "Suspended", value: data.suspended, color: STATUS_COLORS["Suspended"], percentage: total > 0 ? ((data.suspended / total) * 100).toFixed(1) : "0" },
    { name: "Stopped", value: data.stopped, color: STATUS_COLORS["Stopped"], percentage: total > 0 ? ((data.stopped / total) * 100).toFixed(1) : "0" },
  ].filter((d) => d.value > 0);

  return (
    <div className="bg-white/40 rounded-3xl p-6 border border-white/60 w-full overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-slate-800">Task Progress</h3>
        <span className="text-xs text-slate-400 bg-white/50 px-2 py-1 rounded-full">{total} total</span>
      </div>
      
      {chartData.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12">
          <FolderKanban className="h-12 w-12 text-[#8a9df0]/30 mb-3" />
          <p className="text-sm text-slate-500">No data yet</p>
        </div>
      ) : (
        <div className="w-full overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          <div className="min-w-[280px] w-full">
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie 
                  data={chartData} 
                  cx="50%" 
                  cy="50%" 
                  innerRadius={55} 
                  outerRadius={90} 
                  paddingAngle={4} 
                  dataKey="value"
                  strokeWidth={0}
                >
                  {chartData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.color}
                      className="hover:opacity-80 transition-opacity cursor-pointer"
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend content={renderLegend} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Status Summary Cards */}
      {chartData.length > 0 && (
        <div className="grid grid-cols-5 gap-1.5 mt-4">
          {chartData.map((item) => (
            <div 
              key={item.name}
              className={`text-center p-2 rounded-xl bg-gradient-to-b ${STATUS_GRADIENTS[item.name]} text-white`}
            >
              <p className="text-lg font-bold leading-tight">{item.value}</p>
              <p className="text-[9px] font-medium opacity-90 truncate">{item.name}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
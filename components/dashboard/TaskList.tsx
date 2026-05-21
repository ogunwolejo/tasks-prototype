// components/dashboard/TaskList.tsx
"use client";

import { CheckCircle2, Clock, Circle, MoreHorizontal } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface Task {
  id: number;
  title: string;
  project: string;
  status: "DONE" | "IN_PROGRESS" | "TODO";
  time: string;
}

const todayTasks: Task[] = [
  {
    id: 1,
    title: "Design Dashboard UI",
    project: "Task Manager",
    status: "DONE",
    time: "10:00 AM",
  },
  {
    id: 2,
    title: "Integrate Login API",
    project: "Task Manager",
    status: "IN_PROGRESS",
    time: "01:30 PM",
  },
  {
    id: 3,
    title: "Review Reported Bug",
    project: "Support",
    status: "TODO",
    time: "04:00 PM",
  },
];

export function TaskList() {
  return (
    <Card className="bg-white/40 backdrop-blur-md border-white/60 shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-sm lg:text-base font-medium text-slate-800">
          My Daily Tasks
        </CardTitle>
        <Button
          variant="ghost"
          className="text-[#8a9df0] hover:bg-[#E3D7FF]/40 rounded-full text-xs lg:text-sm h-8 lg:h-9 px-3 lg:px-4"
        >
          View All
        </Button>
      </CardHeader>
      <CardContent className="space-y-2 lg:space-y-3">
        {todayTasks.map((task) => (
          <div
            key={task.id}
            className="flex items-center justify-between p-3 lg:p-4 bg-white/50 rounded-xl lg:rounded-2xl border border-white/60 hover:bg-white/70 transition-colors group cursor-pointer"
          >
            <div className="flex items-center gap-3 lg:gap-4 flex-1 min-w-0">
              {task.status === "DONE" ? (
                <CheckCircle2
                  className="text-[#8a9df0] flex-shrink-0"
                  size={20}
                />
              ) : task.status === "IN_PROGRESS" ? (
                <Clock className="text-[#F995E1] flex-shrink-0" size={20} />
              ) : (
                <Circle className="text-slate-300 flex-shrink-0" size={20} />
              )}
              <div className="min-w-0 flex-1">
                <h4
                  className={`font-medium text-sm lg:text-base truncate ${
                    task.status === "DONE"
                      ? "line-through text-slate-500"
                      : "text-slate-800"
                  }`}
                >
                  {task.title}
                </h4>
                <p className="text-[10px] lg:text-xs text-slate-500 mt-0.5 lg:mt-1 truncate">
                  {task.project}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 lg:gap-4 flex-shrink-0">
              <Badge
                variant="secondary"
                className="font-medium text-slate-600 bg-white/60 text-[10px] lg:text-xs px-2 lg:px-2.5 py-0.5 lg:py-1"
              >
                {task.time}
              </Badge>
              <Button
                variant="ghost"
                size="icon"
                className="text-slate-400 hover:text-slate-700 opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 hidden sm:flex"
              >
                <MoreHorizontal size={18} />
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

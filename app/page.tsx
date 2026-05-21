"use client";

import React, { useState } from "react";
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Bug,
  FileText,
  MessageSquare,
  Settings,
  Search,
  Bell,
  MoreHorizontal,
  Clock,
  CheckCircle2,
  Circle,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("Dashboard");

  const todayTasks = [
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#C0DAFD] via-[#E3D7FF] to-[#D7DAF9] p-4 flex items-center justify-center  ">
      <div className="w-[98vw] max-w-[1800px] h-[96vh] rounded-[2rem] shadow-2xl overflow-hidden flex border-5 border-white/80 ">
        {/* Sidebar */}
        <aside className="w-64 bg-white/30 backdrop-blur-xl p-6 flex flex-col rounded-tl-3xl rounded-bl-3xl">
          <div className="flex items-center gap-3 mb-12 px-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#8a9df0] to-[#E3D7FF] flex items-center justify-center shadow-lg text-white font-bold text-xl">
              T
            </div>
            <span className="font-semibold text-xl text-slate-800">
              TaskFlow
            </span>
          </div>

          <nav className="flex-1 space-y-2">
            <NavItem
              icon={<LayoutDashboard size={20} />}
              label="Dashboard"
              active={activeTab === "Dashboard"}
              onClick={() => setActiveTab("Dashboard")}
            />
            <NavItem
              icon={<FolderKanban size={20} />}
              label="Projects"
              active={activeTab === "Projects"}
              onClick={() => setActiveTab("Projects")}
            />
            <NavItem
              icon={<CheckSquare size={20} />}
              label="Daily Tasks"
              active={activeTab === "Daily Tasks"}
              onClick={() => setActiveTab("Daily Tasks")}
            />
            <NavItem
              icon={<Bug size={20} />}
              label="Issues & Bugs"
              active={activeTab === "Issues & Bugs"}
              onClick={() => setActiveTab("Issues & Bugs")}
            />
            <NavItem
              icon={<FileText size={20} />}
              label="Reports"
              active={activeTab === "Reports"}
              onClick={() => setActiveTab("Reports")}
            />
            <NavItem
              icon={<MessageSquare size={20} />}
              label="Messages"
              active={activeTab === "Messages"}
              onClick={() => setActiveTab("Messages")}
            />
          </nav>

          <div className="mt-auto">
            <NavItem
              icon={<Settings size={20} />}
              label="Settings"
              active={activeTab === "Settings"}
              onClick={() => setActiveTab("Settings")}
            />
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Header - Fixed */}
          <header className="h-20 px-8 flex items-center justify-between bg-white/30 backdrop-blur-xl flex-shrink-0 rounded-tr-3xl  ">
            <h1 className="text-2xl font-medium text-slate-800">Dashboard</h1>

            <div className="flex items-center gap-6">
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={18}
                />
                <Input
                  placeholder="Search tasks, projects..."
                  className="pl-10 w-64 bg-white/50 border-white/60 focus-visible:ring-[#C8D9FC] rounded-full"
                />
              </div>

              <Button
                variant="ghost"
                size="icon"
                className="relative text-slate-600 hover:text-[#8a9df0] rounded-full"
              >
                <Bell size={22} />
                <span className="absolute top-2 right-2 w-2 h-2 bg-[#F995E1] rounded-full" />
              </Button>

              <div className="flex items-center gap-3 pl-4 border-l border-white/40">
                <div className="text-right">
                  <p className="text-sm font-medium text-slate-800">
                    Ali Rezaei
                  </p>
                  <p className="text-xs text-slate-500">Frontend Developer</p>
                </div>
                <Avatar className="h-10 w-10 border-2 border-white shadow-sm">
                  <AvatarImage src="" />
                  <AvatarFallback className="bg-[#C0DAFD] text-slate-700">
                    AR
                  </AvatarFallback>
                </Avatar>
              </div>
            </div>
          </header>

          {/* Dashboard Content - Scrollable */}
          <div className="flex-1 p-3 bg-white/30 overflow-hidden rounded-br-3xl">
            <div className="h-full rounded-3xl bg-white/60 p-8 overflow-y-auto custom-scrollbar">
              <div className="space-y-6">
                {/* Top Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card className="border-white/50 bg-gradient-to-br from-[#C0DAFD] to-[#C8D9FC] backdrop-blur-sm shadow-sm relative overflow-hidden group">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base font-medium text-slate-800">
                        Active Projects
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-3xl font-semibold text-slate-800">
                        12
                      </p>
                    </CardContent>
                    <FolderKanban
                      className="absolute -bottom-4 -right-4 text-white/30 group-hover:scale-110 transition-transform"
                      size={100}
                    />
                  </Card>

                  <Card className="border-white/50 bg-gradient-to-br from-[#E3D7FF] to-[#D7DAF9] backdrop-blur-sm shadow-sm relative overflow-hidden group">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base font-medium text-slate-800">
                        Tasks Pending
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-3xl font-semibold text-slate-800">8</p>
                    </CardContent>
                    <Clock
                      className="absolute -bottom-4 -right-4 text-white/30 group-hover:scale-110 transition-transform"
                      size={100}
                    />
                  </Card>

                  <Card className="border-white/50 bg-gradient-to-br from-[#F7CCF0] to-[#F995E1] backdrop-blur-sm shadow-sm relative overflow-hidden group">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base font-medium text-slate-800">
                        Productivity
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-3xl font-semibold text-slate-800">
                        85%
                      </p>
                    </CardContent>
                    <div className="absolute -bottom-4 -right-4 text-white/30 group-hover:scale-110 transition-transform">
                      <svg
                        width="100"
                        height="100"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                      </svg>
                    </div>
                  </Card>
                </div>

                {/* Middle Section: Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Task Completion Bar Chart */}
                  <Card className="col-span-2 bg-white/40 backdrop-blur-md border-white/60 shadow-sm">
                    <CardHeader>
                      <CardTitle className="text-base font-medium text-slate-800">
                        Task Completion (Weekly)
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-48 flex items-end justify-between gap-2 px-2">
                        {[40, 70, 45, 90, 65, 30, 80].map((h, i) => (
                          <div
                            key={i}
                            className="flex flex-col items-center gap-2 flex-1 group"
                          >
                            <div className="w-full bg-white/50 rounded-t-lg relative flex items-end overflow-hidden h-full">
                              <div
                                className="w-full bg-gradient-to-t from-[#8a9df0] to-[#C8D9FC] rounded-t-lg group-hover:opacity-80 transition-opacity"
                                style={{ height: `${h}%` }}
                              />
                            </div>
                            <span className="text-xs text-slate-500 font-medium">
                              {
                                [
                                  "Mon",
                                  "Tue",
                                  "Wed",
                                  "Thu",
                                  "Fri",
                                  "Sat",
                                  "Sun",
                                ][i]
                              }
                            </span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Task Progress Pie Chart */}
                  <Card className="bg-white/40 backdrop-blur-md border-white/60 shadow-sm">
                    <CardHeader>
                      <CardTitle className="text-base font-medium text-slate-800">
                        Today's Progress
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center">
                      <div
                        className="relative w-40 h-40 rounded-full flex items-center justify-center"
                        style={{
                          background:
                            "conic-gradient(#8a9df0 0% 65%, #F995E1 65% 85%, #E3D7FF 85% 100%)",
                        }}
                      >
                        <div className="w-28 h-28 bg-[#f2f4fe] rounded-full flex items-center justify-center flex-col shadow-inner backdrop-blur-xl">
                          <span className="text-2xl font-bold text-slate-800">
                            65%
                          </span>
                          <span className="text-xs text-slate-500">Done</span>
                        </div>
                      </div>
                      <div className="mt-6 flex justify-center gap-4 w-full text-xs text-slate-600">
                        <div className="flex items-center gap-1">
                          <div className="w-3 h-3 rounded-full bg-[#8a9df0]" />
                          Done
                        </div>
                        <div className="flex items-center gap-1">
                          <div className="w-3 h-3 rounded-full bg-[#F995E1]" />
                          In Progress
                        </div>
                        <div className="flex items-center gap-1">
                          <div className="w-3 h-3 rounded-full bg-[#E3D7FF]" />
                          Todo
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Bottom Section: My Tasks */}
                <Card className="bg-white/40 backdrop-blur-md border-white/60 shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-base font-medium text-slate-800">
                      My Daily Tasks
                    </CardTitle>
                    <Button
                      variant="ghost"
                      className="text-[#8a9df0] hover:bg-[#E3D7FF]/40 rounded-full"
                    >
                      View All
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {todayTasks.map((task) => (
                      <div
                        key={task.id}
                        className="flex items-center justify-between p-4 bg-white/50 rounded-2xl border border-white/60 hover:bg-white/70 transition-colors group cursor-pointer"
                      >
                        <div className="flex items-center gap-4">
                          {task.status === "DONE" ? (
                            <CheckCircle2
                              className="text-[#8a9df0]"
                              size={24}
                            />
                          ) : task.status === "IN_PROGRESS" ? (
                            <Clock className="text-[#F995E1]" size={24} />
                          ) : (
                            <Circle className="text-slate-300" size={24} />
                          )}
                          <div>
                            <h4
                              className={`font-medium ${task.status === "DONE" ? "line-through text-slate-500" : "text-slate-800"}`}
                            >
                              {task.title}
                            </h4>
                            <p className="text-xs text-slate-500 mt-1">
                              {task.project}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <Badge
                            variant="secondary"
                            className="font-medium text-slate-600 bg-white/60"
                          >
                            {task.time}
                          </Badge>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-slate-400 hover:text-slate-700 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <MoreHorizontal size={20} />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

// NavItem Component
function NavItem({
  icon,
  label,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      variant="ghost"
      onClick={onClick}
      className={`w-full justify-start gap-3 rounded-xl transition-all duration-300 group ${
        active
          ? "bg-white/60 shadow-sm border border-white/70 text-[#8a9df0] hover:bg-white/60"
          : "text-slate-500 hover:bg-[#E3D7FF]/40 hover:text-slate-800"
      }`}
    >
      <div
        className={`transition-colors duration-300 ${active ? "text-[#8a9df0]" : "text-slate-400 group-hover:text-[#8a9df0]"}`}
      >
        {icon}
      </div>
      <span className="font-medium text-sm">{label}</span>
    </Button>
  );
}

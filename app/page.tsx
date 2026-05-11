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
  Circle
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("Dashboard");

  // Mock data based on schema.prisma (DailyTask)
  const todayTasks = [
    { id: 1, title: "Design Dashboard UI", project: "Task Manager", status: "DONE", time: "10:00 AM" },
    { id: 2, title: "Integrate Login API", project: "Task Manager", status: "IN_PROGRESS", time: "01:30 PM" },
    { id: 3, title: "Review Reported Bug", project: "Support", status: "TODO", time: "04:00 PM" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#C0DAFD] via-[#E3D7FF] to-[#D7DAF9] p-4 flex items-center justify-center font-sans">
      {/* Main Glass Container */}
      <div className="w-[98vw] max-w-[1800px] h-[96vh] bg-white/40 backdrop-blur-3xl rounded-[2rem] border border-white/50 shadow-2xl overflow-hidden flex">
        
        {/* Sidebar */}
        <aside className="w-64 bg-white/30 border-r border-white/40 p-6 flex flex-col">
          <div className="flex items-center gap-3 mb-12 px-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#8a9df0] to-[#E3D7FF] flex items-center justify-center shadow-lg text-white font-bold text-xl">
              T
            </div>
            <span className="font-semibold text-xl text-slate-800">TaskFlow</span>
          </div>

          <nav className="flex-1 space-y-2">
            <NavItem icon={<LayoutDashboard size={20} />} label="Dashboard" active={activeTab === "Dashboard"} onClick={() => setActiveTab("Dashboard")} />
            <NavItem icon={<FolderKanban size={20} />} label="Projects" active={activeTab === "Projects"} onClick={() => setActiveTab("Projects")} />
            <NavItem icon={<CheckSquare size={20} />} label="Daily Tasks" active={activeTab === "Daily Tasks"} onClick={() => setActiveTab("Daily Tasks")} />
            <NavItem icon={<Bug size={20} />} label="Issues & Bugs" active={activeTab === "Issues & Bugs"} onClick={() => setActiveTab("Issues & Bugs")} />
            <NavItem icon={<FileText size={20} />} label="Reports" active={activeTab === "Reports"} onClick={() => setActiveTab("Reports")} />
            <NavItem icon={<MessageSquare size={20} />} label="Messages" active={activeTab === "Messages"} onClick={() => setActiveTab("Messages")} />
          </nav>

          <div className="mt-auto">
            <NavItem icon={<Settings size={20} />} label="Settings" active={activeTab === "Settings"} onClick={() => setActiveTab("Settings")} />
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <header className="h-20 border-b border-white/40 px-8 flex items-center justify-between bg-white/20">
            <h1 className="text-2xl font-medium text-slate-800">Dashboard</h1>
            
            <div className="flex items-center gap-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <Input 
                  placeholder="Search tasks, projects..." 
                  className="pl-10 w-64 bg-white/50 border-white/60 focus-visible:ring-[#C8D9FC] rounded-full"
                />
              </div>
              
              <button className="relative p-2 text-slate-600 hover:text-[#8a9df0] transition-colors">
                <Bell size={22} />
                <span className="absolute top-2 right-2 w-2 h-2 bg-[#F995E1] rounded-full"></span>
              </button>

              <div className="flex items-center gap-3 pl-4 border-l border-white/40">
                <div className="text-right">
                  <p className="text-sm font-medium text-slate-800">Ali Rezaei</p>
                  <p className="text-xs text-slate-500">Frontend Developer</p>
                </div>
                <Avatar className="h-10 w-10 border-2 border-white shadow-sm">
                  <AvatarImage src="" />
                  <AvatarFallback className="bg-[#C0DAFD] text-slate-700">AR</AvatarFallback>
                </Avatar>
              </div>
            </div>
          </header>

          {/* Dashboard Content */}
          <div className="flex-1 overflow-auto p-8 space-y-6">
            
            {/* Top Cards (Kept and refined) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-3xl bg-gradient-to-br from-[#C0DAFD] to-[#C8D9FC] backdrop-blur-sm shadow-sm border border-white/50 text-slate-800 relative overflow-hidden group">
                <h3 className="font-medium mb-1">Active Projects</h3>
                <p className="text-3xl font-semibold mt-2">12</p>
                <FolderKanban className="absolute -bottom-4 -right-4 text-white/30 group-hover:scale-110 transition-transform" size={100} />
              </div>
              <div className="p-6 rounded-3xl bg-gradient-to-br from-[#E3D7FF] to-[#D7DAF9] backdrop-blur-sm shadow-sm border border-white/50 text-slate-800 relative overflow-hidden group">
                <h3 className="font-medium mb-1">Tasks Pending</h3>
                <p className="text-3xl font-semibold mt-2">8</p>
                <Clock className="absolute -bottom-4 -right-4 text-white/30 group-hover:scale-110 transition-transform" size={100} />
              </div>
              <div className="p-6 rounded-3xl bg-gradient-to-br from-[#F7CCF0] to-[#F995E1] backdrop-blur-sm shadow-sm border border-white/50 text-slate-800 relative overflow-hidden group">
                <h3 className="font-medium mb-1">Productivity</h3>
                <p className="text-3xl font-semibold mt-2">85%</p>
                <div className="absolute -bottom-4 -right-4 text-white/30 group-hover:scale-110 transition-transform">
                  <svg width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>
                </div>
              </div>
            </div>

            {/* Middle Section: Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Task Completion Bar Chart (Revenue stats replacement) */}
              <div className="col-span-2 bg-white/40 backdrop-blur-md border border-white/60 rounded-3xl p-6 shadow-sm">
                <h3 className="font-medium text-slate-800 mb-6">Task Completion (Weekly)</h3>
                <div className="h-48 flex items-end justify-between gap-2 px-2">
                  {[40, 70, 45, 90, 65, 30, 80].map((h, i) => (
                    <div key={i} className="flex flex-col items-center gap-2 flex-1 group">
                      <div className="w-full bg-white/50 rounded-t-lg relative flex items-end overflow-hidden h-full">
                        <div 
                          className="w-full bg-gradient-to-t from-[#8a9df0] to-[#C8D9FC] rounded-t-lg group-hover:opacity-80 transition-opacity" 
                          style={{ height: `${h}%` }}
                        ></div>
                      </div>
                      <span className="text-xs text-slate-500 font-medium">
                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Task Progress Pie Chart (Coverage replacement) */}
              <div className="bg-white/40 backdrop-blur-md border border-white/60 rounded-3xl p-6 shadow-sm flex flex-col items-center">
                <h3 className="font-medium text-slate-800 mb-6 w-full text-left">Today's Progress</h3>
                <div className="relative w-40 h-40 rounded-full flex items-center justify-center" 
                     style={{ background: 'conic-gradient(#8a9df0 0% 65%, #F995E1 65% 85%, #E3D7FF 85% 100%)' }}>
                  <div className="w-28 h-28 bg-[#f2f4fe] rounded-full flex items-center justify-center flex-col shadow-inner backdrop-blur-xl">
                    <span className="text-2xl font-bold text-slate-800">65%</span>
                    <span className="text-xs text-slate-500">Done</span>
                  </div>
                </div>
                <div className="mt-6 flex justify-center gap-4 w-full text-xs text-slate-600">
                  <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-[#8a9df0]"></div> Done</div>
                  <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-[#F995E1]"></div> In Progress</div>
                  <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-[#E3D7FF]"></div> Todo</div>
                </div>
              </div>
            </div>

            {/* Bottom Section: My Tasks */}
            <div className="bg-white/40 backdrop-blur-md border border-white/60 rounded-3xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-medium text-slate-800">My Daily Tasks</h3>
                <Button variant="ghost" className="text-[#8a9df0] hover:bg-[#E3D7FF]/40 rounded-full">View All</Button>
              </div>
              <div className="space-y-3">
                {todayTasks.map((task) => (
                  <div key={task.id} className="flex items-center justify-between p-4 bg-white/50 rounded-2xl border border-white/60 hover:bg-white/70 transition-colors group cursor-pointer">
                    <div className="flex items-center gap-4">
                      {task.status === "DONE" ? (
                        <CheckCircle2 className="text-[#8a9df0]" size={24} />
                      ) : task.status === "IN_PROGRESS" ? (
                        <Clock className="text-[#F995E1]" size={24} />
                      ) : (
                        <Circle className="text-slate-300" size={24} />
                      )}
                      <div>
                        <h4 className={`font-medium ${task.status === "DONE" ? "line-through text-slate-500" : "text-slate-800"}`}>{task.title}</h4>
                        <p className="text-xs text-slate-500 mt-1">{task.project}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-medium text-slate-600 bg-white/60 px-3 py-1 rounded-full">{task.time}</span>
                      <Button variant="ghost" size="icon" className="text-slate-400 hover:text-slate-700 opacity-0 group-hover:opacity-100 transition-opacity">
                        <MoreHorizontal size={20} />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}

// NavItem Component
function NavItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group
        ${active 
          ? "bg-white/60 shadow-sm border border-white/70 text-[#8a9df0]" 
          : "text-slate-500 hover:bg-[#E3D7FF]/40 hover:text-slate-800"
        }
      `}
    >
      <div className={`transition-colors duration-300 ${active ? "text-[#8a9df0]" : "text-slate-400 group-hover:text-[#8a9df0]"}`}>
        {React.isValidElement<{ className?: string }>(icon) 
          ? React.cloneElement(icon, { className: "w-5 h-5" })
          : icon}
      </div>
      <span className="font-medium text-sm">{label}</span>
    </button>
  );
}

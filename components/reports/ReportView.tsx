import { TaskButton } from "@/components/project-tasks/TaskUI";
import { toast } from "sonner";
import { ProjectTaskMetrics } from "@/components/project-tasks/ProjectTaskMetrics";
import { getImageUrl } from "@/lib/helpers";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Target,
  User,
  CheckCircle2,
  FolderKanban,
  Ticket,
  AlertCircle,
} from "lucide-react";
import type { WeeklyReportData } from "@/services/weekly-report.service";
import {
  taskStatusColor,
  ticketStatusColor,
  issueStatusColor,
} from "./report-status";

export function ReportView({ report }: { report: WeeklyReportData }) {
  return (
    <div className="bg-white/50 backdrop-blur-xl border border-white/60 rounded-3xl p-6 sm:p-8 shadow-xl w-full">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#8a9df0]/20 to-[#F995E1]/20 flex items-center justify-center ring-2 ring-white shadow-lg overflow-hidden">
            <Avatar className="size-full rounded-none">
              <AvatarImage
                src={getImageUrl(report.employee.profileImage) || undefined}
                alt=""
              />
              <AvatarFallback>
                <User size={24} />
              </AvatarFallback>
            </Avatar>
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-800">
              {report.employee.firstName} {report.employee.lastName}
            </h3>
            <p className="text-sm text-slate-400">
              {report.employee.email} • {report.employee.role}
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              {new Date(report.period.startDate).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })}{" "}
              -{" "}
              {new Date(report.period.endDate).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </div>
        </div>
      </div>
      <TaskButton
        className="mb-4"
        onClick={async () => {
          try {
            const { generatePdf } = await import("@/lib/generate-pdf");
            await generatePdf(
              report,
              report.employee.lastName + "_Report.pdf",
              true,
            );
          } catch {
            toast.error("Could not download the PDF");
          }
        }}
      >
        Download PDF
      </TaskButton>
      <ProjectTaskMetrics stats={report.projectTaskStats} />
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
        {[
          {
            label: "Total Tasks",
            value: report.summary.totalTasks,
            icon: Target,
            color: "text-[#8a9df0]",
            bg: "from-[#8a9df0]/10 to-[#E3D7FF]/10",
          },
          {
            label: "Completed",
            value: report.summary.completedTasks,
            icon: CheckCircle2,
            color: "text-green-500",
            bg: "from-green-100 to-emerald-50",
          },
          {
            label: "Total Issues",
            value: report.summary.totalIssues,
            icon: AlertCircle,
            color: "text-red-500",
            bg: "from-red-100 to-orange-50",
          },
          {
            label: "Resolved Issues",
            value: report.summary.resolvedIssues,
            icon: CheckCircle2,
            color: "text-emerald-500",
            bg: "from-emerald-100 to-green-50",
          },
          {
            label: "Total Tickets",
            value: report.summary.totalTickets,
            icon: Ticket,
            color: "text-purple-500",
            bg: "from-purple-100 to-violet-50",
          },
          {
            label: "Completed Tickets",
            value: report.summary.completedTickets,
            icon: CheckCircle2,
            color: "text-sky-500",
            bg: "from-sky-100 to-blue-50",
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={`bg-gradient-to-br ${card.bg} rounded-2xl p-4 border border-white/60 w-full`}
            >
              <Icon size={20} className={`${card.color} mb-2`} />
              <p className="text-xl font-bold text-slate-800">{card.value}</p>
              <p className="text-[10px] text-slate-500">{card.label}</p>
            </div>
          );
        })}
      </div>
      {report.tasks.length > 0 && (
        <div className="mb-8">
          <h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <Target size={14} className="text-[#8a9df0]" />
            Daily work logs ({report.tasks.length})
          </h4>
          <div className="space-y-2">
            {report.tasks.slice(0, 5).map((task) => (
              <div
                key={task.id}
                className="bg-white/40 rounded-2xl p-4 border border-white/60 w-full"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono text-[#8a9df0] bg-[#8a9df0]/10 px-2 py-0.5 rounded">
                        #{task.taskNumber}
                      </span>
                      <span className="font-medium text-sm text-slate-800 truncate">
                        {task.title}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-2">
                      {task.description}
                    </p>
                    {task.project && (
                      <div className="flex items-center gap-1.5 mt-1.5">
                        <FolderKanban size={10} className="text-cyan-500" />
                        <span className="text-[10px] text-slate-400">
                          {task.project.name}
                        </span>
                      </div>
                    )}
                  </div>
                  <Badge
                    className={`${taskStatusColor(task.status)} border-0 text-[10px] shrink-0`}
                  >
                    {task.status.replace(/_/g, " ")}
                  </Badge>
                </div>
              </div>
            ))}
            {report.tasks.length > 5 && (
              <p className="text-[10px] text-slate-400 text-center">
                +{report.tasks.length - 5} more tasks
              </p>
            )}
          </div>
        </div>
      )}
      {report.tickets.length > 0 && (
        <div className="mb-8">
          <h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <Ticket size={14} className="text-purple-500" />
            Tickets ({report.tickets.length})
          </h4>
          <div className="space-y-2">
            {report.tickets.slice(0, 5).map((ticket) => (
              <div
                key={ticket.id}
                className="bg-white/40 rounded-2xl p-4 border border-white/60 w-full"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono text-purple-500 bg-purple-50 px-2 py-0.5 rounded">
                        #{ticket.ticketNumber}
                      </span>
                      <span className="font-medium text-sm text-slate-800 truncate">
                        {ticket.title}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-2">
                      {ticket.description}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5">
                      {ticket.project && (
                        <span className="text-[10px] text-slate-400 flex items-center gap-1">
                          <FolderKanban size={10} className="text-cyan-500" />
                          {ticket.project.name}
                        </span>
                      )}
                      {ticket.requester && (
                        <span className="text-[10px] text-slate-400">
                          by {ticket.requester.firstName}{" "}
                          {ticket.requester.lastName}
                        </span>
                      )}
                    </div>
                  </div>
                  <Badge
                    className={`${ticketStatusColor(ticket.status)} border-0 text-[10px] shrink-0`}
                  >
                    {ticket.status.replace(/_/g, " ")}
                  </Badge>
                </div>
              </div>
            ))}
            {report.tickets.length > 5 && (
              <p className="text-[10px] text-slate-400 text-center">
                +{report.tickets.length - 5} more tickets
              </p>
            )}
          </div>
        </div>
      )}
      {report.issues.length > 0 && (
        <div className="mb-8">
          <h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <AlertCircle size={14} className="text-red-500" />
            Issues ({report.issues.length})
          </h4>
          <div className="space-y-2">
            {report.issues.slice(0, 5).map((issue) => (
              <div
                key={issue.id}
                className="bg-white/40 rounded-2xl p-4 border border-white/60 w-full"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-slate-800 truncate">
                      {issue.issue}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                      {issue.impact}
                    </p>
                    {issue.project && (
                      <div className="flex items-center gap-1.5 mt-1.5">
                        <FolderKanban size={10} className="text-cyan-500" />
                        <span className="text-[10px] text-slate-400">
                          {issue.project.name}
                        </span>
                      </div>
                    )}
                  </div>
                  <Badge
                    className={`${issueStatusColor(issue.status)} border-0 text-[10px] shrink-0`}
                  >
                    {issue.status}
                  </Badge>
                </div>
              </div>
            ))}
            {report.issues.length > 5 && (
              <p className="text-[10px] text-slate-400 text-center">
                +{report.issues.length - 5} more issues
              </p>
            )}
          </div>
        </div>
      )}
      {report.tasks.length === 0 &&
        report.tickets.length === 0 &&
        report.issues.length === 0 && (
          <div className="text-center py-8 text-slate-400">
            <p className="text-sm">
              No daily work logs, issues or tickets in this period.
            </p>
          </div>
        )}
    </div>
  );
}

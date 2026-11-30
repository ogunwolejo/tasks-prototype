import { reportTaskSummary } from "@/lib/project-tasks";
import jsPDF from "jspdf";

const COLORS = {
  primary: [74, 108, 247] as [number, number, number],
  secondary: [107, 114, 128] as [number, number, number],
  accent: [139, 92, 246] as [number, number, number],
  success: [5, 150, 105] as [number, number, number],
  warning: [217, 119, 6] as [number, number, number],
  danger: [220, 38, 38] as [number, number, number],
  dark: [17, 24, 39] as [number, number, number],
  light: [156, 163, 175] as [number, number, number],
  background: [249, 250, 251] as [number, number, number],
  border: [229, 231, 235] as [number, number, number],
  white: [255, 255, 255] as [number, number, number],
};

const statusColor = (status: string): [number, number, number] => {
  const map: Record<string, [number, number, number]> = {
    DONE: COLORS.success,
    COMPLETED: COLORS.success,
    RESOLVED: COLORS.success,
    IN_PROGRESS: COLORS.warning,
    TODO: COLORS.secondary,
    PENDING: COLORS.warning,
    ASSIGNED: COLORS.primary,
    SUSPENDED: COLORS.warning,
    STOPPED: COLORS.danger,
    REJECTED: COLORS.danger,
    CANCELLED: COLORS.secondary,
    OPEN: COLORS.danger,
    BLOCKED: COLORS.warning,
  };
  return map[status] || COLORS.secondary;
};

const A4_WIDTH = 210;
const MARGIN_LEFT = 18;
const MARGIN_RIGHT = 18;
const CONTENT_WIDTH = A4_WIDTH - MARGIN_LEFT - MARGIN_RIGHT;
const BOTTOM_LIMIT = 270;

function ensureSpace(doc: jsPDF, y: number, needed: number): number {
  if (y + needed > BOTTOM_LIMIT) {
    doc.addPage();
    return 25;
  }
  return y;
}

// مثل sectionHeading در DOCX
function sectionHeading(
  doc: jsPDF,
  text: string,
  y: number,
  color: [number, number, number] = COLORS.primary,
): number {
  y = ensureSpace(doc, y, 22);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(...color);
  doc.text(text, MARGIN_LEFT, y + 4);

  doc.setDrawColor(...color);
  doc.setLineWidth(0.5);
  doc.line(MARGIN_LEFT, y + 7, A4_WIDTH - MARGIN_RIGHT, y + 7);

  return y + 14;
}

// مثل labeledValue در DOCX
function labeledValue(
  doc: jsPDF,
  label: string,
  value: string,
  y: number,
  valueColor: [number, number, number] = COLORS.dark,
): number {
  doc.setFontSize(10);

  const labelText = `${label}: `;
  doc.setFont("helvetica", "bold");
  const labelWidth = doc.getTextWidth(labelText);

  doc.setFont("helvetica", "normal");
  const maxWidth = CONTENT_WIDTH - labelWidth;
  const lines = doc.splitTextToSize(value || "N/A", maxWidth);
  const needed = lines.length * 5 + 1;

  y = ensureSpace(doc, y, needed);

  doc.setFont("helvetica", "bold");
  doc.setTextColor(...COLORS.light);
  doc.text(labelText, MARGIN_LEFT, y);

  doc.setFont("helvetica", "normal");
  doc.setTextColor(...valueColor);
  doc.text(lines, MARGIN_LEFT + labelWidth, y);

  return y + needed;
}

// مثل separator در DOCX (نقطه‌چین)
function separator(doc: jsPDF, y: number): number {
  y = ensureSpace(doc, y, 8);
  doc.setDrawColor(...COLORS.border);
  doc.setLineWidth(0.3);
  doc.setLineDashPattern([1, 1.5], 0);
  doc.line(MARGIN_LEFT, y, A4_WIDTH - MARGIN_RIGHT, y);
  doc.setLineDashPattern([], 0);
  return y + 7;
}

// مثل itemTitle در DOCX
function itemTitle(
  doc: jsPDF,
  number: string,
  title: string,
  y: number,
  color: [number, number, number] = COLORS.primary,
): number {
  y = ensureSpace(doc, y, 8);

  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...color);
  const numText = `${number} `;
  doc.text(numText, MARGIN_LEFT, y);
  const numWidth = doc.getTextWidth(numText);

  doc.setTextColor(...COLORS.dark);
  const titleLines = doc.splitTextToSize(title || "", CONTENT_WIDTH - numWidth);
  doc.text(titleLines[0] || "", MARGIN_LEFT + numWidth, y);

  return y + 6;
}

// مثل statusBadge در DOCX
function statusLine(doc: jsPDF, status: string, y: number): number {
  y = ensureSpace(doc, y, 6);
  doc.setFontSize(10);

  const label = "Status: ";
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...COLORS.light);
  doc.text(label, MARGIN_LEFT, y);
  const labelWidth = doc.getTextWidth(label);

  doc.setTextColor(...statusColor(status));
  doc.text(status.replace(/_/g, " "), MARGIN_LEFT + labelWidth, y);

  return y + 6;
}

// بلوک خاکستری Summary، مثل ShadingType.SOLID در DOCX
function summaryBlock(
  doc: jsPDF,
  label: string,
  text: string,
  y: number,
): number {
  y = ensureSpace(doc, y, 9);
  doc.setFillColor(...COLORS.background);
  doc.setDrawColor(...COLORS.border);
  doc.setLineWidth(0.2);
  doc.rect(MARGIN_LEFT, y - 4.5, CONTENT_WIDTH, 8, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.dark);
  const labelText = `   ${label}: `;
  doc.text(labelText, MARGIN_LEFT + 1, y);
  const labelWidth = doc.getTextWidth(labelText);

  doc.setFont("helvetica", "normal");
  doc.text(text, MARGIN_LEFT + 1 + labelWidth, y);

  return y + 9;
}

export async function generatePdf(report: any, filename: string, includeProjectTasks = false) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });

  const employee = report.employee || report.data?.employee;
  const period = report.period || report.data?.period;
  const summary = report.data?.summary || report.summary;
  const tasks = report.data?.tasks || report.tasks || [];
  const issues = report.data?.issues || report.issues || [];
  const tickets = report.data?.tickets || report.tickets || [];

  // ============ HEADER ============
  let y = 25;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(...COLORS.primary);
  doc.text("WEEKLY PERFORMANCE REPORT", A4_WIDTH / 2, y, { align: "center" });
  y += 11;

  doc.setFontSize(16);
  doc.setTextColor(...COLORS.dark);
  doc.text(`${employee.firstName} ${employee.lastName}`, A4_WIDTH / 2, y, { align: "center" });
  y += 7;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.secondary);
  doc.text(`${employee.role} • ${employee.email}`, A4_WIDTH / 2, y, { align: "center" });
  y += 6;

  doc.setFont("helvetica", "italic");
  const periodText = `Report Period: ${new Date(period.startDate).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  })} — ${new Date(period.endDate).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  })}`;
  const periodLines = doc.splitTextToSize(periodText, CONTENT_WIDTH);
  doc.text(periodLines, A4_WIDTH / 2, y, { align: "center" });
  y += periodLines.length * 5 + 4;

  doc.setDrawColor(...COLORS.border);
  doc.setLineWidth(0.4);
  doc.line(MARGIN_LEFT, y, A4_WIDTH - MARGIN_RIGHT, y);
  y += 10;

  // ============ SUMMARY ============
  y = sectionHeading(doc, "Executive Summary", y);

  doc.setFont("helvetica", "italic");
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.secondary);
  const introLines = doc.splitTextToSize(
    "This report summarizes all tasks, issues, and support tickets handled during the specified period. Below is a quantitative overview of the work completed.",
    CONTENT_WIDTH,
  );
  doc.text(introLines, MARGIN_LEFT, y);
  y += introLines.length * 5 + 5;

  y = summaryBlock(
    doc,
    "Tasks",
    `${summary.totalTasks} total  |  ${summary.completedTasks} completed  |  ${summary.totalTasks - summary.completedTasks} remaining`,
    y,
  );
  y = summaryBlock(
    doc,
    "Issues",
    `${summary.totalIssues} total  |  ${summary.resolvedIssues} resolved  |  ${summary.totalIssues - summary.resolvedIssues} open`,
    y,
  );
  y = summaryBlock(
    doc,
    "Tickets",
    `${summary.totalTickets} total  |  ${summary.completedTickets} completed  |  ${summary.totalTickets - summary.completedTickets} pending`,
    y,
  );

  if (includeProjectTasks) {
    y = summaryBlock(doc, "Project tasks", reportTaskSummary((report.data ?? report).projectTaskStats), y);
  }

  // ============ TASKS ============
  if (tasks.length > 0) {
    y += 6;
    y = sectionHeading(doc, "Tasks", y, COLORS.primary);

    doc.setFont("helvetica", "italic");
    doc.setFontSize(10);
    doc.setTextColor(...COLORS.secondary);
    y = ensureSpace(doc, y, 6);
    doc.text(`Total: ${tasks.length} task(s)`, MARGIN_LEFT, y);
    y += 6;

    tasks.forEach((task: any, index: number) => {
      y = itemTitle(doc, `#${task.taskNumber || index + 1}`, task.title || "", y);
      y = statusLine(doc, task.status || "TODO", y);

      if (task.description) y = labeledValue(doc, "Description", task.description, y);
      if (task.result) y = labeledValue(doc, "Result", task.result, y, COLORS.success);
      if (task.howToTest) y = labeledValue(doc, "Testing Instructions", task.howToTest, y);
      if (task.project) y = labeledValue(doc, "Project", task.project.name, y, COLORS.accent);
      if (task.filesChanged?.length) y = labeledValue(doc, "Files Changed", task.filesChanged.join(", "), y);
      if (task.commits?.length) y = labeledValue(doc, "Commits", task.commits.join(", "), y);
      if (task.demo?.length) y = labeledValue(doc, "Demo", task.demo.join(", "), y, COLORS.primary);
      if (task.issue) y = labeledValue(doc, "Related Issue", task.issue, y, COLORS.danger);

      if (index < tasks.length - 1) y = separator(doc, y + 3);
    });
  }

  // ============ ISSUES ============
  if (issues.length > 0) {
    y += 6;
    y = sectionHeading(doc, "Issues", y, COLORS.danger);

    doc.setFont("helvetica", "italic");
    doc.setFontSize(10);
    doc.setTextColor(...COLORS.secondary);
    y = ensureSpace(doc, y, 6);
    doc.text(`Total: ${issues.length} issue(s)`, MARGIN_LEFT, y);
    y += 6;

    issues.forEach((issue: any, index: number) => {
      y = ensureSpace(doc, y, 8);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(...COLORS.danger);
      const issueLines = doc.splitTextToSize(issue.issue || "-", CONTENT_WIDTH);
      doc.text(issueLines, MARGIN_LEFT, y);
      y += issueLines.length * 5 + 2;

      y = statusLine(doc, issue.status || "OPEN", y);

      if (issue.location) y = labeledValue(doc, "Location", issue.location, y);
      if (issue.impact) y = labeledValue(doc, "Impact", issue.impact, y, COLORS.danger);
      if (issue.solution) y = labeledValue(doc, "Solution", issue.solution, y, COLORS.success);
      if (issue.project) y = labeledValue(doc, "Project", issue.project.name, y, COLORS.accent);
      if (issue.user) y = labeledValue(doc, "Reported By", `${issue.user.firstName} ${issue.user.lastName}`, y);
      if (issue.resolvedBy)
        y = labeledValue(
          doc,
          "Resolved By",
          `${issue.resolvedBy.firstName} ${issue.resolvedBy.lastName}`,
          y,
          COLORS.success,
        );

      if (index < issues.length - 1) y = separator(doc, y + 3);
    });
  }

  // ============ TICKETS ============
  if (tickets.length > 0) {
    y += 6;
    y = sectionHeading(doc, "Support Tickets", y, COLORS.accent);

    doc.setFont("helvetica", "italic");
    doc.setFontSize(10);
    doc.setTextColor(...COLORS.secondary);
    y = ensureSpace(doc, y, 6);
    doc.text(`Total: ${tickets.length} ticket(s)`, MARGIN_LEFT, y);
    y += 6;

    tickets.forEach((ticket: any, index: number) => {
      y = itemTitle(doc, `#${ticket.ticketNumber || index + 1}`, ticket.title || "", y, COLORS.accent);
      y = statusLine(doc, ticket.status || "PENDING", y);

      if (ticket.description) y = labeledValue(doc, "Description", ticket.description, y);
      if (ticket.requester)
        y = labeledValue(doc, "Requester", `${ticket.requester.firstName} ${ticket.requester.lastName}`, y);
      if (ticket.project) y = labeledValue(doc, "Project", ticket.project.name, y, COLORS.accent);
      if (ticket.type) y = labeledValue(doc, "Type", ticket.type.replace(/_/g, " "), y);
      if (ticket.priority)
        y = labeledValue(
          doc,
          "Priority",
          ticket.priority,
          y,
          ticket.priority === "URGENT" ? COLORS.danger : COLORS.dark,
        );
      if (ticket.dueDate)
        y = labeledValue(
          doc,
          "Due Date",
          new Date(ticket.dueDate).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
          }),
          y,
        );
      if (ticket.resolution) y = labeledValue(doc, "Resolution", ticket.resolution, y, COLORS.success);

      if (index < tickets.length - 1) y = separator(doc, y + 3);
    });
  }

  // ============ FOOTER ============
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);

    doc.setDrawColor(...COLORS.border);
    doc.setLineWidth(0.3);
    doc.line(MARGIN_LEFT, 280, A4_WIDTH - MARGIN_RIGHT, 280);

    doc.setFont("helvetica", "italic");
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.light);
    doc.text(
      `Report generated on ${new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })}`,
      A4_WIDTH / 2,
      285,
      { align: "center" },
    );
    doc.text("This report is automatically generated and confidential.", A4_WIDTH / 2, 290, {
      align: "center",
    });
  }

  doc.save(filename);
}
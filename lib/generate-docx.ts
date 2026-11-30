import { reportTaskSummary } from "@/lib/project-tasks";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  TabStopPosition,
  TabStopType,
  LineRuleType,
  BorderStyle,
  ShadingType,
  convertInchesToTwip,
} from "docx";
import { saveAs } from "file-saver";

const COLORS = {
  primary: "4A6CF7",      // Professional blue
  secondary: "6B7280",    // Gray for secondary text
  accent: "8B5CF6",       // Purple accent
  success: "059669",      // Green for completed/done
  warning: "D97706",      // Amber for in-progress
  danger: "DC2626",       // Red for issues
  dark: "111827",         // Near black for main text
  light: "9CA3AF",        // Light gray for labels
  background: "F9FAFB",   // Light background
  border: "E5E7EB",       // Border color
  white: "FFFFFF",
};

// Helper to create a styled heading
function sectionHeading(text: string, color: string = COLORS.primary) {
  return new Paragraph({
    spacing: { before: 400, after: 200 },
    border: {
      bottom: {
        style: BorderStyle.SINGLE,
        size: 2,
        color: color,
      },
    },
    children: [
      new TextRun({
        text,
        bold: true,
        size: 28, // 14pt
        color: color,
        font: "Calibri",
      }),
    ],
  });
}

// Helper for labeled value pairs (e.g., "Status: In Progress")
function labeledValue(label: string, value: string, valueColor?: string) {
  return new Paragraph({
    spacing: { before: 40, after: 40 },
    children: [
      new TextRun({
        text: `${label}: `,
        bold: true,
        size: 20, // 10pt
        color: COLORS.light,
        font: "Calibri",
      }),
      new TextRun({
        text: value || "N/A",
        size: 20,
        color: valueColor || COLORS.dark,
        font: "Calibri",
      }),
    ],
  });
}

// Helper for item separator
function separator() {
  return new Paragraph({
    spacing: { before: 160, after: 160 },
    border: {
      top: {
        style: BorderStyle.DOTTED,
        size: 1,
        color: COLORS.border,
      },
    },
    children: [],
  });
}

// Status badge-style indicator
function statusBadge(status: string) {
  const statusColorMap: Record<string, string> = {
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

  const color = statusColorMap[status] || COLORS.secondary;
  
  return new TextRun({
    text: ` ${status.replace(/_/g, " ")} `,
    size: 18, // 9pt
    color: color,
    bold: true,
    font: "Calibri",
  });
}

// Item title with optional number prefix
function itemTitle(number: string, title: string, color: string = COLORS.primary) {
  return new Paragraph({
    spacing: { before: 80, after: 40 },
    children: [
      new TextRun({
        text: `${number} `,
        bold: true,
        size: 22, // 11pt
        color: color,
        font: "Calibri",
      }),
      new TextRun({
        text: title,
        bold: true,
        size: 22,
        color: COLORS.dark,
        font: "Calibri",
      }),
    ],
  });
}

export async function generateDocx(report: any, filename: string, includeProjectTasks = false) {
  const employee = report.employee;
  const period = report.period;
  const summary = report.summary;

  const children: Paragraph[] = [];

// ============ HEADER SECTION ============
children.push(
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 200 },
    heading: HeadingLevel.HEADING_1,
    children: [
      new TextRun({
        text: "WEEKLY PERFORMANCE REPORT",
        bold: true,
        size: 40,
        color: COLORS.primary,
        font: "Calibri",
      }),
    ],
  })
);

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 40 },
      children: [
        new TextRun({
          text: `${employee.firstName} ${employee.lastName}`,
          bold: true,
          size: 32, // 16pt
          color: COLORS.dark,
          font: "Calibri",
        }),
      ],
    })
  );

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 40 },
      children: [
        new TextRun({
          text: `${employee.role} • ${employee.email}`,
          size: 20, // 10pt
          color: COLORS.secondary,
          font: "Calibri",
        }),
      ],
    })
  );

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 300 },
      children: [
        new TextRun({
          text: `Report Period: ${new Date(period.startDate).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })} — ${new Date(period.endDate).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}`,
          size: 20,
          color: COLORS.secondary,
          italics: true,
          font: "Calibri",
        }),
      ],
    })
  );

  // Separator line
  children.push(
    new Paragraph({
      spacing: { after: 200 },
      border: {
        bottom: {
          style: BorderStyle.SINGLE,
          size: 1,
          color: COLORS.border,
        },
      },
      children: [],
    })
  );

  // ============ SUMMARY SECTION ============
  children.push(sectionHeading("📊 Executive Summary"));

  children.push(
    new Paragraph({
      spacing: { before: 100, after: 120 },
      children: [
        new TextRun({
          text: "This report summarizes all tasks, issues, and support tickets handled during the specified period. Below is a quantitative overview of the work completed.",
          size: 20,
          color: COLORS.secondary,
          font: "Calibri",
          italics: true,
        }),
      ],
    })
  );

  // Summary stats in a visual block format
  children.push(
    new Paragraph({
      spacing: { before: 120, after: 60 },
      shading: { type: ShadingType.SOLID, color: COLORS.background },
      border: {
        top: { style: BorderStyle.SINGLE, size: 1, color: COLORS.border },
        bottom: { style: BorderStyle.SINGLE, size: 1, color: COLORS.border },
        left: { style: BorderStyle.SINGLE, size: 1, color: COLORS.border },
        right: { style: BorderStyle.SINGLE, size: 1, color: COLORS.border },
      },
      children: [
        new TextRun({
          text: `   Tasks: ${summary.totalTasks} total  |  ${summary.completedTasks} completed  |  ${summary.totalTasks - summary.completedTasks} remaining`,
          size: 20,
          color: COLORS.dark,
          font: "Calibri",
        }),
      ],
    })
  );

  children.push(
    new Paragraph({
      spacing: { before: 0, after: 60 },
      shading: { type: ShadingType.SOLID, color: COLORS.background },
      border: {
        top: { style: BorderStyle.SINGLE, size: 1, color: COLORS.border },
        bottom: { style: BorderStyle.SINGLE, size: 1, color: COLORS.border },
        left: { style: BorderStyle.SINGLE, size: 1, color: COLORS.border },
        right: { style: BorderStyle.SINGLE, size: 1, color: COLORS.border },
      },
      children: [
        new TextRun({
          text: `   Issues: ${summary.totalIssues} total  |  ${summary.resolvedIssues} resolved  |  ${summary.totalIssues - summary.resolvedIssues} open`,
          size: 20,
          color: COLORS.dark,
          font: "Calibri",
        }),
      ],
    })
  );

  children.push(
    new Paragraph({
      spacing: { before: 0, after: 60 },
      shading: { type: ShadingType.SOLID, color: COLORS.background },
      border: {
        top: { style: BorderStyle.SINGLE, size: 1, color: COLORS.border },
        bottom: { style: BorderStyle.SINGLE, size: 1, color: COLORS.border },
        left: { style: BorderStyle.SINGLE, size: 1, color: COLORS.border },
        right: { style: BorderStyle.SINGLE, size: 1, color: COLORS.border },
      },
      children: [
        new TextRun({
          text: `   Tickets: ${summary.totalTickets} total  |  ${summary.completedTickets} completed  |  ${summary.totalTickets - summary.completedTickets} pending`,
          size: 20,
          color: COLORS.dark,
          font: "Calibri",
        }),
      ],
    })
  );

  if (includeProjectTasks) {
    children.push(labeledValue("Project tasks", reportTaskSummary(report.projectTaskStats)));
  }

  // ============ TASKS SECTION ============
  if (report.tasks && report.tasks.length > 0) {
    children.push(sectionHeading("📋 Tasks", COLORS.primary));
    
    children.push(
      new Paragraph({
        spacing: { before: 100, after: 100 },
        children: [
          new TextRun({
            text: `Total: ${report.tasks.length} task(s)`,
            size: 20,
            color: COLORS.secondary,
            font: "Calibri",
            italics: true,
          }),
        ],
      })
    );

    report.tasks.forEach((task: any, index: number) => {
      // Task header with number and title
      children.push(itemTitle(`#${task.taskNumber || index + 1}`, task.title));
      
      // Status badge
      children.push(
        new Paragraph({
          spacing: { before: 40, after: 40 },
          children: [
            new TextRun({
              text: "Status: ",
              bold: true,
              size: 20,
              color: COLORS.light,
              font: "Calibri",
            }),
            statusBadge(task.status),
          ],
        })
      );

      // Description
      if (task.description) {
        children.push(labeledValue("Description", task.description));
      }

      // Result
      if (task.result) {
        children.push(labeledValue("Result", task.result, COLORS.success));
      }

      // Testing instructions
      if (task.howToTest) {
        children.push(labeledValue("Testing Instructions", task.howToTest));
      }

      // Project
      if (task.project) {
        children.push(labeledValue("Project", task.project.name, COLORS.accent));
      }

      // Files changed
      if (task.filesChanged && task.filesChanged.length > 0) {
        children.push(labeledValue("Files Changed", task.filesChanged.join(", ")));
      }

      // Commits
      if (task.commits && task.commits.length > 0) {
        children.push(labeledValue("Commits", task.commits.join(", ")));
      }

      // Demo links
      if (task.demo && task.demo.length > 0) {
        children.push(labeledValue("Demo", task.demo.join(", "), COLORS.primary));
      }

      // Related issue
      if (task.issue) {
        children.push(labeledValue("Related Issue", task.issue, COLORS.danger));
      }

      // Separator between items (except last)
      if (index < report.tasks.length - 1) {
        children.push(separator());
      }
    });
  }

  // ============ ISSUES SECTION ============
  if (report.issues && report.issues.length > 0) {
    children.push(sectionHeading("⚠️ Issues", COLORS.danger));
    
    children.push(
      new Paragraph({
        spacing: { before: 100, after: 100 },
        children: [
          new TextRun({
            text: `Total: ${report.issues.length} issue(s)`,
            size: 20,
            color: COLORS.secondary,
            font: "Calibri",
            italics: true,
          }),
        ],
      })
    );

    report.issues.forEach((issue: any, index: number) => {
      // Issue title
      children.push(
        new Paragraph({
          spacing: { before: 80, after: 40 },
          children: [
            new TextRun({
              text: issue.issue,
              bold: true,
              size: 22,
              color: COLORS.danger,
              font: "Calibri",
            }),
          ],
        })
      );

      // Status badge
      children.push(
        new Paragraph({
          spacing: { before: 40, after: 40 },
          children: [
            new TextRun({
              text: "Status: ",
              bold: true,
              size: 20,
              color: COLORS.light,
              font: "Calibri",
            }),
            statusBadge(issue.status),
          ],
        })
      );

      // Location
      if (issue.location) {
        children.push(labeledValue("Location", issue.location));
      }

      // Impact
      if (issue.impact) {
        children.push(labeledValue("Impact", issue.impact, COLORS.danger));
      }

      // Solution
      if (issue.solution) {
        children.push(labeledValue("Solution", issue.solution, COLORS.success));
      }

      // Project
      if (issue.project) {
        children.push(labeledValue("Project", issue.project.name, COLORS.accent));
      }

      // Created by
      if (issue.user) {
        children.push(labeledValue("Reported By", `${issue.user.firstName} ${issue.user.lastName}`));
      }

      // Resolved by
      if (issue.resolvedBy) {
        children.push(labeledValue("Resolved By", `${issue.resolvedBy.firstName} ${issue.resolvedBy.lastName}`, COLORS.success));
      }

      // Separator
      if (index < report.issues.length - 1) {
        children.push(separator());
      }
    });
  }

  // ============ TICKETS SECTION ============
  if (report.tickets && report.tickets.length > 0) {
    children.push(sectionHeading("🎫 Support Tickets", COLORS.accent));
    
    children.push(
      new Paragraph({
        spacing: { before: 100, after: 100 },
        children: [
          new TextRun({
            text: `Total: ${report.tickets.length} ticket(s)`,
            size: 20,
            color: COLORS.secondary,
            font: "Calibri",
            italics: true,
          }),
        ],
      })
    );

    report.tickets.forEach((ticket: any, index: number) => {
      // Ticket header
      children.push(itemTitle(`#${ticket.ticketNumber || index + 1}`, ticket.title, COLORS.accent));
      
      // Status badge
      children.push(
        new Paragraph({
          spacing: { before: 40, after: 40 },
          children: [
            new TextRun({
              text: "Status: ",
              bold: true,
              size: 20,
              color: COLORS.light,
              font: "Calibri",
            }),
            statusBadge(ticket.status),
          ],
        })
      );

      // Description
      if (ticket.description) {
        children.push(labeledValue("Description", ticket.description));
      }

      // Requester
      if (ticket.requester) {
        children.push(labeledValue("Requester", `${ticket.requester.firstName} ${ticket.requester.lastName}`));
      }

      // Project
      if (ticket.project) {
        children.push(labeledValue("Project", ticket.project.name, COLORS.accent));
      }

      // Type
      if (ticket.type) {
        children.push(labeledValue("Type", ticket.type.replace(/_/g, " ")));
      }

      // Priority
      if (ticket.priority) {
        children.push(labeledValue("Priority", ticket.priority, ticket.priority === "URGENT" ? COLORS.danger : COLORS.dark));
      }

      // Due date
      if (ticket.dueDate) {
        children.push(labeledValue("Due Date", new Date(ticket.dueDate).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })));
      }

      // Resolution
      if (ticket.resolution) {
        children.push(labeledValue("Resolution", ticket.resolution, COLORS.success));
      }

      // Separator
      if (index < report.tickets.length - 1) {
        children.push(separator());
      }
    });
  }

  // ============ FOOTER ============
  children.push(
    new Paragraph({
      spacing: { before: 400, after: 0 },
      border: {
        top: {
          style: BorderStyle.SINGLE,
          size: 1,
          color: COLORS.border,
        },
      },
      children: [],
    })
  );

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 200, after: 40 },
      children: [
        new TextRun({
          text: `Report generated on ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })}`,
          size: 16, // 8pt
          color: COLORS.light,
          italics: true,
          font: "Calibri",
        }),
      ],
    })
  );

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 40 },
      children: [
        new TextRun({
          text: "This report is automatically generated and confidential.",
          size: 16,
          color: COLORS.light,
          italics: true,
          font: "Calibri",
        }),
      ],
    })
  );

  const doc = new Document({
    styles: {
      default: {
        document: {
          run: {
            font: "Calibri",
            size: 20, // 10pt default
          },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: convertInchesToTwip(1),
              bottom: convertInchesToTwip(1),
              left: convertInchesToTwip(1.2),
              right: convertInchesToTwip(1.2),
            },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, filename);
}
import {
  Document,
  Packer,
  Paragraph,
  Table,
  TableRow,
  TableCell,
  TextRun,
  HeadingLevel,
  AlignmentType,
  WidthType,
  BorderStyle,
  ShadingType,
} from "docx";
import { saveAs } from "file-saver";

const border = {
  style: BorderStyle.SINGLE,
  size: 1,
  color: "cccccc",
};

const cellBorders = {
  top: border,
  bottom: border,
  left: border,
  right: border,
};

function headerCell(text: string, color: string) {
  return new TableCell({
    borders: cellBorders,
    shading: { type: ShadingType.SOLID, color },
    width: { size: 2000, type: WidthType.DXA },
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text, bold: true, color: "ffffff", size: 16 })],
      }),
    ],
  });
}

function dataCell(text: string) {
  return new TableCell({
    borders: cellBorders,
    width: { size: 2000, type: WidthType.DXA },
    children: [
      new Paragraph({
        children: [new TextRun({ text: text || "N/A", size: 16 })],
      }),
    ],
  });
}

export async function generateDocx(report: any, filename: string) {
  const sections: any[] = [];

  sections.push({
    children: [
      new Paragraph({
        text: "Employee Performance Report",
        heading: HeadingLevel.HEADING_1,
        alignment: AlignmentType.CENTER,
        spacing: { after: 200 },
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 100 },
        children: [
          new TextRun({
            text: `${report.employee.firstName} ${report.employee.lastName} - ${report.employee.role}`,
            bold: true,
            size: 22,
          }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 300 },
        children: [
          new TextRun({
            text: `${new Date(report.period.startDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })} - ${new Date(report.period.endDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`,
            size: 18,
            color: "888888",
          }),
        ],
      }),
      // Summary Section
      new Paragraph({
        text: "Summary",
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 200, after: 100 },
      }),
      new Paragraph({
        spacing: { after: 50 },
        children: [
          new TextRun({ text: `Total Tasks: ${report.summary.totalTasks}  |  Completed: ${report.summary.completedTasks}`, size: 18 }),
        ],
      }),
      new Paragraph({
        spacing: { after: 50 },
        children: [
          new TextRun({ text: `Total Issues: ${report.summary.totalIssues}  |  Resolved: ${report.summary.resolvedIssues}`, size: 18 }),
        ],
      }),
      new Paragraph({
        spacing: { after: 50 },
        children: [
          new TextRun({ text: `Total Tickets: ${report.summary.totalTickets}  |  Completed: ${report.summary.completedTickets}`, size: 18 }),
        ],
      }),
      new Paragraph({
        spacing: { after: 50 },
        children: [
          new TextRun({ text: `Created Issues: ${report.summary.createdIssues || 'N/A'}  |  Resolved By User Issues: ${report.summary.resolvedByUserIssues || 'N/A'}`, size: 18 }),
        ],
      }),
    ],
  });

  // Tasks section
  if (report.tasks.length > 0) {
    const taskHeaders = [
      "Title",
      "Description",
      "Result",
      "How to Test",
      "Status",
      "Project",
      "Files Changed",
      "Commits",
      "Demo",
      "Issue",
      "Issue Status",
      "Task Number",
    ];

    sections.push({
      children: [
        new Paragraph({
          text: "Tasks",
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 300, after: 100 },
        }),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              tableHeader: true,
              children: taskHeaders.map((h) => headerCell(h, "8a9df0")),
            }),
            ...report.tasks.map(
              (t: any) =>
                new TableRow({
                  children: [
                    dataCell(t.title),
                    dataCell(t.description?.substring(0, 100)),
                    dataCell(t.result?.substring(0, 100)),
                    dataCell(t.howToTest?.substring(0, 100)),
                    dataCell(t.status?.replace(/_/g, " ")),
                    dataCell(t.project?.name || "N/A"),
                    dataCell((t.filesChanged || []).join(", ")),
                    dataCell((t.commits || []).join(", ")),
                    dataCell((t.demo || []).join(", ")),
                    dataCell(t.issue || "N/A"),
                    dataCell(t.issueStatus || "N/A"),
                    dataCell(t.taskNumber?.toString() || "N/A"),
                  ],
                })
            ),
          ],
        }),
      ],
    });
  }

  // Issues section
  if (report.issues.length > 0) {
    const issueHeaders = [
      "Issue",
      "Location",
      "Impact",
      "Solution",
      "Status",
      "Project",
      "Created By",
      "Resolved By",
    ];

    sections.push({
      children: [
        new Paragraph({
          text: "Issues",
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 300, after: 100 },
        }),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              tableHeader: true,
              children: issueHeaders.map((h) => headerCell(h, "F995E1")),
            }),
            ...report.issues.map(
              (i: any) =>
                new TableRow({
                  children: [
                    dataCell(i.issue),
                    dataCell(i.location),
                    dataCell(i.impact?.substring(0, 100)),
                    dataCell(i.solution?.substring(0, 100)),
                    dataCell(i.status),
                    dataCell(i.project?.name || "N/A"),
                    dataCell(i.user ? `${i.user.firstName} ${i.user.lastName}` : "N/A"),
                    dataCell(i.resolvedBy ? `${i.resolvedBy.firstName} ${i.resolvedBy.lastName}` : "N/A"),
                  ],
                })
            ),
          ],
        }),
      ],
    });
  }

  // Tickets section
  if (report.tickets.length > 0) {
    const ticketHeaders = [
      "Title",
      "Description",
      "Status",
      "Requester",
      "Project",
      "Type",
      "Priority",
      "Due Date",
      "Resolution",
      "Ticket Number",
    ];

    sections.push({
      children: [
        new Paragraph({
          text: "Tickets",
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 300, after: 100 },
        }),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              tableHeader: true,
              children: ticketHeaders.map((h) => headerCell(h, "a78bfa")),
            }),
            ...report.tickets.map(
              (t: any) =>
                new TableRow({
                  children: [
                    dataCell(t.title),
                    dataCell(t.description?.substring(0, 100)),
                    dataCell(t.status?.replace(/_/g, " ")),
                    dataCell(t.requester ? `${t.requester.firstName} ${t.requester.lastName}` : "N/A"),
                    dataCell(t.project?.name || "N/A"),
                    dataCell(t.type?.replace(/_/g, " ") || "N/A"),
                    dataCell(t.priority || "N/A"),
                    dataCell(t.dueDate ? new Date(t.dueDate).toLocaleDateString() : "N/A"),
                    dataCell(t.resolution || "N/A"),
                    dataCell(t.ticketNumber?.toString() || "N/A"),
                  ],
                })
            ),
          ],
        }),
      ],
    });
  }

  const doc = new Document({
    sections: sections as any,
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, filename);
}
"use client";

import { toast } from "sonner";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { weeklyReportApi } from "@/services/weekly-report.service";
import {
  ReadState,
  TaskButton,
  TaskDialog,
} from "@/components/project-tasks/TaskUI";
import { ReportView } from "./ReportView";

export function LatestFullReport() {
  const [open, setOpen] = useState(false);
  const report = useQuery({
    queryKey: ["latest-full-report"],
    queryFn: ({ signal }) => weeklyReportApi.getMyLatestFull(signal),
    enabled: open,
    staleTime: 0,
  });
  return (
    <>
      <TaskButton size="sm" onClick={() => setOpen(true)}>
        View latest report
      </TaskButton>
      {open && (
        <TaskDialog
          title="Latest weekly report"
          description="Recomputed for the latest report period."
          onClose={() => setOpen(false)}
        >
          <ReadState
            pending={report.isPending}
            error={report.error}
            retry={report.refetch}
          />
          {report.data && !report.isError && (
            <>
              <ReportView report={report.data.data} />
              <TaskButton
                onClick={async () => {
                  const snapshot = report.data;
                  if (!snapshot) return;
                  try {
                    const { generateDocx } =
                      await import("@/lib/generate-docx");
                    await generateDocx(
                      snapshot.data,
                      snapshot.employee.lastName + "_Report.docx",
                      true,
                    );
                  } catch {
                    toast.error("Could not download the document");
                  }
                }}
              >
                Download Word document
              </TaskButton>
            </>
          )}
          {report.isSuccess && !report.data && <p>No report is available.</p>}
        </TaskDialog>
      )}
    </>
  );
}

"use client";

import { useUserStore } from "@/stores/useUserStore";
import OwnerReportPage from "./owner-report";
import EmployeeReportPage from "./employee-report";

export default function ReportsPage() {
  const { user } = useUserStore();
  
  if (!user) return null;
  
  if (user.role === "OWNER") return <OwnerReportPage />;
  return <EmployeeReportPage />;
}
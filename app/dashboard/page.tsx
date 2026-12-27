"use client";

import { Suspense } from "react";
import { DashboardView } from "@/components/dashboard/DashboardView";

export default function Dashboard() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <DashboardView />
    </Suspense>
  );
}

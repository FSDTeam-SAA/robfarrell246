import React, { Suspense } from "react";
import { Sidebar } from "@/components/shared/sidebar";
import { Navbar } from "@/components/shared/navbar";
import { DashboardView } from "@/features/Dashboard";

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex print:block print:min-h-0 print:bg-white">
      {/* Sidebar */}
      <Suspense fallback={null}>
        <Sidebar />
      </Suspense>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-[280px] print:ml-0">
        <Suspense fallback={<div className="h-[78px] bg-white" />}>
          <Navbar />
        </Suspense>
        <main className="w-full p-4 md:p-6 print:p-0">
          <Suspense fallback={<div className="min-h-[60vh]" />}>
            <DashboardView />
          </Suspense>
        </main>
      </div>
    </div>
  );
}

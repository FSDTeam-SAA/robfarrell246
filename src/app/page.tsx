import React, { Suspense } from "react";
import { Sidebar } from "@/components/shared/sidebar";
import { Navbar } from "@/components/shared/navbar";
import { DashboardView } from "@/features/Dashboard";

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-[#F7F8F6] text-slate-800 flex">
      {/* Sidebar */}
      <Suspense fallback={null}>
        <Sidebar />
      </Suspense>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-[320px]">
        <Suspense fallback={<div className="h-[62px] border-b border-[#DCE4EE] bg-white" />}>
          <Navbar />
        </Suspense>
        <main className="p-4 md:p-6 lg:p-7 max-w-[1640px] w-full mx-auto">
          <Suspense fallback={<div className="min-h-[60vh]" />}>
            <DashboardView />
          </Suspense>
        </main>
      </div>
    </div>
  );
}

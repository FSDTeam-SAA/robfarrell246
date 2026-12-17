import React, { Suspense } from "react";
import { Sidebar } from "@/components/shared/sidebar";
import { Navbar } from "@/components/shared/navbar";

export default function BrokerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex print:block print:min-h-0 print:bg-white">
      {/* usePathname() needs a Suspense boundary now that dynamic routes (e.g. /Project/[id]) are not pre-generated */}
      <Suspense fallback={null}>
        <Sidebar />
      </Suspense>
      <div className="flex-1 flex flex-col min-w-0 lg:ml-[280px] print:ml-0">
        <Suspense fallback={<div className="h-[78px] bg-white" />}>
          <Navbar />
        </Suspense>
        <main className="w-full p-4 md:p-6 print:p-0">
          {children}
        </main>
      </div>
    </div>
  );
}

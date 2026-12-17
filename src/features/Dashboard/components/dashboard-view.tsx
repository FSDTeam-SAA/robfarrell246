"use client";

import Link from "next/link";
import { Plus } from "lucide-react";

import { useDashboard } from "../hooks/use-dashboard";
import { DashboardMetrics } from "./dashboard-metrics";
import { MarketTrends } from "./demographics-chart";
import { PropertyMap } from "./property-map";
import { PropertyReportStatus } from "./property-report-status";
import { RecentActivity } from "./recent-activity";
import { TopTenantCards } from "./top-tenant-cards";

export function DashboardView() {
  const { metrics, projects, tenantMatches, activities, market, isLoading, errorMessage } = useDashboard();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-end">
        <Link
          href="/NewAnalysis"
          className="flex items-center justify-center gap-2.5 rounded-[2px] bg-[#2563EB] px-8 py-4 text-[16px] font-medium text-[#F8FAFC] transition hover:bg-[#1D4ED8]"
        >
          <Plus className="h-5 w-5" aria-hidden="true" />
          Create NEW ANALYSIS
        </Link>
      </div>

      <DashboardMetrics metrics={metrics} />

      <div className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-[minmax(0,1000fr)_minmax(0,568fr)]">
        <div className="flex min-w-0 flex-col gap-6">
          <PropertyReportStatus projects={projects.slice(0, 4)} isLoading={isLoading} errorMessage={errorMessage} />
          <TopTenantCards matches={tenantMatches} isLoading={isLoading} />
        </div>
        <div className="flex min-w-0 flex-col gap-6">
          <RecentActivity activities={activities} isLoading={isLoading} />
          <MarketTrends market={market} />
        </div>
      </div>

      <PropertyMap projects={projects} />
    </div>
  );
}

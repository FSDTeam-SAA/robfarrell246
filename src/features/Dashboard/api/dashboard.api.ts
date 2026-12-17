import type { NotificationDto } from "@/features/Notifications/types/notification.types";
import type { AiRunsResponse, ProjectItem } from "@/features/Project/types/project.types";
import { formatUsdRange, isFiniteNumber } from "@/lib/format";
import { formatRelativeTime } from "@/lib/utils";
import type { ActivityItem } from "../components/recent-activity";
import type { TenantMatch } from "../components/top-tenant-cards";
import type { DashboardMetric } from "../types/dashboard.types";

const TREND_DAYS = 30;
const DAY = 86_400_000;

/** How many items existed at the end of each of the last 30 days. */
export function cumulativeTrend(dates: string[], now = Date.now()): number[] {
  const times = dates.map((date) => new Date(date).getTime()).filter(Number.isFinite);
  return Array.from({ length: TREND_DAYS }, (_, index) => {
    const end = now - (TREND_DAYS - 1 - index) * DAY;
    return times.filter((time) => time <= end).length;
  });
}

const inMonth = (value: string | null | undefined, now: Date) => {
  if (!value) return false;
  const date = new Date(value);
  return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
};

export function buildMetrics(input: {
  projects: ProjectItem[];
  runs: AiRunsResponse["runs"];
  totalRuns: number;
  creditBalance: number;
  creditAllowance: number;
  creditHistory: number[];
}): DashboardMetric[] {
  const { projects, runs, totalRuns, creditBalance, creditAllowance, creditHistory } = input;
  const now = new Date();
  const active = projects.filter((p) => p.status !== "Completed");
  const reports = projects.flatMap((p) => (p.insight?.completedAt ? [p.insight.completedAt] : []));
  const thisMonth = (dates: string[]) => dates.filter((date) => inMonth(date, now)).length;

  return [
    {
      title: "Total Properties",
      value: String(projects.length),
      tag: `+${thisMonth(projects.map((p) => p.createdAt))} this month`,
      subtitle: "Spaces under active spatial modeling",
      icon: "metric-properties",
      tone: "blue",
      trend: cumulativeTrend(projects.map((p) => p.createdAt)),
    },
    {
      title: "Active Projects",
      value: String(active.length),
      tag: `${active.filter((p) => p.status === "Draft").length} ready for analysis`,
      icon: "metric-projects",
      tone: "blue",
      trend: cumulativeTrend(active.map((p) => p.createdAt)),
    },
    {
      title: "AI Analyses",
      value: String(totalRuns),
      tag: `+${thisMonth(runs.map((run) => run.createdAt))} this month`,
      icon: "metric-analyses",
      tone: "blue",
      trend: cumulativeTrend(runs.map((run) => run.createdAt)),
    },
    {
      title: "Reports Generated",
      value: String(reports.length),
      tag: `${thisMonth(reports)} this month`,
      subtitle: "Formatted for pitch presentations",
      icon: "metric-reports",
      tone: "green",
      trend: cumulativeTrend(reports),
    },
    {
      title: "AI Credits",
      value: creditBalance.toLocaleString("en-US"),
      tag: `of ${creditAllowance.toLocaleString("en-US")} available`,
      link: { label: "Manage Credits & Ledger", href: "/Credit" },
      icon: "coin-outline",
      tone: "amber",
      trend: creditHistory,
    },
  ];
}

/** Best-scoring properties, each with its #1 concept. */
export function toTenantMatches(projects: ProjectItem[]): TenantMatch[] {
  return projects
    .filter((p) => p.insight?.topConcept && p.insight.fitScore !== null)
    .sort((a, b) => (b.insight?.fitScore ?? 0) - (a.insight?.fitScore ?? 0))
    .slice(0, 3)
    .map((p) => {
      const cost = p.insight?.cost;
      const low = cost?.baseLowUsd ?? cost?.lowUsd;
      const high = cost?.baseHighUsd ?? cost?.highUsd;
      return {
        id: p.id,
        title: p.topConcept,
        address: p.address,
        capex: isFiniteNumber(low) && isFiniteNumber(high) ? formatUsdRange(low, high) : "—",
        fitScore: p.insight?.fitScore ?? 0,
        imageUrl: p.imageUrl,
      };
    });
}

export function toActivities(notifications: NotificationDto[] | undefined): ActivityItem[] {
  return (notifications ?? []).slice(0, 3).map((n) => ({
    id: n._id,
    title: n.title,
    description: n.message,
    timestamp: formatRelativeTime(n.createdAt),
  }));
}

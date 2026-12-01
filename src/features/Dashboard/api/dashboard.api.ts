import { DashboardMetric } from "../types/dashboard.types";
import type { ProjectItem } from "@/features/Project/types/project.types";
import type { PropertyReport } from "../components/property-report-status";
import type { TenantMatch } from "../components/top-tenant-cards";
import type { ActivityItem } from "../components/recent-activity";
import type { NotificationDto } from "@/features/Notifications/types/notification.types";
import type { AiConcept, AiCostEstimate } from "@/features/Project/types/project.types";
import { formatRelativeTime } from "@/lib/utils";

const CONCEPT_IMAGES = [
  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&h=380&fit=crop",
  "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=600&h=380&fit=crop",
  "https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=600&h=380&fit=crop",
];

const usd = (n: number) => (n >= 1000 ? `$${Math.round(n / 1000)}k` : `$${n}`);

export function buildMetrics(input: {
  projects: ProjectItem[];
  totalRuns: number;
  completedRuns: number;
  creditBalance: number;
}): DashboardMetric[] {
  const { projects, totalRuns, completedRuns, creditBalance } = input;
  const now = new Date();
  const thisMonth = projects.filter((p) => {
    const d = new Date(p.createdAt);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;
  const completed = projects.filter((p) => p.status === "Completed").length;
  const inProgress = projects.filter((p) => p.status === "In Progress").length;

  return [
    {
      title: "Total Properties",
      value: String(projects.length),
      tag: `+${thisMonth} this month`,
      tagVariant: "indigo",
      subtitle: "Spaces under active spatial modeling",
      iconName: "Building2",
      iconColor: "blue",
      sparklineColor: "blue",
    },
    {
      title: "Active Projects",
      value: String(projects.length - completed),
      tag: `${inProgress} in progress`,
      tagVariant: "indigo",
      iconName: "FolderKanban",
      iconColor: "blue",
      sparklineColor: "blue",
    },
    {
      title: "AI Analyses",
      value: String(totalRuns),
      tag: `${completedRuns} completed`,
      tagVariant: "indigo",
      iconName: "Sparkles",
      iconColor: "blue",
      sparklineColor: "blue",
    },
    {
      title: "Reports Generated",
      value: String(completed),
      tag: `${completed} ready`,
      tagVariant: "green",
      subtitle: "Formatted for pitch presentations",
      iconName: "FileCheck",
      iconColor: "green",
      sparklineColor: "green",
    },
    {
      title: "AI Credits",
      value: creditBalance.toLocaleString("en-US"),
      tag: "available balance",
      tagVariant: "amber",
      linkText: "Manage Credits & Ledger",
      iconName: "Coins",
      iconColor: "amber",
      sparklineColor: "amber",
    },
  ];
}

export function toPropertyReports(projects: ProjectItem[]): PropertyReport[] {
  return projects.slice(0, 8).map((p) => ({
    id: p.id,
    name: p.name,
    code: `PRP-${p.id.slice(-4).toUpperCase()}`,
    location: p.market,
    created: new Date(p.createdAt).toLocaleDateString("en-US", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
    fitScore: null,
    status: p.status,
  }));
}

export function toTenantMatches(
  concepts: AiConcept[] | undefined,
  cost: AiCostEstimate | undefined,
  address: string,
): TenantMatch[] {
  return (concepts ?? []).slice(0, 3).map((c, i) => ({
    id: c.concept_id,
    rank: `Rank #${i + 1} Match`,
    title: c.name,
    address,
    capex: cost ? `${usd(cost.low_usd)} - ${usd(cost.high_usd)}` : "—",
    fitScore: Math.round(c.score),
    imageUrl: CONCEPT_IMAGES[i % CONCEPT_IMAGES.length],
  }));
}

export function toActivities(notifications: NotificationDto[] | undefined): ActivityItem[] {
  return (notifications ?? []).slice(0, 3).map((n) => ({
    id: n._id,
    title: n.title,
    description: n.message,
    timestamp: formatRelativeTime(n.createdAt),
  }));
}

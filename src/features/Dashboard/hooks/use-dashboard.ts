"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";

import { fetchCreditUsage } from "@/features/Credit/api/credit.api";
import { useNotifications } from "@/features/Notifications/hooks/use-notifications";
import { fetchAiRuns, fetchMarket, toProjectItem } from "@/features/Project/api/project.api";
import { useUserAnalyses } from "@/features/Project/hooks/use-projects";
import { useCreditAllowance } from "@/hooks/use-profile";
import { queryKeys } from "@/lib/query-keys";
import { buildMetrics, toActivities, toTenantMatches } from "../api/dashboard.api";

export function useDashboard() {
  const { status } = useSession();
  const authed = status === "authenticated";

  const analysesQuery = useUserAnalyses();
  const { creditBalance, creditAllowance } = useCreditAllowance();
  const { query: notificationsQuery } = useNotifications("all");

  const runsQuery = useQuery({
    queryKey: queryKeys.aiRuns({ module: "analysis_run", scope: "dashboard" }),
    queryFn: () => fetchAiRuns({ module: "analysis_run", limit: 100 }),
    enabled: authed,
  });
  const usageQuery = useQuery({
    queryKey: queryKeys.creditUsage(1, 30),
    queryFn: () => fetchCreditUsage(1, 30),
    enabled: authed,
  });

  const projects = useMemo(
    () => (analysesQuery.data?.items ?? []).map(toProjectItem),
    [analysesQuery.data],
  );

  const metrics = useMemo(() => {
    const runs = runsQuery.data?.runs ?? [];
    const usage = usageQuery.data?.usage ?? [];
    const history = usage.length
      ? [usage[usage.length - 1].balanceBefore, ...usage.map((row) => row.balanceAfter).reverse()]
      : [];
    return buildMetrics({
      projects,
      runs,
      totalRuns: runsQuery.data?.meta?.total ?? runs.length,
      creditBalance,
      creditAllowance,
      creditHistory: [...history, creditBalance],
    });
  }, [projects, runsQuery.data, usageQuery.data, creditBalance, creditAllowance]);

  const latestAnalyzed = projects.find((p) => p.insight?.location);
  const marketQuery = useQuery({
    queryKey: queryKeys.market(latestAnalyzed?.id ?? ""),
    queryFn: () => fetchMarket(latestAnalyzed!.id),
    enabled: authed && !!latestAnalyzed,
  });

  return {
    metrics,
    projects,
    tenantMatches: useMemo(() => toTenantMatches(projects), [projects]),
    activities: toActivities(notificationsQuery.data?.notifications),
    market: latestAnalyzed && marketQuery.data ? { project: latestAnalyzed, data: marketQuery.data } : null,
    isLoading: analysesQuery.isLoading || runsQuery.isLoading,
    errorMessage: analysesQuery.isError ? (analysesQuery.error as Error).message : null,
  };
}

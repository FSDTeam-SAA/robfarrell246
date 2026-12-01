"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";

import { buildMetrics, toActivities, toPropertyReports, toTenantMatches } from "../api/dashboard.api";
import { fetchAiRun, fetchAiRuns, toProjectItem } from "@/features/Project/api/project.api";
import { useUserAnalyses } from "@/features/Project/hooks/use-projects";
import { useNotifications } from "@/features/Notifications/hooks/use-notifications";
import { useCreditBalance } from "@/hooks/use-profile";
import { queryKeys } from "@/lib/query-keys";

export function useDashboard() {
  const router = useRouter();
  const { status } = useSession();
  const authed = status === "authenticated";

  const analysesQuery = useUserAnalyses();
  const { creditBalance } = useCreditBalance();
  const { query: notificationsQuery } = useNotifications("all");

  const runsQuery = useQuery({
    queryKey: queryKeys.aiRuns({ module: "analysis_run", scope: "dashboard" }),
    queryFn: () => fetchAiRuns({ module: "analysis_run", limit: 100 }),
    enabled: authed,
  });

  const projects = useMemo(
    () => (analysesQuery.data?.items ?? []).map(toProjectItem),
    [analysesQuery.data],
  );

  const runs = useMemo(() => runsQuery.data?.runs ?? [], [runsQuery.data]);
  const latestCompleted = runs.find((r) => r.status === "completed" || r.status === "partial");

  const topRunQuery = useQuery({
    queryKey: queryKeys.aiRun(latestCompleted?.runId),
    queryFn: () => fetchAiRun(latestCompleted!.runId),
    enabled: authed && !!latestCompleted,
  });

  const metrics = useMemo(
    () =>
      buildMetrics({
        projects,
        totalRuns: runsQuery.data?.meta?.total ?? runs.length,
        completedRuns: runs.filter((r) => r.status === "completed" || r.status === "partial").length,
        creditBalance,
      }),
    [projects, runs, runsQuery.data, creditBalance],
  );

  const topProject = projects.find((p) => p.id === latestCompleted?.propertyAnalysis);
  const tenantMatches = useMemo(
    () =>
      toTenantMatches(
        topRunQuery.data?.results?.concepts,
        topRunQuery.data?.results?.cost,
        topProject?.address ?? "",
      ),
    [topRunQuery.data, topProject],
  );

  const handleCreateAnalysis = () => {
    router.push("/NewAnalysis");
  };

  return {
    metrics,
    properties: toPropertyReports(projects),
    tenantMatches,
    activities: toActivities(notificationsQuery.data?.notifications),
    isLoading: analysesQuery.isLoading || runsQuery.isLoading,
    errorMessage: analysesQuery.isError ? (analysesQuery.error as Error).message : null,
    handleCreateAnalysis,
  };
}

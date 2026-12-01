"use client";

import { useEffect, useMemo, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  fetchAiRun,
  fetchAiRuns,
  fetchAnalysis,
  startAnalysisRun,
  statusFromBackend,
  toConceptOpportunities,
  toProjectItem,
  updateAnalysis,
} from "../api/project.api";
import { queryKeys } from "@/lib/query-keys";

const ACTIVE = ["pending", "running"];

/** Property analysis + its latest `analysis_run` AI run (polled while active). */
export function useProjectDetail(projectId: string) {
  const queryClient = useQueryClient();

  const analysisQuery = useQuery({
    queryKey: queryKeys.analysis(projectId),
    queryFn: () => fetchAnalysis(projectId),
  });

  const runsQuery = useQuery({
    queryKey: queryKeys.aiRuns({ analysis: projectId }),
    queryFn: () => fetchAiRuns({ module: "analysis_run", limit: 100 }),
    refetchInterval: (query) => {
      const latest = query.state.data?.runs.find((r) => r.propertyAnalysis === projectId);
      return latest && ACTIVE.includes(latest.status) ? 4000 : false;
    },
  });

  const latestRunId = useMemo(
    () => runsQuery.data?.runs.find((r) => r.propertyAnalysis === projectId)?.runId ?? null,
    [runsQuery.data, projectId],
  );

  const runQuery = useQuery({
    queryKey: queryKeys.aiRun(latestRunId),
    queryFn: () => fetchAiRun(latestRunId as string),
    enabled: !!latestRunId,
    refetchInterval: (query) =>
      query.state.data && ACTIVE.includes(query.state.data.status) ? 4000 : false,
  });

  const run = runQuery.data ?? null;
  const analysis = analysisQuery.data ?? null;

  // Persist "completed" on the property analysis once its run has finished.
  const syncedRef = useRef<string | null>(null);
  const statusMutation = useMutation({
    mutationFn: (status: string) => updateAnalysis(projectId, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.analysesAll });
      queryClient.invalidateQueries({ queryKey: queryKeys.profile });
      queryClient.invalidateQueries({ queryKey: queryKeys.creditUsageAll });
      queryClient.invalidateQueries({ queryKey: queryKeys.notificationsAll });
    },
  });

  useEffect(() => {
    if (!run || !analysis) return;
    const finished = run.status === "completed" || run.status === "partial";
    const key = `${run.runId}:${run.status}`;
    if (finished && statusFromBackend(analysis.status) !== "Completed" && syncedRef.current !== key) {
      syncedRef.current = key;
      statusMutation.mutate("completed");
    }
  }, [run, analysis, statusMutation]);

  const rerunMutation = useMutation({
    mutationFn: async () => {
      const started = await startAnalysisRun(projectId);
      await updateAnalysis(projectId, { status: "in_progress" });
      return started;
    },
    onSuccess: () => {
      toast.success("AI analysis started. Results will appear shortly.");
      queryClient.invalidateQueries({ queryKey: queryKeys.analysis(projectId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.aiRunsAll });
      queryClient.invalidateQueries({ queryKey: queryKeys.analysesAll });
    },
    onError: (error: Error) => toast.error(error.message || "Failed to start the analysis."),
  });

  const project = analysis ? toProjectItem(analysis) : null;
  const concepts = toConceptOpportunities(run?.results?.concepts);
  const isRunning = !!run && ACTIVE.includes(run.status);

  return {
    project,
    analysis,
    run,
    results: run?.results ?? null,
    concepts,
    isRunning,
    runFailed: run?.status === "failed",
    runErrors: run?.errors ?? [],
    hasRun: !!latestRunId,
    isLoading: analysisQuery.isLoading,
    isError: analysisQuery.isError,
    error: analysisQuery.error as Error | null,
    rerun: () => rerunMutation.mutate(),
    isStartingRun: rerunMutation.isPending,
  };
}

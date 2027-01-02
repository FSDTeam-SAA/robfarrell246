"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { conceptName, generateConcept } from "@/features/NewAnalysis/api/analysis.api";
import { useProfile } from "@/hooks/use-profile";
import { queryKeys } from "@/lib/query-keys";
import {
  fetchAiRun,
  fetchAiRuns,
  fetchAnalysis,
  requestConceptCost,
  requestRendering,
  requestSpacePlan,
  startAnalysisRun,
  statusFromBackend,
} from "../api/project.api";
import { toWorkspace } from "../api/workspace.mappers";
import { useRenderings } from "./use-renderings";

const ACTIVE = ["pending", "running"];
const FINISHED = ["completed", "partial"];

/** Everything the project workspace shows, for the newest analysis or the version `openRunId`. */
export function useProjectDetail(projectId: string, openRunId: string | null) {
  const queryClient = useQueryClient();
  const { data: profile } = useProfile();

  const analysisQuery = useQuery({
    queryKey: queryKeys.analysis(projectId),
    queryFn: () => fetchAnalysis(projectId),
  });
  const analysis = analysisQuery.data ?? null;

  const runsQuery = useQuery({
    queryKey: queryKeys.aiRuns({ analysis: projectId }),
    queryFn: () => fetchAiRuns({ module: "analysis_run", propertyAnalysisId: projectId, limit: 100 }),
    refetchInterval: (query) => (ACTIVE.includes(query.state.data?.runs[0]?.status ?? "") ? 4000 : false),
  });

  // Newest first from the API; the first analysis ever made is v1.0.
  const versions = useMemo(() => {
    const runs = runsQuery.data?.runs ?? [];
    return runs.map((run, index) => ({ ...run, version: `v${runs.length - index}.0` }));
  }, [runsQuery.data]);

  const newest = versions[0] ?? null;
  const latestFinished = versions.find((run) => FINISHED.includes(run.status)) ?? null;
  const shown = versions.find((run) => run.runId === openRunId && FINISHED.includes(run.status)) ?? latestFinished;
  const isLatest = shown?.runId === latestFinished?.runId;

  const runQuery = useQuery({
    queryKey: queryKeys.aiRun(shown?.runId),
    queryFn: () => fetchAiRun(shown!.runId),
    enabled: !!shown,
    staleTime: Infinity,
  });
  const run = runQuery.data ?? null;

  const failedQuery = useQuery({
    queryKey: queryKeys.aiRun(newest?.runId),
    queryFn: () => fetchAiRun(newest!.runId),
    enabled: newest?.status === "failed",
  });

  const hasMainPhoto = !!analysis?.assets?.some((asset) => asset.kind === "main_photo");
  const [renderRunId, setRenderRunId] = useState<string | null>(null);
  const renderingsQuery = useRenderings(projectId, {
    enabled: !analysisQuery.isLoading && !runsQuery.isLoading,
    completedAt: latestFinished?.completedAt,
    hasMainPhoto,
  });

  // A rendering the user asked for: watch its run, then reload the gallery.
  const renderQuery = useQuery({
    queryKey: queryKeys.aiRun(renderRunId),
    queryFn: () => fetchAiRun(renderRunId as string),
    enabled: !!renderRunId,
    refetchInterval: (query) => (query.state.data && !ACTIVE.includes(query.state.data.status) ? false : 3000),
  });
  const renderRun = renderRunId ? renderQuery.data : null;
  const handledRender = useRef<string | null>(null);
  useEffect(() => {
    if (!renderRun || ACTIVE.includes(renderRun.status) || handledRender.current === renderRun.runId) return;
    handledRender.current = renderRun.runId;
    if (renderRun.status === "failed") {
      toast.error("The rendering could not be made. No credits were charged.");
    } else {
      toast.success("New AI rendering is ready.");
    }
    queryClient.invalidateQueries({ queryKey: queryKeys.renderings(projectId) });
    queryClient.invalidateQueries({ queryKey: queryKeys.profile });
    queryClient.invalidateQueries({ queryKey: queryKeys.creditUsageAll });
  }, [renderRun, projectId, queryClient]);

  // When a running analysis finishes, everything built from it is out of date.
  const wasActive = useRef(false);
  const isRunning = ACTIVE.includes(newest?.status ?? "");
  useEffect(() => {
    if (wasActive.current && !isRunning) {
      queryClient.invalidateQueries({ queryKey: queryKeys.analysesAll });
      queryClient.invalidateQueries({ queryKey: queryKeys.profile });
      queryClient.invalidateQueries({ queryKey: queryKeys.creditUsageAll });
      queryClient.invalidateQueries({ queryKey: queryKeys.notificationsAll });
    }
    wasActive.current = isRunning;
  }, [isRunning, queryClient]);

  const refreshConcepts = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.profile });
    queryClient.invalidateQueries({ queryKey: queryKeys.creditUsageAll });
    return queryClient.invalidateQueries({ queryKey: queryKeys.renderings(projectId) });
  };

  const rerunMutation = useMutation({
    mutationFn: () => startAnalysisRun(projectId),
    onSuccess: () => {
      toast.success("AI analysis started. Results will appear shortly.");
      queryClient.invalidateQueries({ queryKey: queryKeys.analysesAll });
      queryClient.invalidateQueries({ queryKey: queryKeys.aiRunsAll });
    },
    onError: (error: Error) => toast.error(error.message || "Failed to start the analysis."),
  });

  const conceptMutation = useMutation({
    mutationFn: (conceptId: string) => generateConcept(projectId, conceptId),
    onSuccess: async (_, conceptId) => {
      await refreshConcepts();
      toast.success(`${conceptName(conceptId)} concept synthesized.`);
    },
    onError: (error: Error) => toast.error(error.message || "Failed to generate the concept."),
  });

  const costMutation = useMutation({
    mutationFn: (conceptId: string) => requestConceptCost(projectId, conceptId),
    onSuccess: refreshConcepts,
    onError: (error: Error) => toast.error(error.message || "Failed to estimate the cost."),
  });

  const planMutation = useMutation({
    mutationFn: (conceptId: string) => requestSpacePlan(projectId, conceptId),
    onSuccess: refreshConcepts,
    onError: (error: Error) => toast.error(error.message || "Failed to make the space plan."),
  });

  const renderMutation = useMutation({
    mutationFn: ({ conceptId, photos }: { conceptId: string; photos: { id: string; url: string }[] }) =>
      requestRendering(projectId, conceptId, photos),
    onSuccess: (started) => {
      setRenderRunId(started.runId);
      queryClient.invalidateQueries({ queryKey: queryKeys.renderings(projectId) });
      toast.success("Rendering started. It appears here when it is ready.");
    },
    onError: (error: Error) => toast.error(error.message || "Failed to start the rendering."),
  });

  const workspace = useMemo(
    () =>
      analysis
        ? toWorkspace({
            analysis,
            results: run?.results,
            renderings: renderingsQuery.data,
            isLatest,
            completedAt: run?.completedAt ?? shown?.completedAt ?? null,
            partial: shown?.status === "partial",
            version: shown?.version ?? null,
            preparedBy: { companyName: profile?.companyName || profile?.name, companyLogo: profile?.companyLogo },
          })
        : null,
    [analysis, run, renderingsQuery.data, isLatest, shown, profile],
  );

  return {
    analysis,
    workspace,
    status: analysis ? statusFromBackend(analysis.status) : null,
    versions,
    shownRunId: shown?.runId ?? null,
    isLatest,
    isRunning,
    runFailed: newest?.status === "failed",
    runError: failedQuery.data?.errors?.find((error) => error.message)?.message ?? null,
    hasRun: versions.length > 0,
    isLoading: analysisQuery.isLoading || runsQuery.isLoading || (!!shown && runQuery.isLoading),
    isError: analysisQuery.isError,
    error: analysisQuery.error as Error | null,
    actions: {
      rerun: () => rerunMutation.mutate(),
      isStartingRun: rerunMutation.isPending,
      generateConcept: (conceptId: string) => conceptMutation.mutateAsync(conceptId),
      isGeneratingConcept: conceptMutation.isPending,
      estimateCost: (conceptId: string) => costMutation.mutate(conceptId),
      isEstimating: costMutation.isPending,
      planSpace: (conceptId: string) => planMutation.mutate(conceptId),
      isPlanning: planMutation.isPending,
      render: (conceptId: string, photos: { id: string; url: string }[]) =>
        renderMutation.mutateAsync({ conceptId, photos }),
      isRendering: renderMutation.isPending || (!!renderRunId && ACTIVE.includes(renderRun?.status ?? "pending")),
    },
  };
}

export type ProjectActions = ReturnType<typeof useProjectDetail>["actions"];
export type ProjectVersion = ReturnType<typeof useProjectDetail>["versions"][number];

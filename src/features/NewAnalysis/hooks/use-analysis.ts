"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { toast } from "sonner";

import {
  fetchAiRun,
  fetchAnalysis,
  requestRendering,
  startAnalysisRun,
} from "@/features/Project/api/project.api";
import { withStartedRendering } from "@/features/Project/api/rendering-status";
import { useRenderings } from "@/features/Project/hooks/use-renderings";
import type { RenderingsDto } from "@/features/Project/types/project.types";
import { useCreditEstimates } from "@/hooks/use-credit-estimates";
import { useCreditBalance } from "@/hooks/use-profile";
import { getErrorMessage } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type {
  AnalysisFormData,
  ConceptCardData,
  SystemKey,
  WizardStep,
} from "../types/analysis.types";
import {
  addedConceptCards,
  assetsToForm,
  buildConceptCard,
  conceptCardsFromResults,
  conceptName,
  createEmptyForm,
  fromAnalysisDto,
  generateConcept,
  saveDraft,
  syncAssets,
  withRendering,
} from "../api/analysis.api";

const ACTIVE = ["pending", "running"];
const FINISHED = ["completed", "partial"];

function validate(step: WizardStep, form: AnalysisFormData): string | null {
  if (step === 1) {
    if (!form.address.trim()) return "Please enter the property address.";
    if (!form.suiteName.trim()) return "Please enter the property / suite name.";
    const sqft = Number(form.squareFootage);
    if (!form.squareFootage.trim() || !Number.isFinite(sqft) || sqft <= 0)
      return "Please enter the rentable square footage.";
  }
  return null;
}

export function useAnalysis() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const { creditBalance } = useCreditBalance();
  const estimates = useCreditEstimates();

  // Read once on mount: later router.replace() calls must not re-trigger the draft load.
  const [initialId] = useState(() => searchParams.get("id"));
  const [initialRun] = useState(() => searchParams.get("run"));

  const [step, setStep] = useState<WizardStep>(initialRun ? 7 : 1);
  const [maxStep, setMaxStep] = useState<WizardStep>(initialRun ? 7 : 1);
  const [form, setForm] = useState<AnalysisFormData>(createEmptyForm);
  const [analysisId, setAnalysisId] = useState<string | null>(initialId);
  const [runId, setRunId] = useState<string | null>(initialRun);
  const [systemTab, setSystemTab] = useState<SystemKey>("plumbing");
  const [extraConcepts, setExtraConcepts] = useState<ConceptCardData[]>([]);

  const userId = session?.user?.id;

  // ─── Resume a saved draft (?id=) ───
  const draftQuery = useQuery({
    queryKey: queryKeys.analysis(initialId ?? ""),
    queryFn: () => fetchAnalysis(initialId as string),
    enabled: !!initialId,
  });
  // Adjust state while rendering (not in an effect) once the draft arrives.
  const [hydratedFrom, setHydratedFrom] = useState<string | null>(null);
  if (draftQuery.data && hydratedFrom !== draftQuery.data._id) {
    setHydratedFrom(draftQuery.data._id);
    setForm(fromAnalysisDto(draftQuery.data));
    if (!initialRun) setMaxStep(6);
  }

  // ─── Poll the AI run while it is active ───
  const runQuery = useQuery({
    queryKey: queryKeys.aiRun(runId),
    queryFn: () => fetchAiRun(runId as string),
    enabled: !!runId,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return !status || ACTIVE.includes(status) ? 4000 : false;
    },
  });
  const run = runQuery.data ?? null;
  const runFinished = !!run && FINISHED.includes(run.status);
  const runFailed = run?.status === "failed";
  const runPartial = run?.status === "partial";

  const hasMainPhoto = form.mainPhotos.length > 0;
  const renderingsQuery = useRenderings(analysisId, {
    enabled: runFinished,
    completedAt: run?.completedAt,
    hasMainPhoto,
  });

  const goTo = useCallback((next: WizardStep) => {
    setStep(next);
    setMaxStep((prev) => (next > prev ? next : prev));
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // Finished run -> refresh everything it changed. Only a complete one moves on by itself;
  // a partial one stays on Processing, which shows what is missing.
  const advancedRef = useRef<string | null>(null);
  useEffect(() => {
    if (!run || !runFinished || advancedRef.current === run.runId) return;
    advancedRef.current = run.runId;
    queryClient.invalidateQueries({ queryKey: queryKeys.analysesAll });
    queryClient.invalidateQueries({ queryKey: queryKeys.profile });
    queryClient.invalidateQueries({ queryKey: queryKeys.creditUsageAll });
    queryClient.invalidateQueries({ queryKey: queryKeys.notificationsAll });
    if (run.status !== "completed") return;
    // No cleanup on purpose: a refetch inside this window must not cancel the hand-off,
    // and advancedRef already blocks a second schedule for the same run.
    setTimeout(() => goTo(8), 1200);
  }, [run, runFinished, goTo, queryClient]);

  // ─── Mutations ───
  const requireUser = () => {
    if (!userId) throw new Error("Your session has expired. Please sign in again.");
    return userId;
  };

  /** Saves the answers, then the files. Stored files stay in the form, so a retry never uploads twice. */
  const persist = async () => {
    const saved = await saveDraft(form, requireUser(), analysisId);
    setAnalysisId(saved._id);
    const analysis = await syncAssets(form, saved);
    setForm((prev) => ({ ...prev, ...assetsToForm(analysis.assets) }));
    return analysis;
  };

  const saveMutation = useMutation({
    mutationFn: persist,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.analysesAll });
      toast.success("Draft saved.");
      router.push("/Project");
    },
    onError: (error) => toast.error(getErrorMessage(error, "Failed to save the draft.")),
  });

  const runMutation = useMutation({
    mutationFn: async () => {
      const analysis = await persist();
      const started = await startAnalysisRun(analysis._id);
      return { analysis, run: started };
    },
    onSuccess: ({ analysis, run: started }) => {
      setAnalysisId(analysis._id);
      setRunId(started.runId);
      // The URL change below re-mounts the wizard; seed the cache so it resumes instantly.
      queryClient.setQueryData(queryKeys.analysis(analysis._id), analysis);
      queryClient.setQueryData(queryKeys.aiRun(started.runId), started);
      queryClient.invalidateQueries({ queryKey: queryKeys.analysesAll });
      queryClient.invalidateQueries({ queryKey: queryKeys.aiRunsAll });
      // Keep the run in the URL so a refresh resumes the Processing step.
      router.replace(`/NewAnalysis?id=${analysis._id}&run=${started.runId}`, { scroll: false });
      goTo(7);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Failed to start the analysis."));
      queryClient.invalidateQueries({ queryKey: queryKeys.analysesAll });
    },
  });

  const conceptMutation = useMutation({
    mutationFn: async (conceptId: string) => {
      if (!analysisId) throw new Error("Run the feasibility analysis first.");
      const { fit, cost } = await generateConcept(analysisId, conceptId);
      return buildConceptCard(
        { conceptId, name: conceptName(conceptId), score: fit.overall_score ?? 0, fit, cost },
        form,
      );
    },
    onSuccess: (card) => {
      setExtraConcepts((prev) => [...prev.filter((c) => c.conceptId !== card.conceptId), card]);
      queryClient.invalidateQueries({ queryKey: queryKeys.renderings(analysisId ?? "") });
      queryClient.invalidateQueries({ queryKey: queryKeys.profile });
      queryClient.invalidateQueries({ queryKey: queryKeys.creditUsageAll });
      toast.success(`${card.name} concept synthesized.`);
    },
    onError: (error) => toast.error(getErrorMessage(error, "Failed to generate the concept.")),
  });

  const renderMutation = useMutation({
    mutationFn: async (conceptId: string) => {
      const photo = form.mainPhotos[0];
      if (!analysisId || !photo) throw new Error("Add a main photo first.");
      return requestRendering(analysisId, conceptId, [photo]);
    },
    onSuccess: async (started, conceptId) => {
      toast.success("Rendering started. It appears here when it is ready.");
      const queryKey = queryKeys.renderings(analysisId ?? "");
      // A read already under way would put the old state back.
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData<RenderingsDto>(queryKey, (dto) => withStartedRendering(dto, conceptId, started.runId));
      return queryClient.invalidateQueries({ queryKey });
    },
    onError: (error) => toast.error(getErrorMessage(error, "Failed to start the rendering.")),
  });

  // ─── Navigation ───
  const next = () => {
    const error = validate(step, form);
    if (error) {
      toast.error(error);
      return;
    }
    if (step === 6) {
      const required = estimates?.analysis.required ?? 1;
      if (creditBalance < required) {
        toast.error(`You need at least ${required} credits for this analysis. Please top up your wallet.`);
        return;
      }
      runMutation.mutate();
      return;
    }
    if (step === 7) {
      if (runFinished) goTo(8);
      return;
    }
    if (step === 8) {
      if (analysisId) router.push(`/Project/${analysisId}`);
      return;
    }
    goTo((step + 1) as WizardStep);
  };

  /** Stepper clicks: only back to steps already reached; out of processing only to correct a bad run. */
  const jumpTo = (target: WizardStep) => {
    if (target === step || target > maxStep) return;
    if (target >= 7 || step === 8 || (step === 7 && !runFailed && !runPartial)) return;
    goTo(target);
  };

  const saveAndExit = () => {
    if (!form.address.trim() && !form.suiteName.trim()) {
      router.push("/Project");
      return;
    }
    saveMutation.mutate();
  };

  const retryRun = () => runMutation.mutate();

  const concepts = useMemo(() => {
    const top = conceptCardsFromResults(run?.results, form);
    const stored = addedConceptCards(renderingsQuery.data, top.map((card) => card.conceptId), form);
    const cards = [...top, ...stored];
    // Just generated and not in the stored list yet.
    const fresh = extraConcepts.filter((card) => !cards.some(({ conceptId }) => conceptId === card.conceptId));
    return [...cards, ...fresh].map((card) => withRendering(card, renderingsQuery.data));
  }, [run?.results, form, renderingsQuery.data, extraConcepts]);

  return {
    step,
    maxStep,
    form,
    setForm,
    systemTab,
    setSystemTab,
    next,
    goTo,
    jumpTo,
    saveAndExit,
    isSaving: saveMutation.isPending,
    isStartingRun: runMutation.isPending,
    isLoadingDraft: draftQuery.isLoading && !initialRun,
    creditBalance,
    estimates,
    analysisId,
    run,
    runFinished,
    runFailed,
    runPartial,
    runErrors: run?.errors ?? [],
    retryRun,
    concepts,
    preferences: run?.results?.preferences ?? null,
    hasMainPhoto,
    /** Concept whose rendering is being requested right now. */
    startingRenderOf: renderMutation.isPending ? renderMutation.variables : null,
    renderConcept: (conceptId: string) => renderMutation.mutate(conceptId),
    generateConcept: (conceptId: string) => conceptMutation.mutateAsync(conceptId),
    isGeneratingConcept: conceptMutation.isPending,
  };
}

export type AnalysisWizard = ReturnType<typeof useAnalysis>;

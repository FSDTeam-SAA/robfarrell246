"use client";

import { useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";

import type { AnalysisFormData } from "../types/analysis.types";
import { useAnalysis } from "../hooks/use-analysis";
import { WizardHeader } from "./wizard-header";
import { PropertyInfoStep } from "./steps/property-info-step";
import { SpaceConditionStep } from "./steps/space-condition-step";
import { PhotosStep } from "./steps/photos-step";
import { LeaseTermsStep } from "./steps/lease-terms-step";
import { PreferencesStep } from "./steps/preferences-step";
import { ReviewStep } from "./steps/review-step";
import { ProcessingStep } from "./steps/processing-step";
import { RecommendationsStep } from "./steps/recommendations-step";

/** Re-mount per analysis id so "New Analysis" from the sidebar always starts a clean wizard. */
export function NewAnalysisView() {
  const searchParams = useSearchParams();
  return <AnalysisWizard key={searchParams.get("id") ?? "new"} />;
}

function AnalysisWizard() {
  const router = useRouter();
  const w = useAnalysis();
  const { setForm } = w;

  const update = useCallback(
    (patch: Partial<AnalysisFormData>) => setForm((prev) => ({ ...prev, ...patch })),
    [setForm],
  );

  const openWorkspace = (conceptId?: string) => {
    if (w.analysisId) router.push(`/Project/${w.analysisId}${conceptId ? `?concept=${conceptId}` : ""}`);
  };

  if (w.isLoadingDraft) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center gap-3 text-[14px] text-[#475569]">
        <Loader2 className="size-5 animate-spin text-[#2563EB]" />
        Loading saved analysis...
      </div>
    );
  }

  return (
    <section className="flex flex-col gap-6">
      <WizardHeader
        step={w.step}
        maxStep={w.maxStep}
        onStepClick={w.jumpTo}
        onSaveExit={w.saveAndExit}
        onContinue={w.next}
        isSaving={w.isSaving}
        isBusy={w.isStartingRun}
        continueDisabled={w.step === 7 && !w.runFinished}
      />

      {w.step === 1 && <PropertyInfoStep form={w.form} update={update} />}
      {w.step === 2 && (
        <SpaceConditionStep
          form={w.form}
          update={update}
          systemTab={w.systemTab}
          onSystemTab={w.setSystemTab}
          onComplete={() => w.goTo(3)}
        />
      )}
      {w.step === 3 && <PhotosStep form={w.form} update={update} />}
      {w.step === 4 && <LeaseTermsStep form={w.form} update={update} />}
      {w.step === 5 && <PreferencesStep form={w.form} update={update} />}
      {w.step === 6 && (
        <ReviewStep
          form={w.form}
          onEdit={w.goTo}
          onRun={w.next}
          isRunning={w.isStartingRun}
          creditBalance={w.creditBalance}
          estimates={w.estimates}
        />
      )}
      {w.step === 7 && (
        <ProcessingStep
          form={w.form}
          run={w.run}
          finished={w.runFinished}
          failed={w.runFailed}
          partial={w.runPartial}
          errors={w.runErrors}
          onRetry={w.retryRun}
          onEdit={() => w.goTo(1)}
          onContinue={w.next}
          isRetrying={w.isStartingRun}
        />
      )}
      {w.step === 8 && (
        <RecommendationsStep
          form={w.form}
          concepts={w.concepts}
          preferences={w.preferences}
          onOpenWorkspace={openWorkspace}
          onCompare={() => w.analysisId && router.push(`/Project/${w.analysisId}?tab=compare`)}
          onGenerate={w.generateConcept}
          isGenerating={w.isGeneratingConcept}
          creditBalance={w.creditBalance}
          estimates={w.estimates}
          hasMainPhoto={w.hasMainPhoto}
          onRender={w.renderConcept}
          startingRenderOf={w.startingRenderOf}
        />
      )}
    </section>
  );
}

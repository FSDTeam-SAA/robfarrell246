"use client";

import { useState } from "react";
import { CheckCircle2, ImageIcon, Loader2, Sparkles, TriangleAlert } from "lucide-react";

import { toast } from "sonner";

import type { CreditEstimates } from "@/features/Credit/types/credit.types";
import { isOutOfScoreOrder, ORDER_NOTE } from "@/features/Project/api/concept-order";
import type { ConceptNote, ConceptPreferences } from "@/features/Project/types/project.types";
import { parseAddress } from "../../api/analysis.api";
import type { AnalysisFormData, ConceptCardData } from "../../types/analysis.types";
import { GenerateConceptModal } from "../generate-concept-modal";
import { PrimaryButton, SecondaryButton, StepCard } from "../wizard-ui";

/** What stands in for the picture: being made, failed and why, or not made yet. */
function RenderingPlaceholder({
  concept,
  hasMainPhoto,
  isStarting,
  onRender,
}: {
  concept: ConceptCardData;
  hasMainPhoto: boolean;
  isStarting: boolean;
  onRender: () => void;
}) {
  const running = isStarting || concept.rendering?.status === "running";
  const failed = !running && concept.rendering?.status === "failed";
  const Icon = running ? Loader2 : failed ? TriangleAlert : ImageIcon;
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#E2E8F0] px-6 pt-8 text-center text-[14px] text-[#475569]">
      <Icon
        className={`size-8 ${running ? "animate-spin text-[#2563EB]" : failed ? "text-[#DC2626]" : "text-[#94A3B8]"}`}
        aria-hidden="true"
      />
      {running && <p>AI rendering in progress...</p>}
      {failed && (
        <p>
          <b className="text-[#B91C1C]">Rendering failed.</b> {concept.rendering?.reason} No credits were charged.
        </p>
      )}
      {!running && !failed && (
        <p>{hasMainPhoto ? "No AI rendering has been made yet." : "Add a main photo to get AI renderings"}</p>
      )}
      {!running && hasMainPhoto && (
        <button
          type="button"
          onClick={onRender}
          className="mt-1 cursor-pointer rounded-[4px] border border-[#2563EB] bg-white px-4 py-2 font-medium text-[#2563EB] hover:bg-[#EFF6FF]"
        >
          {failed ? "Try Again" : "Create Rendering"}
        </button>
      )}
    </div>
  );
}

function ConceptCard({
  concept,
  rank,
  onOpen,
  ...rendering
}: {
  concept: ConceptCardData;
  rank: number;
  onOpen: () => void;
  hasMainPhoto: boolean;
  isStarting: boolean;
  onRender: () => void;
}) {
  const rows: [string, string, string][] = [
    ["Market Demand:", concept.marketDemand, "text-[#0F172A]"],
    ["Space Compatibility:", concept.spaceCompatibility, "text-[#16A34A]"],
    ["Estimated Build-Out:", concept.buildOut, "text-[#0F172A]"],
    ["Tenant Net Investment:", concept.netInvestment, "text-[#2563EB]"],
  ];

  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-[8px] border border-[#CBD5E1] bg-[#F8FAFC]">
      <div className="relative h-[280px] w-full p-4">
        {concept.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={concept.imageUrl}
            alt={`AI rendering: ${concept.name}`}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <RenderingPlaceholder concept={concept} {...rendering} />
        )}
        <div className="relative flex items-center justify-between gap-2">
          <span className="rounded-[6px] bg-[#0F172A] px-2 py-1 text-[14px] font-medium text-white">#{rank} Concept</span>
          <span className="rounded-[6px] bg-[#F0FDF4] px-2 py-1 text-[14px] font-medium text-[#15803D]">
            Fit Score: {concept.fitScore}/100
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-6">
        <div className="flex flex-1 flex-col gap-4">
          <div className="flex flex-col gap-2">
            <h3 className="truncate text-[20px] font-bold text-[#0F172A]" title={concept.name}>
              {concept.name}
            </h3>
            <p className="line-clamp-2 text-[14px] text-[#475569]" title={concept.summary}>
              {concept.summary}
            </p>
          </div>
          <div className="h-px w-full bg-[#CBD5E1]" />
          <dl className="flex flex-col gap-4 text-[14px]">
            {rows.map(([label, value, tone]) => (
              <div key={label} className="flex gap-4">
                <dt className="flex-1 font-medium text-[#475569]">{label}</dt>
                <dd className={`flex-1 font-semibold ${tone}`}>{value}</dd>
              </div>
            ))}
          </dl>
          {concept.sizeNote && <p className="text-[14px] text-[#92400E]">{concept.sizeNote}</p>}
          <div className="mt-auto flex flex-col gap-4 rounded-[8px] bg-[#F1F5F9] p-3 text-[14px]">
            <p>
              <span className="font-bold text-[#16A34A]">Major Strength:</span>{" "}
              <span className="text-[#475569]">{concept.strength}</span>
            </p>
            <p>
              <span className="font-bold text-[#DC2626]">Major Risk:</span>{" "}
              <span className="text-[#475569]">{concept.risk}</span>
            </p>
          </div>
        </div>
        <PrimaryButton onClick={onOpen} className="w-full">
          View Full Analysis Workspace
        </PrimaryButton>
      </div>
    </article>
  );
}

/** Requested concepts that are not recommended, each with its reason. */
function PreferenceNotice({ preferences }: { preferences: ConceptPreferences }) {
  const { requested, not_fitting: notFitting, also_fit: alsoFit = [] } = preferences;
  if (!notFitting.length && !alsoFit.length) return null;
  return (
    <div className="mb-5 rounded-[8px] border border-[#FDE68A] bg-[#FFFBEB] p-4 text-[14px] text-[#475569]">
      {notFitting.length > 0 && (
        <>
          <p className="flex items-start gap-2 font-semibold text-[#92400E]">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {notFitting.length === requested.length
              ? "None of your preferred concepts fits this space, so the best other matches are shown."
              : "Your preferred concepts come first. Some of them do not fit this space:"}
          </p>
          <ConceptNotes items={notFitting} />
        </>
      )}
      {alsoFit.length > 0 && (
        <>
          <p className={`pl-6 font-semibold text-[#92400E] ${notFitting.length ? "mt-3" : ""}`}>
            Also fits, but not in the top 3. Use Generate Another Concept to add one:
          </p>
          <ConceptNotes items={mergeSameReasons(alsoFit)} />
        </>
      )}
    </div>
  );
}

/** One line per reason, naming every concept it applies to. */
function mergeSameReasons(items: ConceptNote[]): ConceptNote[] {
  return [...new Set(items.map((item) => item.reason))].map((reason) => {
    const same = items.filter((item) => item.reason === reason);
    return { concept_id: same[0].concept_id, name: same.map((item) => item.name).join(", "), reason };
  });
}

function ConceptNotes({ items }: { items: ConceptNote[] }) {
  return (
    <ul className={`mt-2 grid list-disc gap-x-10 gap-y-1 pl-10 ${items.length > 1 ? "md:grid-cols-2" : ""}`}>
      {items.map((item) => (
        <li key={item.concept_id}>
          <b className="font-semibold text-[#0F172A]">{item.name}:</b> {item.reason}
        </li>
      ))}
    </ul>
  );
}

interface RecommendationsStepProps {
  form: AnalysisFormData;
  concepts: ConceptCardData[];
  preferences: ConceptPreferences | null;
  onOpenWorkspace: (conceptId: string) => void;
  onCompare: () => void;
  onGenerate: (conceptId: string) => Promise<unknown>;
  isGenerating: boolean;
  creditBalance: number;
  estimates?: CreditEstimates;
  hasMainPhoto: boolean;
  onRender: (conceptId: string) => void;
  startingRenderOf: string | null;
}

export function RecommendationsStep({
  form,
  concepts,
  preferences,
  onOpenWorkspace,
  onCompare,
  onGenerate,
  isGenerating,
  creditBalance,
  estimates,
  hasMainPhoto,
  onRender,
  startingRenderOf,
}: RecommendationsStepProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const { street, city } = parseAddress(form.address);
  const sqft = Number(form.squareFootage);
  const place = [street, city].filter(Boolean).join(", ");

  return (
    <div className="flex flex-col items-center gap-6">
      <StepCard>
        <header className="border-b border-[#DDDDDE] px-3 py-2">
          <div className="flex flex-wrap items-start gap-4 p-2.5">
            <CheckCircle2 className="size-6 shrink-0 text-[#16A34A]" />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <p className="text-[12px] font-bold text-[#16A34A]">Feasibility Analysis Completed Successfully</p>
              <h2 className="text-[18px] font-semibold text-[#0F172A]">
                Top {Math.min(concepts.length, 3) || 3} Recommended Tenant Archetypes
              </h2>
              <p className="text-[14px] text-[#475569]">
                Targeted concepts algorithmically optimized for {place || "this property"}
                {Number.isFinite(sqft) && sqft > 0 ? ` (${sqft.toLocaleString("en-US")} SF)` : ""}.
              </p>
            </div>
            {concepts.length > 1 && (
              <SecondaryButton onClick={onCompare}>Compare Side by Side</SecondaryButton>
            )}
            <PrimaryButton
              onClick={() => setModalOpen(true)}
              icon={null}
              leadingIcon={<Sparkles className="size-5" />}
            >
              Generate Another Concept
            </PrimaryButton>
          </div>
        </header>

        <div className="p-5">
          {preferences && <PreferenceNotice preferences={preferences} />}
          {isOutOfScoreOrder(concepts.map((concept) => concept.fitScore)) && (
            <p className="mb-5 text-[14px] text-[#475569]">{ORDER_NOTE}</p>
          )}
          {concepts.length ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {concepts.map((concept, index) => (
                <ConceptCard
                  key={concept.conceptId}
                  concept={concept}
                  rank={index + 1}
                  onOpen={() => onOpenWorkspace(concept.conceptId)}
                  hasMainPhoto={hasMainPhoto}
                  isStarting={startingRenderOf === concept.conceptId}
                  onRender={() => onRender(concept.conceptId)}
                />
              ))}
            </div>
          ) : (
            <p className="py-10 text-center text-[14px] text-[#475569]">
              The analysis finished without ranked concepts. Open the workspace for the full report, or generate a
              concept manually.
            </p>
          )}
        </div>
      </StepCard>

      <PrimaryButton
        onClick={() => toast.info("Corporate tenant matching needs a brand database, which is not connected yet.")}
      >
        Explore Potential Corporate Tenants
      </PrimaryButton>

      <GenerateConceptModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={onGenerate}
        isSubmitting={isGenerating}
        creditBalance={creditBalance}
        estimates={estimates}
        existing={concepts.map((c) => c.conceptId)}
      />
    </div>
  );
}

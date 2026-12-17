"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Circle, Repeat } from "lucide-react";

import { cn } from "@/lib/utils";
import type { AiRunSummary } from "@/features/Project/types/project.types";
import type { AnalysisFormData } from "../../types/analysis.types";
import { PrimaryButton, SecondaryButton, StepCard, StepCardHeader } from "../wizard-ui";

type StageState = "completed" | "processing" | "missing" | "failed";

interface Stage {
  title: string;
  running: string;
  done: string;
  /** Whether the finished run really carries this part. */
  present: boolean;
}

function buildStages(form: AnalysisFormData, run: AiRunSummary | null): Stage[] {
  const sqft = Number(form.squareFootage);
  const floor = Number.isFinite(sqft) && sqft > 0 ? `${sqft.toLocaleString("en-US")} SF floor plate` : "property inputs";
  const results = run?.results;
  const market = results?.market as
    | {
        location?: { lat?: number; lng?: number };
        competitors?: unknown[];
        demographics?: { acs_year?: number };
        competitor_counts_by_radius?: Record<string, number>;
      }
    | undefined;
  const { lat, lng } = market?.location ?? {};
  const hasLocation = lat !== undefined && lng !== undefined;
  const competitors = market?.competitors?.length;
  const factors = Object.keys(results?.fit_score?.subscores ?? {}).length;

  return [
    {
      title: "Property information Processed",
      running: `Read the ${floor}`,
      done: `Read the ${floor}${form.zoning ? ` and ${form.zoning} zoning` : ""}`,
      present: true,
    },
    {
      title: "Geocoding Property",
      running: "Finding the exact coordinates",
      done: hasLocation
        ? `Found coordinates (${Math.abs(lat).toFixed(4)}° ${lat >= 0 ? "N" : "S"}, ${Math.abs(lng).toFixed(4)}° ${lng >= 0 ? "E" : "W"})`
        : "",
      present: hasLocation,
    },
    {
      title: "Gathering Demographics",
      running: "Reading Census figures for the tract and county",
      done: `Read Census ACS ${market?.demographics?.acs_year ?? ""} figures for the tract and county`,
      present: !!market?.demographics,
    },
    {
      title: "Analyzing Nearby Businesses",
      running: "Looking up nearby businesses",
      done: `Found ${competitors} nearby businesses`,
      present: competitors !== undefined,
    },
    {
      title: "Mapping Competition",
      running: "Counting competitors by distance",
      done: "Counted competitors within 0.5, 1 and 3 miles",
      present: !!market?.competitor_counts_by_radius,
    },
    {
      title: "Generating Top Tenant Concepts",
      running: "Ranking tenant concepts for this space",
      done: `Ranked ${results?.concepts?.length} tenant concepts`,
      present: !!results?.concepts?.length,
    },
    {
      title: "Calculating Fit Scores",
      running: "Scoring the weighted fit factors",
      done: `Scored ${factors} weighted fit factors`,
      present: factors > 0,
    },
    {
      title: "Creating Space Plan",
      running: "Dividing the floor plate into zones",
      done: "Divided the floor plate into zones",
      present: !!results?.space_plan,
    },
    {
      title: "Estimating Build-Out Cost",
      running: "Estimating the cost range and landlord credits",
      done: "Estimated the cost range and landlord credits",
      present: !!results?.cost,
    },
    {
      title: "Preparing Final Report",
      running: "Writing the feasibility brief",
      done: "Wrote the feasibility brief",
      // The AI service sends this sentence when it could not write the brief.
      present: !!results?.report && !/^narrative unavailable/i.test(results.report.executive_summary ?? ""),
    },
  ];
}

const rowStyles: Record<StageState, string> = {
  completed: "border-[#16A34A] bg-[#F0FDF4]",
  processing: "border-[#2563EB] bg-[#EFF6FF]",
  missing: "border-[#94A3B8] bg-[#F1F5F9]",
  failed: "border-[#DC2626] bg-[#FEF2F2]",
};

const badgeStyles: Record<StageState, string> = {
  completed: "border-[#16A34A] bg-white text-[#16A34A]",
  processing: "border-[#2563EB] bg-white text-[#2563EB]",
  missing: "border-[#94A3B8] bg-[#CBD5E1] text-[#475569]",
  failed: "border-[#DC2626] bg-white text-[#DC2626]",
};

const badgeText: Record<StageState, string> = {
  completed: "Completed",
  processing: "Processing",
  missing: "Not available",
  failed: "Failed",
};

function StageIcon({ state }: { state: StageState }) {
  if (state === "completed") return <CheckCircle2 className="size-4 text-[#16A34A]" />;
  if (state === "processing") return <Repeat className="size-4 animate-pulse text-[#2563EB]" />;
  if (state === "failed") return <AlertCircle className="size-4 text-[#DC2626]" />;
  return <Circle className="size-4 text-[#94A3B8]" />;
}

interface ProcessingStepProps {
  form: AnalysisFormData;
  run: AiRunSummary | null;
  finished: boolean;
  failed: boolean;
  /** Finished, but some parts are missing. */
  partial: boolean;
  errors: { message?: string }[];
  onRetry: () => void;
  /** Back to the property details, to correct them. */
  onEdit: () => void;
  /** On to the recommendations with the parts that did arrive. */
  onContinue: () => void;
  isRetrying: boolean;
}

export function ProcessingStep({
  form,
  run,
  finished,
  failed,
  partial,
  errors,
  onRetry,
  onEdit,
  onContinue,
  isRetrying,
}: ProcessingStepProps) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (finished || failed) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [finished, failed]);

  const stages = buildStages(form, run);
  const started = run?.createdAt ? new Date(run.createdAt).getTime() : now;
  const reasons = [...new Set(errors.map((error) => error.message).filter(Boolean))];
  const hasConcepts = !!run?.results?.concepts?.length;
  const title = partial
    ? "Feasibility Analysis Partly Complete"
    : finished
      ? "Feasibility Analysis Complete"
      : failed
        ? "Feasibility Analysis Failed"
        : "Synthesizing Feasibility Analysis";
  const elapsed = Math.max(0, Math.floor((now - started) / 1000));

  // The AI service reports only "running" or "finished", so the parts share one state until then.
  const stateOf = (stage: Stage, index: number): StageState => {
    if (index === 0) return "completed";
    if (finished) return stage.present ? "completed" : "missing";
    return failed ? "failed" : "processing";
  };

  return (
    <StepCard>
      <StepCardHeader
        title={title}
        description="Processing spatial dimensions, demographics, trade area competition, and AI concept renderings."
      />
      <div className="flex flex-col gap-4 p-5">
        {stages.map((stage, index) => {
          const state = stateOf(stage, index);
          return (
            <div
              key={stage.title}
              className={cn("flex items-center gap-4 rounded-[4px] border px-4 py-3 transition-colors", rowStyles[state])}
            >
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p className="flex items-center gap-2 text-[14px] font-semibold text-[#0F172A]">
                  <StageIcon state={state} />
                  {stage.title}
                </p>
                <p className="pl-6 text-[12px] text-[#475569]">
                  {state === "completed"
                    ? stage.done
                    : state === "missing"
                      ? "The AI service did not return this part"
                      : stage.running}
                </p>
              </div>
              <span className={cn("shrink-0 rounded-[2px] border px-4 py-2 text-[14px] font-bold", badgeStyles[state])}>
                {badgeText[state]}
              </span>
            </div>
          );
        })}

        {!finished && !failed && (
          <p className="text-center text-[14px] text-[#475569]">
            Running for {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, "0")}. All parts finish together.
            You can leave this page; a notification tells you when it is ready.
          </p>
        )}

        {failed && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[4px] border border-[#FECACA] bg-[#FEF2F2] p-4">
            <p className="text-[14px] text-[#991B1B]">
              {reasons[0] ||
                "The AI service could not finish this analysis. Your inputs are saved — you can retry."}
            </p>
            <div className="flex flex-wrap gap-3">
              <SecondaryButton onClick={onEdit} disabled={isRetrying}>
                Edit Details
              </SecondaryButton>
              <PrimaryButton onClick={onRetry} disabled={isRetrying}>
                {isRetrying ? "Retrying..." : "Retry Analysis"}
              </PrimaryButton>
            </div>
          </div>
        )}

        {partial && (
          <div className="flex flex-col gap-4 rounded-[4px] border border-[#FDE68A] bg-[#FFFBEB] p-4 text-[14px] text-[#92400E]">
            <p className="font-semibold">Some data did not arrive. Check the property details, then run it again.</p>
            {reasons.length > 0 && (
              <ul className="list-disc pl-5">
                {reasons.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
            )}
            <div className="flex flex-wrap gap-3">
              <SecondaryButton onClick={onEdit} disabled={isRetrying}>
                Edit Details
              </SecondaryButton>
              <PrimaryButton onClick={onRetry} disabled={isRetrying}>
                {isRetrying ? "Retrying..." : "Retry Analysis"}
              </PrimaryButton>
              {hasConcepts && (
                <SecondaryButton onClick={onContinue} disabled={isRetrying}>
                  Continue With Available Data
                </SecondaryButton>
              )}
            </div>
          </div>
        )}
      </div>
    </StepCard>
  );
}

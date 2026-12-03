"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Circle, Repeat } from "lucide-react";

import { cn } from "@/lib/utils";
import type { AiRunSummary } from "@/features/Project/types/project.types";
import type { AnalysisFormData } from "../../types/analysis.types";
import { PrimaryButton, StepCard, StepCardHeader } from "../wizard-ui";

/** Seconds of the run each pipeline stage is shown for before the next one starts. */
const STAGE_SECONDS = 8;

type StageState = "completed" | "processing" | "pending" | "failed";

interface Stage {
  title: string;
  running: string;
  done: string;
}

function buildStages(form: AnalysisFormData, run: AiRunSummary | null): Stage[] {
  const sqft = Number(form.squareFootage);
  const sqftText = Number.isFinite(sqft) && sqft > 0 ? `${sqft.toLocaleString("en-US")} SF` : "the";
  const market = run?.results?.market as
    | { location?: { lat?: number; lng?: number }; competitors?: unknown[] }
    | undefined;
  const loc = market?.location;
  const competitors = market?.competitors?.length;
  const concepts = run?.results?.concepts?.length;

  return [
    {
      title: "Property information Processed",
      running: "Normalizing floor plate and zoning inputs",
      done: `Normalized ${sqftText} floor plate${form.zoning ? ` and ${form.zoning} Zoning` : ""}`,
    },
    {
      title: "Geocoding Property",
      running: "Calculating high-precision coordinates",
      done:
        loc?.lat !== undefined && loc?.lng !== undefined
          ? `Calculated high-precision coordinates (${loc.lat.toFixed(4)}°N, ${loc.lng.toFixed(4)}° W)`
          : "Calculated high-precision coordinates",
    },
    {
      title: "Gathering Demographics",
      running: "Gathering 0.5, 1, 3 and 5-mile trade area metrics",
      done: "Gathered 0.5, 1, 3 and 5-mile trade area metrics",
    },
    {
      title: "Analyzing Nearby Businesses",
      running: "Scanning commercial establishments in the corridor",
      done:
        competitors !== undefined
          ? `Scanned ${competitors} commercial establishments in the corridor`
          : "Scanned commercial establishments in the corridor",
    },
    {
      title: "Mapping Competition",
      running: "Identifying direct competitors and retail spending gaps",
      done: "Identified direct competitors and retail spending gaps",
    },
    {
      title: "Generating Top Tenant Concepts",
      running: "Synthesizing distinct high-conviction retail archetypes",
      done: `Synthesized ${concepts ?? 3} distinct high-conviction retail archetypes`,
    },
    {
      title: "Calculating Fit Scores",
      running: "Evaluating weighted spatial & demographic parameters",
      done: "Evaluated 5 weighted spatial & demographic parameters",
    },
    {
      title: "Creating Space Plan",
      running: "Allocating zones across the floor plate",
      done: "Allocated concept zones across the floor plate",
    },
    {
      title: "Estimating Build-Out Cost",
      running: "Generating line-item CapEx estimate and TI offset",
      done: "Generated line-item CapEx estimate and TI offset",
    },
    {
      title: "Preparing Final Report",
      running: "Compiling institutional investor-ready feasibility brief",
      done: "Compiled institutional investor-ready feasibility brief",
    },
  ];
}

const rowStyles: Record<StageState, string> = {
  completed: "border-[#16A34A] bg-[#F0FDF4]",
  processing: "border-[#2563EB] bg-[#EFF6FF]",
  pending: "border-[#94A3B8] bg-[#F1F5F9]",
  failed: "border-[#DC2626] bg-[#FEF2F2]",
};

const badgeStyles: Record<StageState, string> = {
  completed: "border-[#16A34A] bg-white text-[#16A34A]",
  processing: "border-[#2563EB] bg-white text-[#2563EB]",
  pending: "border-[#94A3B8] bg-[#CBD5E1] text-[#475569]",
  failed: "border-[#DC2626] bg-white text-[#DC2626]",
};

const badgeText: Record<StageState, string> = {
  completed: "Completed",
  processing: "Processing",
  pending: "Pending",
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
  errors: { message?: string }[];
  onRetry: () => void;
  isRetrying: boolean;
}

export function ProcessingStep({ form, run, finished, failed, errors, onRetry, isRetrying }: ProcessingStepProps) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (finished || failed) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [finished, failed]);

  const stages = buildStages(form, run);
  const started = run?.createdAt ? new Date(run.createdAt).getTime() : now;
  const elapsed = Math.max(0, (now - started) / 1000);
  // While the job runs, advance through the stages but never mark the last one done.
  const progressed = finished ? stages.length : Math.min(Math.floor(elapsed / STAGE_SECONDS), stages.length - 1);

  const stateOf = (index: number): StageState => {
    if (finished || index < progressed) return "completed";
    if (index === progressed) return failed ? "failed" : "processing";
    return "pending";
  };

  return (
    <StepCard>
      <StepCardHeader
        title={finished ? "Feasibility Analysis Complete" : failed ? "Feasibility Analysis Failed" : "Synthesizing Feasibility Analysis"}
        description="Processing spatial dimensions, demographics, trade area competition, and AI concept renderings."
      />
      <div className="flex flex-col gap-4 p-5">
        {stages.map((stage, index) => {
          const state = stateOf(index);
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
                <p className="pl-6 text-[12px] text-[#475569]">{state === "completed" ? stage.done : stage.running}</p>
              </div>
              <span className={cn("shrink-0 rounded-[2px] border px-4 py-2 text-[14px] font-bold", badgeStyles[state])}>
                {badgeText[state]}
              </span>
            </div>
          );
        })}

        {failed && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[4px] border border-[#FECACA] bg-[#FEF2F2] p-4">
            <p className="text-[14px] text-[#991B1B]">
              {errors.find((e) => e.message)?.message ||
                "The AI service could not finish this analysis. Your inputs are saved — you can retry."}
            </p>
            <PrimaryButton onClick={onRetry} disabled={isRetrying}>
              {isRetrying ? "Retrying..." : "Retry Analysis"}
            </PrimaryButton>
          </div>
        )}
      </div>
    </StepCard>
  );
}

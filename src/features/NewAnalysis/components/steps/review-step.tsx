"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { Coins, Loader2, Sparkles } from "lucide-react";

import type { CreditEstimates } from "@/features/Credit/types/credit.types";
import { formatCreditRange } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  RENT_UNITS,
  SPACE_CONDITIONS,
  SPACE_TYPES,
  SYSTEMS,
} from "../../api/analysis.options";
import { completeness } from "../../api/analysis.api";
import type { AnalysisFormData, WizardStep } from "../../types/analysis.types";
import { Divider, PrimaryButton, StepCard, StepCardHeader } from "../wizard-ui";

const labelOf = (options: { value: string; label: string }[], value: string) =>
  options.find((o) => o.value === value)?.label ?? value;

const money = (value: string) => {
  const n = Number(value);
  return value && Number.isFinite(n) ? `$${n.toLocaleString("en-US")}` : "";
};

function utilityState(condition: string) {
  if (!condition || condition === "unknown") return "unknown";
  if (condition === "functional" || condition === "needs_capacity") return "yes";
  if (condition === "none") return "no";
  return "needs work";
}

function ReviewPanel({ title, onEdit, rows }: { title: string; onEdit: () => void; rows: [string, ReactNode][] }) {
  return (
    <div className="flex flex-col gap-4 rounded-[4px] border border-[#E2E8F0] bg-[#F1F5F9] p-4">
      <div className="flex items-center justify-between gap-4 border-b border-[#CBD5E1] pb-3">
        <h3 className="text-[18px] font-semibold text-[#0F172A]">{title}</h3>
        <button type="button" onClick={onEdit} className="text-[18px] font-medium text-[#2563EB] hover:underline">
          Edit
        </button>
      </div>
      <dl className="flex flex-col gap-4 text-[14px]">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="inline font-semibold text-[#0F172A]">{label}:</dt>
            <dd className="ml-1 inline text-[#475569]">{value || "—"}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

interface ReviewStepProps {
  form: AnalysisFormData;
  onEdit: (step: WizardStep) => void;
  onRun: () => void;
  isRunning: boolean;
  creditBalance: number;
  estimates?: CreditEstimates;
}

export function ReviewStep({ form, onEdit, onRun, isRunning, creditBalance, estimates }: ReviewStepProps) {
  const required = estimates?.analysis.required ?? 1;
  const canRun = creditBalance >= required;
  const renderings = estimates?.autoRenderings ?? 3;
  const percent = completeness(form);
  const sqft = Number(form.squareFootage);
  const photos = form.mainPhotos.length + form.additionalPhotos.length;
  const utilities = SYSTEMS.map(
    (s) => `${s.label.split(" /")[0]} (${utilityState(form.systems[s.key].condition)})`,
  ).join(", ");
  const rentUnit = labelOf(RENT_UNITS, form.rentUnit).replace(/\s*\(.*\)\s*/, "");
  const ti = [form.tiAllowance && `${money(form.tiAllowance)}/SF`, form.landlordContribution && `${money(form.landlordContribution)} Work`]
    .filter(Boolean)
    .join(" + ");

  return (
    <StepCard>
      <StepCardHeader
        title="Step 6 — Review & Run Feasibility Analysis"
        description="Review all inputs before initializing the AI market & spatial transformation engine."
      >
        <span
          className={cn(
            "rounded-[2px] px-2 py-1 text-[14px] font-semibold",
            percent >= 70 ? "bg-[#F0FDF4] text-[#16A34A]" : "bg-[#FFFBEB] text-[#D97706]",
          )}
        >
          ✓ {percent}% Information Complete
        </span>
      </StepCardHeader>

      <div className="flex flex-col gap-4 p-5 md:px-10 md:py-6">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <ReviewPanel
            title="Property Specifications"
            onEdit={() => onEdit(1)}
            rows={[
              ["Address", form.address],
              [
                "Footprint",
                Number.isFinite(sqft) && sqft > 0
                  ? `${sqft.toLocaleString("en-US")} RSF • ${labelOf(SPACE_TYPES, form.spaceType)}`
                  : labelOf(SPACE_TYPES, form.spaceType),
              ],
              ["Previous Use", form.previousUse],
            ]}
          />
          <ReviewPanel
            title="Space & Infrastructure"
            onEdit={() => onEdit(2)}
            rows={[
              [
                "Condition",
                [form.currentCondition && labelOf(SPACE_CONDITIONS, form.currentCondition), form.ceilingHeight && `${form.ceilingHeight} ft clear`]
                  .filter(Boolean)
                  .join(" • "),
              ],
              ["Utilities", utilities],
              ["Zoning", form.zoning],
              [
                "Kitchen",
                [form.greaseTrap && `Grease trap (${form.greaseTrap.toLowerCase()})`, form.kitchenHood && `Hood (${form.kitchenHood.toLowerCase()})`]
                  .filter(Boolean)
                  .join(", "),
              ],
            ]}
          />
          <ReviewPanel
            title="Uploaded Assets"
            onEdit={() => onEdit(3)}
            rows={[
              ["Photos", photos ? `${photos} photo${photos === 1 ? "" : "s"} attached` : "None"],
              ["Floor Plan", form.floorPlans[0]?.name ?? "None"],
            ]}
          />
          <ReviewPanel
            title="Lease & Economics"
            onEdit={() => onEdit(4)}
            rows={[
              ["Asking Rent", form.askingRent ? `${money(form.askingRent)} (${rentUnit})` : ""],
              ["TI Allowance", ti],
              ["Target Tenants", form.preferredCategories.join(", ")],
            ]}
          />
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4 rounded-[4px] bg-[#F1F5F9] p-5">
          <div className="flex min-w-0 flex-1 gap-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-[6px] border border-[#2563EB] bg-[#F1F5F9]">
              <Coins className="size-5 text-[#2563EB]" />
            </span>
            <div className="flex flex-col gap-2">
              <p className="text-[18px] font-semibold text-[#0F172A]">
                Estimated Credit Usage: {formatCreditRange(estimates?.analysis)}
              </p>
              <p className="text-[14px] text-[#475569]">
                Includes Census demographics, competitor mapping, top 3 AI tenant concepts, CapEx estimate, and narrative
                brief. {estimates?.analysis.sampleSize ? "The range comes from recent analyses. " : ""}You are charged
                for what the run really uses; a failed run is free.
              </p>
              {renderings > 0 && (
                <p className="text-[14px] text-[#475569]">
                  {form.mainPhotos.length ? (
                    <>
                      <b className="font-semibold text-[#0F172A]">
                        AI Renderings: about {formatCreditRange(estimates?.rendering, renderings)} extra
                      </b>{" "}
                      for {renderings} concept renderings made from your main photo after the analysis.
                    </>
                  ) : (
                    `Add a main photo to also get ${renderings} AI concept renderings.`
                  )}
                </p>
              )}
              <p className="mt-4 text-[14px] text-[#475569]">
                Your Balance:{" "}
                <span className={cn("font-bold", canRun ? "text-[#2563EB]" : "text-[#DC2626]")}>
                  {creditBalance} Credits
                </span>
              </p>
              {!canRun && (
                <p className="text-[14px] text-[#DC2626]">
                  You need at least {required} credits to run this analysis.{" "}
                  <Link href="/Credit" className="font-medium underline">
                    Buy credits
                  </Link>
                </p>
              )}
            </div>
          </div>
          <PrimaryButton
            onClick={onRun}
            disabled={isRunning || !canRun}
            icon={null}
            leadingIcon={isRunning ? <Loader2 className="size-5 animate-spin" /> : <Sparkles className="size-5" />}
          >
            {isRunning ? "Saving & Starting..." : "Run Feasibility Analysis"}
          </PrimaryButton>
        </div>

        <Divider />
      </div>
    </StepCard>
  );
}

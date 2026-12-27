"use client";

import Link from "next/link";
import { ChevronRight, Loader2, ReceiptText } from "lucide-react";

import { cn } from "@/lib/utils";
import { WIZARD_STEPS } from "../api/analysis.options";
import type { WizardStep } from "../types/analysis.types";
import { PrimaryButton, StepCard } from "./wizard-ui";

interface WizardHeaderProps {
  step: WizardStep;
  maxStep: WizardStep;
  onStepClick: (step: WizardStep) => void;
  onSaveExit: () => void;
  onContinue: () => void;
  isSaving: boolean;
  isBusy: boolean;
  continueDisabled: boolean;
}

export function WizardHeader({
  step,
  maxStep,
  onStepClick,
  onSaveExit,
  onContinue,
  isSaving,
  isBusy,
  continueDisabled,
}: WizardHeaderProps) {
  const locked = step >= 7;

  return (
    <StepCard>
      <div className="flex flex-col gap-2">
        {/* Breadcrumb · title · actions */}
        <div className="border-b border-[#DDDDDE] px-3 py-2">
          <div className="flex flex-wrap items-center justify-between gap-4 p-3">
            <div className="flex min-w-0 flex-col gap-2">
              <nav className="flex items-center gap-1 text-[14px]">
                <Link href="/" className="font-medium text-[#475569] hover:text-[#2563EB]">
                  Dashboard
                </Link>
                <ChevronRight className="size-4 text-[#475569]" />
                <span className="font-bold text-[#2563EB]">New Property Analysis</span>
              </nav>
              <h1 className="text-[20px] font-semibold text-[#0F172A]">Analyze a New Property</h1>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onSaveExit}
                disabled={isSaving || locked}
                className="inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-[2px] border border-white bg-[#F8FAFC] px-8 py-4 text-[16px] font-medium text-[#64748B] transition hover:bg-[#F1F5F9] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving ? <Loader2 className="size-5 animate-spin" /> : <ReceiptText className="size-5" />}
                Save &amp; Exit
              </button>
              <PrimaryButton
                onClick={onContinue}
                disabled={continueDisabled || isBusy}
                leadingIcon={isBusy ? <Loader2 className="size-5 animate-spin" /> : undefined}
              >
                Continue
              </PrimaryButton>
            </div>
          </div>
        </div>

        {/* Stepper */}
        <div className="overflow-x-auto p-6">
          <ol className="grid min-w-[1040px] grid-cols-[repeat(7,minmax(0,1fr))_minmax(150px,1fr)] gap-3">
            {WIZARD_STEPS.map((label, index) => {
              const number = (index + 1) as WizardStep;
              const done = number < step;
              const current = number === step;
              const clickable = !locked && number < 7 && number <= maxStep && !current;
              return (
                <li key={label}>
                  <button
                    type="button"
                    onClick={() => onStepClick(number)}
                    disabled={!clickable}
                    aria-current={current ? "step" : undefined}
                    className={cn(
                      "flex w-full flex-col gap-4 text-left",
                      clickable ? "cursor-pointer" : "cursor-default",
                    )}
                  >
                    <span
                      className={cn(
                        "h-3 w-full rounded-[4px] border",
                        done && "border-[#16A34A] bg-[#16A34A]",
                        current && "border-[#2563EB] bg-[#2563EB]",
                        !done && !current && "border-dashed border-[#2563EB] bg-[#CBD5E1]",
                      )}
                    />
                    <span
                      className={cn(
                        "text-[14px]",
                        done && "font-bold text-[#16A34A]",
                        current && "font-bold text-[#2563EB]",
                        !done && !current && "font-medium text-[#64748B]",
                      )}
                    >
                      {number}. {label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </StepCard>
  );
}

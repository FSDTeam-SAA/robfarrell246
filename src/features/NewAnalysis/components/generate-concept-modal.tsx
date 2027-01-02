"use client";

import { useEffect, useState } from "react";
import { Coins, Loader2, Sparkles, Store, X, XCircle } from "lucide-react";

import type { CreditEstimates } from "@/features/Credit/types/credit.types";
import { formatCreditRange } from "@/lib/format";
import { CONCEPT_CATALOG } from "../api/analysis.options";
import { PrimaryButton, SelectInput } from "./wizard-ui";

/** Picks one more concept to score and price; used on the results page and in the project workspace. */
export function GenerateConceptModal({
  open,
  onClose,
  onSubmit,
  isSubmitting,
  creditBalance,
  estimates,
  existing,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (conceptId: string) => Promise<unknown>;
  isSubmitting: boolean;
  creditBalance: number;
  estimates?: CreditEstimates;
  existing: string[];
}) {
  const options = CONCEPT_CATALOG.filter((c) => !existing.includes(c.value));
  const [conceptId, setConceptId] = useState("");

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !isSubmitting && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, isSubmitting, onClose]);

  if (!open) return null;
  const selected = conceptId || options[0]?.value || "";

  const submit = async () => {
    if (!selected) return;
    try {
      await onSubmit(selected);
      setConceptId("");
      onClose();
    } catch {
      // toast already shown by the mutation
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-[#0F172A]/30 backdrop-blur-[8px]" onClick={() => !isSubmitting && onClose()} />
      <div className="relative z-10 w-full max-w-[628px] overflow-hidden rounded-[4px] bg-white">
        <div className="flex items-center gap-2 border-b border-[#DDDDDE] p-6">
          <Store className="size-6 text-[#0F172A]" />
          <h3 className="flex-1 text-[20px] font-semibold text-[#0F172A]">Generate Another Concept</h3>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close"
            className="rounded p-1 text-[#475569] hover:bg-[#F1F5F9]"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="flex flex-col gap-4 p-6">
          <p className="text-[14px] text-[#475569]">
            Run an additional AI spatial transformation and financial model for this space under a different tenant
            archetype.
          </p>
          <label className="flex flex-col gap-2">
            <span className="text-[16px] text-[#0F172A]">Target Concept Category</span>
            <SelectInput value={selected} onChange={setConceptId} options={options} />
          </label>
          <div className="flex items-center justify-between gap-4 rounded-[4px] bg-[#FFFBEB] px-4 py-3 text-[14px]">
            <span className="flex items-center gap-2 text-[#475569]">
              <Coins className="size-5 text-[#F59E0B]" />
              Estimated Cost:{" "}
              <span className="font-bold text-[#F59E0B]">{formatCreditRange(estimates?.concept)}</span>
            </span>
            <span className="text-[#475569]">
              Your Balance: <span className="font-bold text-[#2563EB]">{creditBalance}</span>
            </span>
          </div>
        </div>

        <div className="flex gap-4 border-t border-[#DDDDDE] p-6">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="inline-flex flex-1 items-center justify-center gap-2.5 rounded-[2px] bg-[#F1F5F9] px-8 py-4 text-[16px] font-medium text-[#475569] hover:bg-[#E2E8F0] disabled:opacity-60"
          >
            <XCircle className="size-5" />
            Cancel
          </button>
          <PrimaryButton
            onClick={submit}
            disabled={isSubmitting || !selected || creditBalance < (estimates?.concept.required ?? 1)}
            icon={null}
            className="flex-1"
            leadingIcon={isSubmitting ? <Loader2 className="size-5 animate-spin" /> : <Sparkles className="size-5" />}
          >
            {isSubmitting ? "Synthesizing..." : "Synthesize Concept"}
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}

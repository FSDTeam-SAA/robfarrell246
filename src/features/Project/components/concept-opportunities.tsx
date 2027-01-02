import { Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";
import { isOutOfScoreOrder, ORDER_NOTE } from "../api/concept-order";
import type { WorkspaceConcept } from "../api/workspace.mappers";
import { ActionButton } from "./detail/analysis-ui";

export function ConceptOpportunities({
  concepts,
  activeId,
  onSelect,
  onGenerate,
}: {
  concepts: WorkspaceConcept[];
  activeId: string;
  onSelect: (conceptId: string) => void;
  /** Opens "Generate Another Concept"; left out where no concept can be added. */
  onGenerate?: () => void;
}) {
  const active = concepts.find((concept) => concept.conceptId === activeId);
  return (
    <section className="rounded-[8px] border border-[#CBD5E1] bg-[#E2E8F0] p-4 print:hidden">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-4 text-[14px] font-semibold text-[#0F172A]">
          <Sparkles className="size-6" aria-hidden="true" />
          AI Evaluated Tenant Opportunities ({concepts.length} {concepts.length === 1 ? "Concept" : "Concepts"} Ranked)
        </h3>
        <div className="flex flex-wrap items-center gap-4">
          {active && <p className="text-[14px] font-medium text-[#2563EB]">Active: Concept #{active.rank}</p>}
          {onGenerate && (
            <ActionButton tone="primary" onClick={onGenerate}>
              <Sparkles className="size-5" aria-hidden="true" /> Generate Another Concept
            </ActionButton>
          )}
        </div>
      </div>

      {isOutOfScoreOrder(concepts.map((concept) => concept.fitScore)) && (
        <p className="mt-2 text-[14px] text-[#475569]">{ORDER_NOTE}</p>
      )}

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {concepts.map((concept) => {
          const selected = concept.conceptId === activeId;
          return (
            <button
              key={concept.conceptId}
              type="button"
              aria-pressed={selected}
              onClick={() => onSelect(concept.conceptId)}
              className={cn(
                "flex cursor-pointer items-center justify-between gap-4 rounded-[8px] border-2 px-3.5 py-3 text-left transition",
                selected ? "border-[#2563EB] bg-white" : "border-[#F1F5F9] bg-[#F1F5F9] hover:border-[#CBD5E1]",
              )}
            >
              <span className="flex min-w-0 flex-col gap-1.5">
                <span className="flex items-center gap-2 text-[14px] text-[#475569]">
                  <span
                    className={cn(
                      "rounded-[6px] px-2 py-0.5 text-[12px] font-bold",
                      concept.rank === 1 ? "bg-[#F0FDF4] text-[#16A34A]" : "bg-[#EFF6FF] text-[#2563EB]",
                    )}
                  >
                    #{concept.rank} Match
                  </span>
                  {concept.category}
                </span>
                <span className="truncate text-[18px] font-bold leading-tight text-[#0F172A] 2xl:text-[20px]">
                  {concept.name}
                </span>
              </span>
              <span className="flex shrink-0 flex-col items-end gap-1.5">
                <span className="text-[18px] font-bold leading-tight text-[#16A34A]">{concept.fitScore ?? "—"} / 100</span>
                <span className="text-[14px] text-[#475569]">Fit Score</span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

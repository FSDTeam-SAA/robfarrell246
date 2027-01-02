import { fitFactors, type Workspace, type WorkspaceConcept } from "../../../api/workspace.mappers";
import { AnalysisCard, AnalysisCardHeader, HeaderTotal } from "../analysis-ui";

export function FitScoreTab({ workspace, concept }: { workspace: Workspace; concept: WorkspaceConcept }) {
  const factors = fitFactors(concept.fit);
  return (
    <AnalysisCard>
      <AnalysisCardHeader
        title="Structured Fit Score Multi-Factor Breakdown"
        description={
          factors.length
            ? `${concept.name}, scored on ${factors.length} weighted spatial, financial, and trade-area factors.`
            : `${concept.name} has no factor breakdown in this analysis.`
        }
      >
        <HeaderTotal label="Composite Score:" value={`${concept.fitScore ?? "—"} / 100`} tone="text-[#16A34A]" />
      </AnalysisCardHeader>

      <div className="flex flex-col gap-8 p-5">
        {factors.length > 0 && (
          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {factors.map((factor) => (
              <li key={factor.key} className="flex flex-col gap-4 rounded-[8px] bg-[#F1F5F9] p-4">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-[16px] font-bold text-[#0F172A]">
                    {factor.label}
                    {factor.weight !== null && ` (${factor.weight}% Weight)`}
                  </h4>
                  <span
                    className={`whitespace-nowrap text-[14px] font-semibold ${factor.score === null ? "text-[#64748B]" : "text-[#16A34A]"}`}
                  >
                    {factor.score === null ? "Not available" : `${factor.score}/100`}
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={factor.score ?? undefined}
                  aria-valuetext={factor.score === null ? "Not available" : undefined}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={factor.label}
                  className="h-4 w-full rounded-full bg-[#E2E8F0]"
                >
                  <div className="h-4 rounded-full bg-[#16A34A]" style={{ width: `${factor.score ?? 0}%` }} />
                </div>
                <p className="text-[14px] text-[#475569]">{factor.note}</p>
              </li>
            ))}
          </ul>
        )}

        <div className="flex flex-col gap-3 rounded-[8px] bg-[#F1F5F9] p-5">
          <h4 className="text-[20px] font-bold text-[#0F172A]">Transparent Algorithmic Scoring</h4>
          <p className="text-[14px] leading-relaxed text-[#64748B]">
            AI writes the explanations, but the score itself comes from fixed formulas over the property form, Census data
            and nearby businesses. An answer left blank counts as 50 out of 100 in its factor.
          </p>
          {workspace.narrative.fit && concept.rank === 1 && (
            <p className="text-[14px] leading-relaxed text-[#475569]">{workspace.narrative.fit}</p>
          )}
          {!!concept.fit?.reasons?.length && (
            <ul className="list-disc space-y-1 pl-5 text-[14px] text-[#475569]">
              {concept.fit.reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </AnalysisCard>
  );
}

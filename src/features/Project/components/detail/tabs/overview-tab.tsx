"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, CircleHelp, ImageIcon, Minimize2, Settings2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { budgetOf, formatTi, perSqft, type SystemTone, type Workspace, type WorkspaceConcept } from "../../../api/workspace.mappers";
import { AnalysisCard, AnalysisCardHeader, StatusBadge } from "../analysis-ui";
import { ImagePreview } from "../image-preview";

const toneStyles: Record<SystemTone, { box: string; text: string; Icon: typeof CheckCircle2 }> = {
  success: { box: "bg-[#F0FDF4]", text: "text-[#16A34A]", Icon: CheckCircle2 },
  brand: { box: "bg-[#EFF6FF]", text: "text-[#2563EB]", Icon: Settings2 },
  warning: { box: "bg-[#FFFBEB]", text: "text-[#D97706]", Icon: AlertTriangle },
  neutral: { box: "bg-[#F8FAFC]", text: "text-[#475569]", Icon: CircleHelp },
};

export function OverviewTab({ workspace, concept }: { workspace: Workspace; concept: WorkspaceConcept }) {
  const [preview, setPreview] = useState(false);
  const budget = budgetOf(concept, workspace);
  const rendering = concept.visualizations[0]?.images[0]?.url ?? null;
  const image = rendering ?? workspace.mainPhoto;
  const { sqft, lease, narrative, market } = workspace;

  const stats = [
    { label: "Fit Score", value: concept.fitScore !== null ? `${concept.fitScore} / 100` : "—", tone: "text-[#16A34A]" },
    {
      label: "Est. CapEx / SF",
      value: budget && sqft ? perSqft(budget.gross.expected, sqft)! : "Not estimated",
      tone: "text-[#0F172A]",
    },
    { label: "Landlord TI", value: formatTi(lease) ?? "Not set", tone: "text-[#2563EB]" },
    { label: "Payback ROI", value: "Not connected", tone: "text-[#94A3B8]" },
  ];

  return (
    <div className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,41%)]">
      <div className="flex min-w-0 flex-col gap-5">
        <AnalysisCard>
          <div className="border-b border-[#DDDDDE] p-5">
            <div className="flex flex-wrap items-center gap-4">
              <StatusBadge tone="success">
                ★ #{concept.rank} Recommended Archetype
                {concept.fitScore !== null && ` (${concept.fitScore}/100 Fit)`}
              </StatusBadge>
              <span className="text-[14px] font-medium text-[#475569]">{concept.category}</span>
            </div>
            <h3 className="mt-4 text-[20px] font-bold text-[#0F172A]">{concept.name}</h3>
            <p className="mt-2 text-[16px] leading-snug text-[#475569]">
              {concept.rationale ?? narrative.executiveSummary ?? "No summary was written for this concept."}
            </p>
          </div>

          <div className="flex flex-col gap-3 p-5">
            <div className="rounded-[8px] bg-[#F1F5F9] p-3">
              <p className="text-[16px] font-semibold text-[#2563EB]">Target Demographic Alignment:</p>
              <p className="mt-2 text-[14px] leading-snug text-[#475569]">
                {narrative.market ?? market?.summary ?? "The analysis returned no demographic summary."}
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-3 text-center lg:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label} className="flex flex-col gap-2 rounded-[8px] bg-[#F1F5F9] p-3">
                  <dt className="text-[14px] text-[#475569]">{stat.label}</dt>
                  <dd className={cn("text-[16px] font-semibold", stat.tone)}>{stat.value}</dd>
                </div>
              ))}
            </dl>

            <div className="h-px w-full bg-[#CBD5E1]" />

            <div className="flex flex-wrap items-center justify-between gap-2 text-[14px] text-[#475569]">
              <p>
                Timeline to Opening: <b>{workspace.openingTimeline ?? "Not set"}</b>
              </p>
              <p>
                Report Status: <b>{workspace.partial ? "Partly ready" : "Ready"}</b>
              </p>
            </div>
          </div>
        </AnalysisCard>

        {workspace.instructionsReply && (
          <AnalysisCard>
            <AnalysisCardHeader
              title="Reply to Your Preferences & AI Instructions"
              description="Only you see this. It is not part of the report or a shared link."
            />
            <p className="p-5 text-[14px] leading-relaxed text-[#475569]">{workspace.instructionsReply}</p>
          </AnalysisCard>
        )}

        <AnalysisCard>
          <AnalysisCardHeader title="Physical Infrastructure & MEP Feasibility Audit" />
          <div className="grid grid-cols-1 gap-3 p-5 md:grid-cols-2 2xl:grid-cols-3">
            {workspace.audits.map((audit) => {
              const { box, text, Icon } = toneStyles[audit.tone];
              const headline = audit.facts.find(([label]) => /service|units|sprinklers/i.test(label))?.[1];
              return (
                <div key={audit.key} className={cn("flex flex-col gap-3 rounded-[8px] border border-[#CBD5E1] p-4", box)}>
                  <p className={cn("flex items-start gap-2 border-b border-[#CBD5E1] pb-2 text-[14px] font-medium", text)}>
                    <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    {audit.label}: {headline ?? audit.status}
                  </p>
                  <p className="text-[12px] leading-snug text-[#475569]">
                    {audit.condition
                      ? `${audit.condition}. ${audit.description ?? ""}`
                      : "This system was not described in the property form."}
                  </p>
                </div>
              );
            })}
          </div>
        </AnalysisCard>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <InsightCard
            title="Core Conversion Strengths"
            titleClass="text-[#16A34A]"
            items={concept.fit?.strengths?.length ? concept.fit.strengths : (concept.fit?.reasons ?? [])}
            icon={<CheckCircle2 className="size-4 text-[#16A34A]" aria-hidden="true" />}
          />
          <InsightCard
            title="Identified Commercial Risks & Mitigations"
            titleClass="text-[#F59E0B]"
            items={[...(concept.fit?.risks ?? []), ...(concept.fit?.weaknesses ?? [])]}
            icon={<AlertTriangle className="size-4 text-[#F59E0B]" aria-hidden="true" />}
          />
        </div>
      </div>

      <div className="relative min-h-[360px] overflow-hidden border border-[#CBD5E1] bg-[#E2E8F0] xl:min-h-0">
        {image ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image}
              alt={rendering ? `AI rendering of ${concept.name}` : `Photo of ${workspace.name}`}
              className="absolute inset-0 size-full object-contain"
            />
            <button
              type="button"
              onClick={() => setPreview(true)}
              className="absolute left-4 top-4 inline-flex h-[56px] cursor-pointer items-center gap-2.5 rounded-[2px] border border-white bg-[#0F172A]/30 px-8 text-[16px] font-medium text-white backdrop-blur-sm transition hover:bg-[#0F172A]/50"
            >
              <Minimize2 className="size-6" aria-hidden="true" />
              Full Preview
            </button>
            <span className="absolute bottom-4 left-4 rounded-[6px] bg-[#0F172A]/70 px-3 py-1.5 text-[12px] font-medium text-white">
              {rendering ? "AI rendering" : "Current photo, no AI rendering yet"}
            </span>
          </>
        ) : (
          <div className="flex size-full min-h-[360px] flex-col items-center justify-center gap-2 p-6 text-center text-[14px] text-[#475569]">
            <ImageIcon className="size-10 text-[#94A3B8]" aria-hidden="true" />
            No photo was uploaded for this property.
          </div>
        )}
      </div>
      <ImagePreview src={preview ? image : null} alt={concept.name} onClose={() => setPreview(false)} />
    </div>
  );
}

function InsightCard({
  title,
  titleClass,
  items,
  icon,
}: {
  title: string;
  titleClass: string;
  items: string[];
  icon: React.ReactNode;
}) {
  return (
    <AnalysisCard className="rounded-[8px] p-4">
      <h4 className={cn("border-b border-[#CBD5E1] pb-2 text-[16px] font-semibold", titleClass)}>{title}</h4>
      {items.length ? (
        <ul className="mt-4 flex flex-col gap-4">
          {items.map((item) => {
            // "Grease trap: saves ..." reads with a bold lead, like the design.
            const [, lead, rest] = item.match(/^([^:.]{3,60}:)\s+(.+)$/) ?? [];
            return (
              <li key={item} className="flex items-start gap-1.5">
                <span className="mt-0.5 shrink-0">{icon}</span>
                <p className="text-[14px] leading-snug text-[#475569]">
                  {lead ? (
                    <>
                      <b className="font-semibold">{lead}</b> {rest}
                    </>
                  ) : (
                    item
                  )}
                </p>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-4 text-[14px] text-[#64748B]">The analysis listed none for this concept.</p>
      )}
    </AnalysisCard>
  );
}

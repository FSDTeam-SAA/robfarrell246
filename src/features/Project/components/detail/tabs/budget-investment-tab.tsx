import { TriangleAlert } from "lucide-react";

import { DataNotConnected } from "@/components/shared/data-not-connected";
import { formatUsd } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ProjectActions } from "../../../hooks/use-project-detail";
import { budgetOf, formatTi, perSqft, type Workspace, type WorkspaceConcept } from "../../../api/workspace.mappers";
import { AnalysisCard, AnalysisCardHeader, DataGrid, HeaderTotal, StatusBadge } from "../analysis-ui";
import { EstimatePrompt } from "../estimate-prompt";

const sourceStyles = {
  brand: { box: "border-[#3B82F6] bg-[#EFF6FF]", title: "text-[#2563EB]", badge: "bg-[#2563EB]/10 text-[#2563EB]" },
  success: { box: "border-[#16A34A] bg-[#F0FDF4]", title: "text-[#15803D]", badge: "bg-[#16A34A]/10 text-[#16A34A]" },
  warning: { box: "border-[#F59E0B] bg-[#FFFBEB]", title: "text-[#D97706]", badge: "bg-[#D97706]/10 text-[#D97706]" },
} as const;

export const BUDGET_DISCLAIMER =
  "* Disclaimer: Conceptual feasibility estimates provided for underwriting and spatial planning purposes. Final costs subject to contractor bids and stamped engineering plans.";

export function BudgetInvestmentTab({
  workspace,
  concept,
  actions,
}: {
  workspace: Workspace;
  concept: WorkspaceConcept;
  actions?: ProjectActions;
}) {
  const budget = budgetOf(concept, workspace);
  const { sqft, lease } = workspace;
  const sf = sqft ? `${sqft.toLocaleString("en-US")} SF ` : "";
  const description = `Build-out cost range for a ${sf}${concept.name} conversion${workspace.city ? ` in ${workspace.city}` : ""}.`;

  if (!budget) {
    return (
      <AnalysisCard>
        <AnalysisCardHeader title="CapEx Build-Out Model" description={description} />
        <div className="p-5">
          <EstimatePrompt
            text={`The analysis prices its top concept only. ${concept.name} has no cost estimate yet.`}
            action="Estimate Cost"
            busyLabel="Estimating..."
            onClick={actions && (() => actions.estimateCost(concept.conceptId))}
            isBusy={actions?.isEstimating}
          />
        </div>
      </AnalysisCard>
    );
  }

  const { gross, credits, creditParts, net, conditionMultiplier } = budget;
  const sources = [
    {
      title: "1. User Provided",
      badge: "Property Form",
      value: sqft ? `${sqft.toLocaleString("en-US")} SF` : "—",
      text: [
        workspace.condition && `${workspace.condition} condition`,
        formatTi(lease) && `TI ${formatTi(lease)}`,
        lease.landlordWork && `${formatUsd(lease.landlordWork)} landlord work`,
      ]
        .filter(Boolean)
        .join(", "),
      tone: "brand",
    },
    {
      title: "2. Concept Cost Profile",
      badge: "Cost Model",
      value: sqft ? `${perSqft(gross.low, sqft)} - ${perSqft(gross.high, sqft)}` : "—",
      text: "Typical build-out cost of this concept, after the condition multiplier.",
      tone: "success",
    },
    {
      title: "3. Estimated / Assumed",
      badge: "Multiplier",
      value: conditionMultiplier ? `${conditionMultiplier}x` : "—",
      text: "Condition multiplier. Unverified systems still need a contractor walkthrough.",
      tone: "warning",
    },
  ] as const;

  const estimates = [
    { label: "Low Estimate", value: gross.low },
    { label: "Expected Baseline (midpoint)", value: gross.expected },
    { label: "High Estimate", value: gross.high },
  ];

  return (
    <AnalysisCard>
      <AnalysisCardHeader title="CapEx Build-Out Model" description={description}>
        <HeaderTotal label="Expected Total:" value={formatUsd(gross.expected)} />
      </AnalysisCardHeader>

      <div className="flex flex-col gap-5 p-5">
        <div role="note" className="flex flex-col gap-3 rounded-[8px] border border-[#F59E0B] bg-[#FFFBEB] p-4">
          <p className="flex items-center gap-2 text-[16px] font-semibold text-[#F59E0B]">
            <TriangleAlert className="size-5 shrink-0" aria-hidden />
            FEASIBILITY BUDGET MODEL — NOT A VERIFIED CONTRACTOR QUOTE
          </p>
          <p className="text-[14px] leading-snug text-[#64748B]">
            This budget is a conceptual model made from the property form and cost benchmarks. It gives early guidance for
            underwriting and lease negotiation, and must be checked by contractor walkthroughs, structural surveys and
            stamped MEP plans before a lease is signed.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {sources.map((source) => {
            const style = sourceStyles[source.tone];
            return (
              <article key={source.title} className={cn("flex flex-col gap-3 rounded-[8px] border p-4", style.box)}>
                <div className="flex items-center justify-between gap-2">
                  <h4 className={cn("text-[16px] font-medium", style.title)}>{source.title}</h4>
                  <span className={cn("whitespace-nowrap rounded-[6px] px-2 py-0.5 text-[12px] font-medium", style.badge)}>
                    {source.badge}
                  </span>
                </div>
                <p className="text-[24px] font-bold leading-tight text-[#0F172A]">{source.value}</p>
                <p className="text-[16px] leading-snug text-[#475569]">{source.text}</p>
              </article>
            );
          })}
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {estimates.map((item) => (
            <div key={item.label} className="flex flex-col gap-3 rounded-[8px] border border-[#CBD5E1] bg-white/80 p-4">
              <p className="text-[16px] text-[#475569]">
                {item.label}
                {sqft && ` (${perSqft(item.value, sqft)})`}
              </p>
              <p className="text-[24px] font-bold leading-tight text-[#0F172A]">{formatUsd(item.value)}</p>
            </div>
          ))}
        </div>

        <DataGrid
          head={["Cost Category", "Data Source", "Low", "Expected", "High", "Scope & Notes"]}
          minWidth={960}
          align={["left", "center", "center", "center", "center", "left"]}
        >
          <tr>
            <td className="text-[#0F172A]">Total Build-Out</td>
            <td className="text-center">
              <StatusBadge tone="warning">Estimated / Assumed</StatusBadge>
            </td>
            <td className="text-center text-[#64748B]">{formatUsd(gross.low)}</td>
            <td className="text-center text-black">{formatUsd(gross.expected)}</td>
            <td className="text-center text-[#64748B]">{formatUsd(gross.high)}</td>
            <td className="text-[#64748B]">{budget.drivers.slice(0, 2).join("; ") || "Concept cost profile"}</td>
          </tr>
          <tr>
            <td className="text-[#0F172A]">Landlord TI &amp; Work Credits</td>
            <td className="text-center">
              <StatusBadge tone="info">User Provided</StatusBadge>
            </td>
            {[0, 1, 2].map((column) => (
              <td key={column} className={cn("text-center", column === 1 ? "text-black" : "text-[#64748B]")}>
                -{formatUsd(credits)}
              </td>
            ))}
            <td className="text-[#64748B]">From the lease terms in the property form</td>
          </tr>
          <tr>
            <td colSpan={6}>
              <DataNotConnected>
                The line-by-line budget (demolition, framing, HVAC, plumbing, permits and so on) needs a contractor cost
                database.
              </DataNotConnected>
            </td>
          </tr>
        </DataGrid>

        <section className="flex flex-col gap-4 rounded-[8px] bg-[#F1F5F9] p-4">
          <h4 className="text-[20px] font-bold text-[#0F172A]">Net Tenant Out-of-Pocket Investment Summary</h4>
          <NetSummary workspace={workspace} gross={gross.expected} credits={credits} parts={creditParts} net={net.expected} />
        </section>

        {workspace.narrative.cost && concept.rank === 1 && (
          <p className="text-[14px] leading-relaxed text-[#475569]">{workspace.narrative.cost}</p>
        )}
        <p className="mx-auto max-w-[920px] text-center text-[16px] text-[#64748B]">{BUDGET_DISCLAIMER}</p>
      </div>
    </AnalysisCard>
  );
}

function NetSummary({
  workspace: { sqft, lease },
  gross,
  credits,
  parts,
  net,
}: {
  workspace: Workspace;
  gross: number;
  credits: number;
  parts: { ti: number; landlordWork: number } | null;
  net: number;
}) {
  const sf = sqft?.toLocaleString("en-US");
  const lines = [
    { label: `Expected Construction Subtotal${sf ? ` (${sf} SF)` : ""}:`, value: formatUsd(gross) },
    ...(parts
      ? [
          { label: `Less: Landlord TI Allowance${lease.tiPsf ? ` (${formatTi(lease)} × ${sf} SF)` : ""}:`, value: `-${formatUsd(parts.ti)}` },
          { label: "Less: Landlord Lump-Sum Work Contribution:", value: `-${formatUsd(parts.landlordWork)}` },
        ]
      : [{ label: "Less: Landlord Credits:", value: `-${formatUsd(credits)}` }]),
  ];
  return (
    <dl className="flex flex-col gap-2 text-[16px] text-[#475569] md:text-[18px]">
      {lines.map((line) => (
        <div key={line.label} className="flex items-center justify-between gap-3">
          <dt>{line.label}</dt>
          <dd className="whitespace-nowrap">{line.value}</dd>
        </div>
      ))}
      <div className="flex items-center justify-between gap-3 border-t border-[#CBD5E1] pt-2 font-semibold">
        <dt>Net Estimated Tenant Investment:</dt>
        <dd className="whitespace-nowrap">{formatUsd(net)}</dd>
      </div>
    </dl>
  );
}

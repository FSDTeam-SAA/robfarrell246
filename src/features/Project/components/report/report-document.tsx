import Image from "next/image";
import type { ReactNode } from "react";
import {
  Building2,
  CheckCircle2,
  Clock,
  Compass,
  DollarSign,
  Droplets,
  Flame,
  MapPin,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  TriangleAlert,
  Wind,
  Zap,
} from "lucide-react";

import { DataNotConnected } from "@/components/shared/data-not-connected";
import { GoogleMap } from "@/components/shared/google-map";
import { formatDate, formatUsd } from "@/lib/format";
import { hasMapsKey } from "@/lib/google-maps";
import { cn } from "@/lib/utils";
import {
  budgetOf,
  countWithin,
  formatCompetitorCount,
  formatTi,
  fitFactors,
  formatDrive,
  formatMiles,
  milesToMeters,
  perSqft,
  type Budget,
  type SystemTone,
  type Workspace,
  type WorkspaceConcept,
} from "../../api/workspace.mappers";
import { StatusBadge, type BadgeTone } from "../detail/analysis-ui";
import { BUDGET_DISCLAIMER } from "../detail/tabs/budget-investment-tab";
import { Callout, PageTag, REPORT_PAGES, ReportPage, ReportTable, Sheet, SheetFrame, StatTile } from "./report-ui";

const MAP_RADIUS_MILES = 1;

const systemIcons: Record<string, { Icon: typeof Wind; box: string }> = {
  plumbing: { Icon: Droplets, box: "bg-[#CFFAFE] text-[#0E7490]" },
  hvac: { Icon: Wind, box: "bg-[#FFEDD5] text-[#EA580C]" },
  electrical: { Icon: Zap, box: "bg-[#DBEAFE] text-[#2563EB]" },
  fire_protection: { Icon: ShieldCheck, box: "bg-[#DCFCE7] text-[#16A34A]" },
  gas: { Icon: Flame, box: "bg-[#FEF3C7] text-[#D97706]" },
};
const toneBadge: Record<SystemTone, BadgeTone> = {
  success: "success",
  brand: "brand",
  warning: "warning",
  neutral: "neutral",
};

/** The usual order of work for a tenant build-out. No dates: none are known yet. */
const DELIVERY_STEPS = [
  { title: "Architectural & MEP Stamped Plan Production", bar: "bg-[#2563EB]", track: "bg-[#EFF6FF]" },
  { title: "Permit Submission, Plan Review & Contractor Bids", bar: "bg-[#F59E0B]", track: "bg-[#FFFBEB]" },
  { title: "Demolition & MEP Rough-in", bar: "bg-[#0E7490]", track: "bg-[#EFF6FF]" },
  { title: "Framing, Drywall & Architectural Finishes", bar: "bg-[#2563EB]", track: "bg-[#EFF6FF]" },
  { title: "Equipment Delivery & Setup", bar: "bg-[#2563EB]", track: "bg-[#EFF6FF]" },
  { title: "Final Inspections & Grand Opening", bar: "bg-[#16A34A]", track: "bg-[#F0FDF4]" },
];

const SIGNERS = ["Broker / Landlord Representative", "Architect / Contractor", "Tenant Representative"];

interface ReportDocumentProps {
  workspace: Workspace;
  concept: WorkspaceConcept;
  brand: boolean;
  watermark: boolean;
  /** One page number, or null for all pages. Printing always includes every page. */
  only?: number | null;
}

export function ReportDocument({ workspace, concept, brand, watermark, only = null }: ReportDocumentProps) {
  const { sqft, lease, narrative, market, competitors, audits, preparedBy } = workspace;
  const budget = budgetOf(concept, workspace);
  const rendering = concept.visualizations[0]?.images[0] ?? null;
  const before = rendering?.sourceUrl ?? workspace.mainPhoto;
  const hero = rendering?.url ?? workspace.mainPhoto;
  const documentId = `VBL-${workspace.analysis._id.slice(-8).toUpperCase()}`;
  const isTop = concept.rank === 1;
  const area = sqft ? `${sqft.toLocaleString("en-US")} RSF` : null;
  const frame = { brand, watermark };
  const factors = fitFactors(concept.fit);
  const nearby = competitors.slice(0, 8);
  const nearbyCount = countWithin(market, MAP_RADIUS_MILES);
  const strengths = concept.fit?.strengths?.length ? concept.fit.strengths : (concept.fit?.reasons ?? []);
  const risks = [
    ...(concept.fit?.risks ?? []).map((text) => ({ text, kind: "Risk" })),
    ...(concept.fit?.weaknesses ?? []).map((text) => ({ text, kind: "Weakness" })),
  ];

  return (
    <div className="flex flex-col gap-8 print:block">
      <ReportPage page={1} only={only}>
        <SheetFrame watermark={watermark}>
          <header className="flex flex-wrap items-center justify-between gap-3 border-b-4 border-black bg-[#F1F5F9] px-4 py-4">
            <p className="text-[16px] font-semibold text-[#2563EB]">COMMERCIAL REAL ESTATE INTELLIGENCE</p>
            {brand && (
              <Image
                src="/assets/images/rpt-preview-logo-wide.svg"
                alt="VisionBeforeLease"
                width={506}
                height={93}
                className="h-auto w-[240px] md:w-[420px] print:w-[300px]"
              />
            )}
            <PageTag>
              REF: {documentId}
              {workspace.version && ` • ${workspace.version.toUpperCase()}`}
            </PageTag>
          </header>

          <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 flex-col gap-3">
              <p className="inline-flex w-fit items-center gap-2 rounded-[8px] bg-[#F0FDF4] px-4 py-2.5 text-[14px] font-medium text-[#16A34A]">
                <Sparkles className="size-6" aria-hidden />
                AI Evaluated Tenant Opportunities ({workspace.concepts.length} Concepts Ranked)
              </p>
              <h2 className="text-[24px] font-bold leading-tight text-[#0F172A]">{workspace.name}</h2>
              <p className="flex items-center gap-2 text-[18px] text-[#0F172A] md:text-[20px]">
                <MapPin className="size-5 shrink-0 text-[#2563EB]" aria-hidden /> {workspace.address}
              </p>
            </div>
            {preparedBy.companyLogo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={preparedBy.companyLogo}
                alt={preparedBy.companyName ?? "Company logo"}
                className="max-h-[104px] max-w-[226px] shrink-0 object-contain"
              />
            ) : (
              preparedBy.companyName && (
                <p className="shrink-0 text-[24px] font-bold text-[#193480]">{preparedBy.companyName}</p>
              )
            )}
          </div>

          <div className="relative flex h-[400px] items-end overflow-hidden rounded-[4px] border border-[#CBD5E1] bg-[#334155] p-5 md:h-[560px] print:h-[380px]">
            {hero && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={hero} alt={concept.name} className="absolute inset-0 size-full object-cover" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/10" />
            <div className="relative flex w-full flex-wrap items-end justify-between gap-4 text-white">
              <div className="flex min-w-0 flex-col gap-3">
                <p className="text-[16px] font-semibold">Target Tenant Archetype Recommendation</p>
                <p className="text-[24px] font-bold leading-tight">{concept.name}</p>
                <p className="text-[18px]">{[area, workspace.condition, concept.category].filter(Boolean).join(" • ")}</p>
              </div>
              <div className="flex flex-col gap-3">
                <p className="text-[16px] font-semibold">Composite Feasibility</p>
                <p className="text-[24px] font-bold text-[#4ADE80]">{concept.fitScore ?? "—"}/100</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 print:grid-cols-4">
            <StatTile
              label="Total Fit Index"
              value={`${concept.fitScore ?? "—"} / 100`}
              note={`#${concept.rank} of ${workspace.concepts.length} concepts`}
              tone="text-[#16A34A]"
            />
            <MoneyTile
              label="Gross Construction CapEx"
              amount={budget?.gross.expected}
              note={budget && sqft ? `${perSqft(budget.gross.expected, sqft)} basis` : null}
            />
            <MoneyTile
              label="Landlord TI Offset"
              amount={budget?.credits}
              sign="-"
              note={lease.tiPsf !== null ? `${formatTi(lease)} TI${lease.landlordWork ? " + landlord work" : ""}` : "No TI allowance set"}
              tone="text-[#2563EB]"
              noteTone="text-[#16A34A]"
            />
            <MoneyTile
              label="Net Tenant Outlay"
              amount={budget?.net.expected}
              note={budget && sqft ? `${perSqft(budget.net.expected, sqft)} net` : null}
            />
          </div>

          <div className="flex flex-col justify-between gap-3 text-[16px] text-[#0F172A] md:flex-row md:text-[18px] print:flex-row">
            <div className="flex flex-col gap-2">
              {preparedBy.companyName && <p className="font-bold">PREPARED BY: {preparedBy.companyName}</p>}
              {workspace.spaceType && <p>Primary Asset Class: {workspace.spaceType}</p>}
            </div>
            <div className="flex flex-col gap-2">
              <p>
                Published: {formatDate(workspace.completedAt)} • Document ID: {documentId}
              </p>
              <p className="font-bold text-[#2563EB]">PAGE 1 OF {REPORT_PAGES.length} • CONFIDENTIAL</p>
            </div>
          </div>
        </SheetFrame>
      </ReportPage>

      <ReportPage page={2} only={only}>
        <Sheet
          section="Section 01 // Strategic Abstract"
          page={2}
          title="Executive Feasibility Summary & Investment Thesis"
          {...frame}
        >
          <div className="flex flex-col gap-4 text-[16px] leading-relaxed text-[#0F172A] md:text-[18px]">
            <p>
              This study covers <b>{workspace.name}</b> at <b>{workspace.address}</b>
              {area && (
                <>
                  , <b>{area}</b> of space
                </>
              )}
              {workspace.condition && ` in ${workspace.condition} condition`}. The recommended use is{" "}
              <b>{concept.name}</b>, with an overall fit score of <b>{concept.fitScore ?? "—"}/100</b>.
            </p>
            {narrative.executiveSummary && <p>{narrative.executiveSummary}</p>}
            {concept.rationale && <p>{concept.rationale}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 print:grid-cols-3">
            <Highlight icon={<TrendingUp className="size-6" />} title="Nearby Competition">
              {nearbyCount === null
                ? "The analysis returned no competition data."
                : `${formatCompetitorCount(nearbyCount, market?.competitorCountLimit)} similar ${nearbyCount === 1 ? "business" : "businesses"} found within ${MAP_RADIUS_MILES} mile of the property.`}
            </Highlight>
            <Highlight icon={<DollarSign className="size-6" />} title="Landlord Contribution">
              {budget?.credits
                ? `${formatUsd(budget.credits)} in landlord money covers ${Math.min(100, Math.round((budget.credits / budget.gross.expected) * 100))}% of the expected build-out cost.`
                : budget
                  ? "No landlord money is set in the lease terms."
                  : "No cost estimate has been made for this concept."}
            </Highlight>
            <Highlight icon={<Clock className="size-6" />} title="Target Opening">
              {workspace.openingTimeline
                ? `The target opening window is ${workspace.openingTimeline.toLowerCase()}. A payback period needs tenant sales data, which is not connected.`
                : "No opening window is set. A payback period needs tenant sales data, which is not connected."}
            </Highlight>
          </div>

          {strengths.length > 0 && (
            <Callout title="Core Strengths" titleClass="text-[#16A34A]">
              <ul className="list-disc space-y-1 pl-5">
                {strengths.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Callout>
          )}

          <ReportTable title="Risk Assessment Matrix" head={["Key Identified Risk", "Type"]} minWidth={480}>
            {risks.map((risk) => (
              <tr key={risk.text}>
                <td>{risk.text}</td>
                <td>
                  <StatusBadge tone={risk.kind === "Risk" ? "warning" : "brand"}>{risk.kind}</StatusBadge>
                </td>
              </tr>
            ))}
            {risks.length === 0 && <EmptyRow span={2}>The analysis listed no risks for this concept.</EmptyRow>}
          </ReportTable>
          {isTop && narrative.risks && <Body>{narrative.risks}</Body>}
        </Sheet>
      </ReportPage>

      <ReportPage page={3} only={only}>
        <Sheet
          section="Section 02 // Market Demographics"
          page={3}
          title="Trade Area Demographics & Foot Traffic Intelligence"
          {...frame}
        >
          <p className="text-[16px] text-[#0F172A] md:text-[18px]">
            U.S. Census American Community Survey{market?.acsYear ? ` (${market.acsYear})` : ""}, five-year estimates for
            the property&apos;s census tract and county.
          </p>
          <ReportTable head={["Demographic Indicator", "Census Tract", "County", "Tract vs. County"]}>
            {demographicRows(market).map((row) => (
              <tr key={row.label}>
                <td>{row.label}</td>
                <td>{row.tract}</td>
                <td>{row.county}</td>
                <td className="!text-[#2563EB]">{row.comparison}</td>
              </tr>
            ))}
          </ReportTable>

          <div className="flex flex-col gap-3">
            <h3 className="rounded-[8px] bg-[#F1F5F9] p-4 text-[16px] font-semibold text-[#0F172A]">
              Hourly Pedestrian Foot Traffic Profiling
            </h3>
            <DataNotConnected>Foot traffic by hour needs a mobile location data provider.</DataNotConnected>
            <div className="flex flex-wrap items-center justify-between gap-2 border-y border-[#DDDDDE] py-3 text-[14px] text-[#475569]">
              <p>
                Timeline to Opening: <b>{workspace.openingTimeline ?? "Not set"}</b>
              </p>
              <p>
                Report Status: <b>{workspace.partial ? "Partly ready" : "Ready"}</b>
              </p>
            </div>
          </div>

          {(narrative.market || market?.summary) && (
            <Callout icon={<Compass className="size-9 shrink-0" aria-hidden />} title="Trade Area Reading">
              {narrative.market ?? market?.summary}
            </Callout>
          )}
        </Sheet>
      </ReportPage>

      <ReportPage page={4} only={only}>
        <Sheet
          section="Section 03 // Competition & Trade Area Analysis"
          page={4}
          title="Competition & Trade Area Analysis"
          {...frame}
        >
          {hasMapsKey && market?.location && (
            <section className="flex flex-col gap-3 border border-[#CBD5E1] p-5 print:hidden">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-[20px] font-bold text-[#0F172A]">Exhibit 3A: Competition Map &amp; Primary Trade Ring</h3>
                <p className="text-[14px] text-[#475569]">{MAP_RADIUS_MILES} Mile Trade Perimeter</p>
              </div>
              <GoogleMap
                points={[
                  { id: "property", position: market.location, title: workspace.name, color: "#DC2626" },
                  ...competitors.flatMap((place) =>
                    place.location
                      ? [{ id: place.id, position: place.location, title: place.name, color: "#2563EB" }]
                      : [],
                  ),
                ]}
                circle={{ center: market.location, radiusMeters: milesToMeters(MAP_RADIUS_MILES) }}
                className="h-[420px] md:h-[620px]"
              />
            </section>
          )}
          <ReportTable
            title="Key Trade Area Operators & Competitive Proximity"
            head={["Operator Name", "Classification", "Distance", "Drive Time"]}
          >
            {nearby.map((place) => (
              <tr key={place.id}>
                <td>{place.name}</td>
                <td>
                  <StatusBadge tone="info">{place.typeLabel}</StatusBadge>
                </td>
                <td>{formatMiles(place.miles)}</td>
                <td>{formatDrive(place.durationSeconds)}</td>
              </tr>
            ))}
            {nearby.length === 0 && <EmptyRow span={4}>The analysis found no similar businesses nearby.</EmptyRow>}
          </ReportTable>
          {market && market.competitorCountsByRadius.length > 0 && (
            <Callout
              icon={<Sparkles className="size-6 shrink-0 text-[#2563EB]" aria-hidden />}
              title="Competitive Density"
              titleClass="text-[#2563EB]"
            >
              Similar businesses found:{" "}
              {market.competitorCountsByRadius.map((row) => `${formatCompetitorCount(row.count, market.competitorCountLimit)} within ${row.miles} mi`).join(", ")}. Source:
              Google Places.
            </Callout>
          )}
        </Sheet>

        <Sheet
          section="Section 04 // Spatial Architecture"
          page={4}
          title="Spatial Conversion Program & Photorealistic Concept"
          {...frame}
        >
          <div className="grid grid-cols-1 gap-4 border border-[#CBD5E1] p-5 lg:grid-cols-2 print:grid-cols-2">
            <Exhibit
              title="Exhibit 4A: Existing Condition"
              tag="Field Photo"
              src={before}
              caption={workspace.condition ? `Current condition: ${workspace.condition}.` : "Photo from the property form."}
              empty="No photo was uploaded."
            />
            <Exhibit
              title="Exhibit 4B: AI Spatial Concept"
              tag="AI Rendering"
              src={rendering?.url ?? null}
              caption={concept.visualizations[0]?.description ?? `AI rendering of ${concept.name}.`}
              empty="No rendering has been made for this concept."
              brand
            />
          </div>
          <ReportTable title="Space Programming Allocation" head={["Functional Zone", "Square Footage", "% of Gross"]}>
            {concept.spacePlan?.zones.map((zone) => (
              <tr key={zone.id}>
                <td>{zone.label}</td>
                <td>{Math.round(zone.sqft).toLocaleString("en-US")} SF</td>
                <td className="!text-[#2563EB]">{(zone.ratio * 100).toFixed(1)}%</td>
              </tr>
            ))}
            {!concept.spacePlan?.zones.length && (
              <EmptyRow span={3}>No space plan has been made for this concept.</EmptyRow>
            )}
          </ReportTable>
          {isTop && narrative.spacePlan && <Body>{narrative.spacePlan}</Body>}
        </Sheet>
      </ReportPage>

      <ReportPage page={5} only={only}>
        <Sheet
          section="Section 05 // MEP Engineering"
          page={5}
          title="Technical MEP & Infrastructure Feasibility Audit"
          {...frame}
        >
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3 print:grid-cols-2">
            {audits.map((audit) => {
              const { Icon, box } = systemIcons[audit.key] ?? systemIcons.plumbing;
              return (
                <div key={audit.key} className="flex break-inside-avoid flex-col gap-4 rounded-[4px] bg-[#F1F5F9] p-5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className={cn("rounded-[4px] p-2", box)}>
                        <Icon className="size-6" aria-hidden />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[16px] font-medium text-[#0F172A] md:text-[18px]">{audit.label}</p>
                        {audit.responsibility && (
                          <p className="text-[14px] text-[#475569]">{audit.responsibility} Scope</p>
                        )}
                      </div>
                    </div>
                    <StatusBadge tone={toneBadge[audit.tone]}>{audit.status}</StatusBadge>
                  </div>
                  <dl className="flex flex-col gap-2 text-[14px] leading-snug md:text-[16px]">
                    <AuditLine label="Condition" value={audit.condition ?? "Not described"} />
                    {audit.facts.map(([label, value]) => (
                      <AuditLine key={label} label={label} value={value} />
                    ))}
                  </dl>
                </div>
              );
            })}
          </div>

          <section className="flex flex-col gap-4 rounded-[8px] bg-[#F1F5F9] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[18px] font-semibold text-[#0F172A] md:text-[20px]">
                Utilities &amp; Infrastructure Assumptions &amp; Source Attribution
              </h3>
              <span className="text-[16px] font-medium text-[#2563EB]">Not inspected</span>
            </div>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 print:grid-cols-2">
              <Tier icon={<CheckCircle2 className="size-5" />} title="1. User-Provided Inputs" tone="text-[#16A34A]">
                {audits.map((audit) => (
                  <li key={audit.key}>
                    {audit.label}: <b className="font-medium text-[#0F172A]">{audit.condition ?? "Not described"}</b>
                  </li>
                ))}
              </Tier>
              <Tier icon={<Building2 className="size-5" />} title="2. Modeled Allowances" tone="text-[#D97706]">
                {budget?.conditionMultiplier && (
                  <li>The cost model applies a {budget.conditionMultiplier}x multiplier for the space condition.</li>
                )}
                <li>Unanswered building questions are treated as unknown in the fit score.</li>
                <li>A licensed MEP engineer should walk the space before a lease is signed.</li>
              </Tier>
            </div>
            <p className="flex items-start gap-2 rounded-[8px] border border-[#F59E0B]/50 bg-[#FFFBEB] p-4 text-[14px] font-semibold text-[#D97706] md:text-[16px]">
              <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
              Infrastructure conditions and costs are conceptual feasibility estimates and have not been independently
              inspected or verified.
            </p>
          </section>
        </Sheet>
      </ReportPage>

      <ReportPage page={6} only={only}>
        <Sheet
          section="Section 06 // CapEx Underwriting"
          page={6}
          title="Comprehensive CapEx Budget & Tenant Investment Model"
          {...frame}
        >
          {budget ? (
            <CapEx budget={budget} workspace={workspace} />
          ) : (
            <Body>No cost estimate has been made for {concept.name}.</Body>
          )}
          {isTop && narrative.cost && <Body>{narrative.cost}</Body>}
        </Sheet>
      </ReportPage>

      <ReportPage page={7} only={only}>
        <Sheet
          section="Section 07 // Pro Forma Economics"
          page={7}
          title="Pro Forma Lease Economics & Investment Return"
          {...frame}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 print:grid-cols-4">
            <StatTile
              label={`Base Rent${lease.leaseType ? ` (${lease.leaseType})` : ""}`}
              value={lease.rentLabel ?? "Not set"}
              note={lease.annualRent ? `${formatUsd(lease.annualRent)} / yr` : null}
              noteTone="text-[#16A34A]"
            />
            <StatTile label="CAM / NNN Expenses" value={null} />
            <StatTile label="Projected Annual Sales" value={null} />
            <StatTile label="Occupancy Cost Ratio" value={null} />
          </div>
          <DataNotConnected className="py-12">
            The five-year pro forma (sales, cost of goods, labor and net operating income) needs the tenant&apos;s sales
            figures.
          </DataNotConnected>
        </Sheet>
      </ReportPage>

      <ReportPage page={8} only={only}>
        <Sheet
          section="Section 08 // Delivery Roadmap"
          page={8}
          title="Permitting Roadmap, Regulatory Audit & Delivery Schedule"
          {...frame}
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 print:grid-cols-3">
            {[
              ["Zoning & Land Use", "Zoning data is not connected. Confirm the permitted use with the city."],
              ["City Building Permits", "Permit data is not connected. Ask the building department for review times."],
              ["Health & Licensing", "Licensing data is not connected. Check what this business type needs locally."],
            ].map(([title, text]) => (
              <div key={title} className="flex flex-col gap-2 rounded-[8px] bg-[#F1F5F9] p-5">
                <h3 className="text-[20px] font-bold text-[#0F172A]">{title}</h3>
                <p className="text-[14px] leading-snug text-[#475569]">{text}</p>
              </div>
            ))}
          </div>
          <section className="flex flex-col gap-5 border border-[#CBD5E1] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[20px] font-bold text-[#0F172A]">Critical Path Delivery Milestones</h3>
              <p className="text-[14px] text-[#475569]">
                Target opening: <b>{workspace.openingTimeline ?? "Not set"}</b>
              </p>
            </div>
            <ol className="flex flex-col gap-5">
              {DELIVERY_STEPS.map((step, index) => (
                <li
                  key={step.title}
                  className="flex break-inside-avoid flex-col gap-3 rounded-[8px] border-2 border-[#E2E8F0] p-4"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge tone="brand" className="font-bold">
                      Step {index + 1}
                    </StatusBadge>
                    <p className="min-w-0 flex-1 text-[16px] font-bold text-[#0F172A]">{step.title}</p>
                    <StatusBadge className="bg-[#CBD5E1] font-bold">Not scheduled</StatusBadge>
                  </div>
                  <div className={cn("h-4 w-full rounded-full", step.track)}>
                    {/* Position shows the order of the steps, not progress. */}
                    <div
                      className={cn("h-4 rounded-full", step.bar)}
                      style={{
                        width: `${100 / DELIVERY_STEPS.length}%`,
                        marginLeft: `${(index * 100) / DELIVERY_STEPS.length}%`,
                      }}
                    />
                  </div>
                </li>
              ))}
            </ol>
            <p className="text-[14px] text-[#475569]">Usual order of work. Dates come from your architect and contractor.</p>
          </section>
        </Sheet>
      </ReportPage>

      <ReportPage page={9} only={only}>
        <Sheet
          section="Section 09 // Certification & Signatures"
          page={9}
          title="Data Sources & Document Sign-off"
          {...frame}
        >
          <Callout title="Data Sources">
            <ul className="grid list-disc grid-cols-1 gap-3 pl-5 md:grid-cols-2 print:grid-cols-2">
              <li>
                <b>Demographics:</b> U.S. Census ACS{market?.acsYear ? ` ${market.acsYear}` : ""}, five-year estimates
              </li>
              <li>
                <b>Competition:</b> Google Places and Google Routes
              </li>
              <li>
                <b>Construction cost:</b> Concept cost profiles per square foot
              </li>
              <li>
                <b>Building conditions:</b> Property form, not inspected
              </li>
              {factors.length > 0 && (
                <li>
                  <b>Fit score:</b> {factors.map((factor) => `${factor.label} ${factor.score ?? "not available"}`).join(", ")}
                </li>
              )}
            </ul>
          </Callout>
          <Callout title="Confidential Commercial Real Estate Memorandum Disclaimer">
            This feasibility study, its AI renderings and its cost model are made for underwriting, spatial planning and
            marketing only. Final construction prices depend on contractor bids and stamped engineering documents.
            VisionBeforeLease does not warrant future tenant sales.
          </Callout>
          <section className="flex break-inside-avoid flex-col gap-12 border-t border-[#DDDDDE] pt-5">
            <h3 className="text-[20px] font-bold text-[#0F172A]">Executive Sign-off &amp; Committee Acceptance</h3>
            <div className="grid grid-cols-1 gap-10 pt-6 md:grid-cols-3 print:grid-cols-3">
              {SIGNERS.map((role, index) => (
                <div key={role} className="flex flex-col gap-2 text-[16px] text-[#475569]">
                  <div className="mb-2 h-px w-full max-w-[280px] bg-[#94A3B8]" />
                  <p className="font-bold text-[#0F172A]">
                    {index === 0 && preparedBy.companyName ? preparedBy.companyName : "Name:"}
                  </p>
                  <p className="italic">{role}</p>
                  <p className="text-[14px]">Date: ______________</p>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap justify-between gap-3 border-t border-[#DDDDDE] pt-5 text-[14px] font-medium text-[#475569]">
              <p>CONFIDENTIAL MEMORANDUM</p>
              <p>DOCUMENT ID: {documentId}</p>
              <p>
                PAGE {REPORT_PAGES.length} OF {REPORT_PAGES.length} • END OF DOSSIER
              </p>
            </div>
          </section>
        </Sheet>
      </ReportPage>
    </div>
  );
}

// ─── Parts ───

const Body = ({ children }: { children: ReactNode }) => (
  <p className="text-[16px] leading-relaxed text-[#475569]">{children}</p>
);

const EmptyRow = ({ span, children }: { span: number; children: ReactNode }) => (
  <tr>
    <td colSpan={span} className="!text-center !font-normal !text-[#475569]">
      {children}
    </td>
  </tr>
);

const MoneyTile = ({
  amount,
  sign = "",
  note,
  ...tile
}: {
  label: string;
  amount?: number;
  sign?: string;
  note?: string | null;
  tone?: string;
  noteTone?: string;
}) => (
  <StatTile
    {...tile}
    value={amount === undefined ? "Not estimated" : `${amount ? sign : ""}${formatUsd(amount)}`}
    note={note}
  />
);

const Highlight = ({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) => (
  <div className="flex break-inside-avoid flex-col gap-4 rounded-[8px] border border-[#CBD5E1] bg-[#F1F5F9] p-5">
    <span className="flex size-14 items-center justify-center rounded-[2px] border border-white bg-[#F0FDF4] text-[#16A34A]">
      {icon}
    </span>
    <h3 className="text-[20px] font-bold text-[#0F172A]">{title}</h3>
    <p className="text-[14px] leading-snug text-[#475569]">{children}</p>
  </div>
);

const AuditLine = ({ label, value }: { label: string; value: string }) => (
  <div className="flex gap-1.5">
    <dt className="shrink-0 font-medium text-[#0F172A]">{label}:</dt>
    <dd className="text-[#475569]">{value}</dd>
  </div>
);

const Tier = ({
  icon,
  title,
  tone,
  children,
}: {
  icon: ReactNode;
  title: string;
  tone: string;
  children: ReactNode;
}) => (
  <div className="flex flex-col gap-3 rounded-[4px] bg-[#F8FAFC] p-5">
    <h4 className={cn("flex items-center gap-2 text-[16px] font-medium md:text-[18px]", tone)}>
      {icon} {title}
    </h4>
    <ul className="flex list-['–_'] flex-col gap-2 pl-4 text-[14px] text-[#475569]">{children}</ul>
  </div>
);

const Exhibit = ({
  title,
  tag,
  src,
  caption,
  empty,
  brand,
}: {
  title: string;
  tag: string;
  src: string | null;
  caption: string;
  empty: string;
  brand?: boolean;
}) => (
  <figure
    className={cn(
      "flex break-inside-avoid flex-col gap-4 rounded-[12px] border border-[#CBD5E1] bg-[#F8FAFC] p-4",
      brand ? "text-[#2563EB]" : "text-[#475569]",
    )}
  >
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className={cn("text-[20px] font-bold", !brand && "text-[#0F172A]")}>{title}</h3>
      <span className="text-[14px]">{tag}</span>
    </div>
    {src ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={title} className="h-[260px] w-full rounded-[8px] object-cover md:h-[330px] print:h-[200px]" />
    ) : (
      <p className="flex h-[260px] items-center justify-center rounded-[8px] bg-[#E2E8F0] text-[14px] text-[#475569] print:h-[200px]">
        {empty}
      </p>
    )}
    {src && <figcaption className="line-clamp-4 text-[14px] leading-snug">{caption}</figcaption>}
  </figure>
);

function CapEx({ budget, workspace: { sqft, lease } }: { budget: Budget; workspace: Workspace }) {
  const { gross, credits, net, creditParts } = budget;
  return (
    <>
      <ReportTable head={["Cost Trade & Scope", "Source / Basis", "Low", "Expected", "High", "Cost / RSF"]} minWidth={820}>
        <tr>
          <td>
            Total Build-Out
            <span className="mt-1 block text-[12px] font-normal text-[#475569]">{budget.drivers[0]}</span>
          </td>
          <td>Concept cost profile</td>
          <td>{formatUsd(gross.low)}</td>
          <td>{formatUsd(gross.expected)}</td>
          <td>{formatUsd(gross.high)}</td>
          <td>{perSqft(gross.expected, sqft) ?? "—"}</td>
        </tr>
        <tr>
          <td>Landlord TI &amp; Work Credits</td>
          <td>Lease terms</td>
          <td>-{formatUsd(credits)}</td>
          <td>-{formatUsd(credits)}</td>
          <td>-{formatUsd(credits)}</td>
          <td>{perSqft(credits, sqft) ?? "—"}</td>
        </tr>
        <tr className="bg-[#F0FDF4]">
          <td className="!font-bold">NET TENANT INVESTMENT</td>
          <td />
          <td>{formatUsd(net.low)}</td>
          <td className="!font-bold !text-[#16A34A]">{formatUsd(net.expected)}</td>
          <td>{formatUsd(net.high)}</td>
          <td>{perSqft(net.expected, sqft) ?? "—"}</td>
        </tr>
      </ReportTable>
      <DataNotConnected>The cost of each trade needs a contractor cost database.</DataNotConnected>
      <section className="flex break-inside-avoid flex-col gap-4 rounded-[8px] bg-[#CBD5E1] p-5">
        <h3 className="text-[20px] font-semibold text-[#0F172A]">Capital Stack &amp; Tenant Equity Outlay Reconciliation</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 print:grid-cols-3">
          {[
            { label: "Gross Project Cost", value: formatUsd(gross.expected), note: "Middle of the cost range" },
            {
              label: "Landlord Credits & Allowance",
              value: `${credits ? "-" : ""}${formatUsd(credits)}`,
              note: creditParts
                ? `${formatUsd(creditParts.ti)} TI${lease.tiPsf !== null ? ` (${formatTi(lease)})` : ""} + ${formatUsd(creditParts.landlordWork)} landlord work`
                : "From the lease terms",
            },
            {
              label: "Net Tenant Out-of-Pocket Outlay",
              value: formatUsd(net.expected),
              note: sqft ? `${perSqft(net.expected, sqft)} net equity` : "",
            },
          ].map((item) => (
            <div key={item.label} className="flex flex-col gap-3 rounded-[4px] bg-[#F8FAFC] p-5">
              <p className="text-[16px] text-[#475569]">{item.label}</p>
              <p className="text-[20px] font-semibold text-[#0F172A]">{item.value}</p>
              <p className="text-[14px] text-[#475569]">{item.note}</p>
            </div>
          ))}
        </div>
      </section>
      <p className="text-center text-[14px] text-[#64748B]">{BUDGET_DISCLAIMER}</p>
    </>
  );
}

function demographicRows(market: Workspace["market"]) {
  const plain = (value: number) => value.toLocaleString("en-US");
  const read = (key: "totalPopulation" | "households" | "medianHouseholdIncome" | "medianAge") => ({
    tract: market?.tract[key] ?? null,
    county: market?.county[key] ?? null,
  });
  const row = (
    label: string,
    { tract, county }: { tract: number | null; county: number | null },
    format: (value: number) => string,
    compare: (tract: number, county: number) => string,
  ) => ({
    label,
    tract: tract === null ? "—" : format(tract),
    county: county === null ? "—" : format(county),
    comparison: tract !== null && county ? compare(tract, county) : "—",
  });
  const share = (tract: number, county: number) => `${((tract / county) * 100).toFixed(1)}% of county`;
  return [
    row("Total Resident Population", read("totalPopulation"), plain, share),
    row("Households", read("households"), plain, share),
    row("Median Household Income", read("medianHouseholdIncome"), formatUsd, (tract, county) => {
      const difference = Math.round((tract / county - 1) * 100);
      return difference ? `${Math.abs(difference)}% ${difference > 0 ? "above" : "below"} county` : "Same as county";
    }),
    row("Median Age", read("medianAge"), (value) => `${value} yrs`, (tract, county) => {
      const difference = Number((tract - county).toFixed(1));
      return difference ? `${Math.abs(difference)} yrs ${difference > 0 ? "older" : "younger"}` : "Same as county";
    }),
    { label: "Daytime Office Employees", tract: "—", county: "—", comparison: "Data not connected" },
  ];
}

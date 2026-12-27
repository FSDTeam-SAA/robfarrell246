"use client";

import { useState } from "react";

import { DataNotConnected } from "@/components/shared/data-not-connected";
import { formatUsd } from "@/lib/format";
import { countWithin, formatCompetitorCount, RADIUS_RINGS, ringMiles, type RadiusRing, type Workspace } from "../../../api/workspace.mappers";
import { AnalysisCard, AnalysisCardHeader, MetricCard, SegmentedControl } from "../analysis-ui";

const count = (value: number | null | undefined) => (value ? value.toLocaleString("en-US") : null);

/** The four figures Market and Competition both open with. */
export function DemographicKpis({ workspace }: { workspace: Workspace }) {
  const tract = workspace.market?.tract;
  const county = workspace.market?.county;
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard
        label="Total Population"
        value={count(tract?.totalPopulation)}
        note={county?.totalPopulation ? `Census tract • County ${count(county.totalPopulation)}` : "Census tract"}
      />
      <MetricCard
        label="Median Household Income"
        value={tract?.medianHouseholdIncome ? formatUsd(tract.medianHouseholdIncome) : null}
        note={
          county?.medianHouseholdIncome
            ? `Census tract • County ${formatUsd(county.medianHouseholdIncome)}`
            : "Census tract"
        }
        tone="brand"
      />
      <MetricCard label="Daytime Population" value={null} note="Needs a workforce data provider" />
      <MetricCard label="Annual Retail Expenditure" value={null} note="Needs a consumer spending provider" />
    </div>
  );
}

export function MarketDemographicsTab({ workspace }: { workspace: Workspace }) {
  const [ring, setRing] = useState<RadiusRing>("1 Mile");
  const { market, lease } = workspace;
  const miles = ringMiles(ring);
  const nearby = countWithin(market, miles);

  return (
    <AnalysisCard>
      <AnalysisCardHeader
        title="Trade Area Demographics & Consumer Demand"
        description={
          market
            ? `U.S. Census ACS${market.acsYear ? ` ${market.acsYear}` : ""} figures for the property's tract and county. The ring applies to nearby businesses.`
            : "This analysis returned no market data."
        }
      >
        <SegmentedControl label="Radius Ring:" options={RADIUS_RINGS} value={ring} onChange={setRing} />
      </AnalysisCardHeader>

      <div className="flex flex-col gap-6 p-5">
        <DemographicKpis workspace={workspace} />

        <div className="flex flex-col gap-4 rounded-[8px] border border-[#E2E8F0] bg-[#F1F5F9] p-4">
          <h4 className="text-[20px] font-bold text-[#0F172A]">
            Trade Area Consumer Spending Indices (National Baseline = 100)
          </h4>
          <DataNotConnected>Spending by category needs a consumer spending provider, for example Esri.</DataNotConnected>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <Fact
            label="Similar Businesses in Ring:"
            value={nearby !== null ? `${formatCompetitorCount(nearby, market?.competitorCountLimit)} within ${miles} mi` : "Not searched"}
            note={nearby !== null ? "Google Places, matched to the analyzed concepts" : "The search covers up to 3 miles"}
            tone="text-[#2563EB]"
          />
          <Fact
            label="Median Age:"
            value={market?.tract.medianAge ? `${market.tract.medianAge} yrs` : "—"}
            note={market?.county.medianAge ? `County median ${market.county.medianAge} yrs` : "Census tract"}
          />
          <Fact
            label="Households:"
            value={count(market?.tract.households) ?? "—"}
            note={market?.county.households ? `County total ${count(market.county.households)}` : "Census tract"}
          />
          <Fact label="Commercial Retail Vacancy:" value={null} note="Needs a commercial listings provider" />
          <Fact
            label="Average Submarket Asking Rent:"
            value={null}
            note={lease.rentLabel ? `This space asks ${lease.rentLabel}` : "Needs a commercial listings provider"}
          />
          <Fact label="Daily Traffic & Visibility:" value={null} note="Needs a traffic count provider" />
        </div>

        {(market?.summary || workspace.narrative.market) && (
          <p className="rounded-[8px] bg-[#F1F5F9] p-4 text-[14px] leading-relaxed text-[#475569]">
            {workspace.narrative.market ?? market?.summary}
          </p>
        )}
      </div>
    </AnalysisCard>
  );
}

function Fact({
  label,
  value,
  note,
  tone = "text-[#0F172A]",
}: {
  label: string;
  value: string | null;
  note: string;
  tone?: string;
}) {
  return (
    <div className="flex flex-col gap-4 rounded-[8px] border border-[#E2E8F0] bg-[#F8FAFC] p-4">
      <p className="text-[14px] text-[#475569]">{label}</p>
      <p className={`text-[20px] font-bold leading-tight ${value ? tone : "text-[#94A3B8]"}`}>
        {value ?? "Data not connected"}
      </p>
      <div className="h-px w-full bg-[#CBD5E1]" />
      <p className="text-[14px] text-[#475569]">{note}</p>
    </div>
  );
}

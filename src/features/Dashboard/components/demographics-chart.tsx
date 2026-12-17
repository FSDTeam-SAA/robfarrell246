"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { DataNotConnected } from "@/components/shared/data-not-connected";
import type { MarketDto, ProjectItem } from "@/features/Project/types/project.types";
import { formatUsd, isFiniteNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

const TABS = [
  { label: "Rent $/SF", missing: "Market rent history needs a lease-comps provider." },
  { label: "Foot Traffic", missing: "Foot traffic needs a mobile-location data provider." },
  { label: "Demand Index", missing: "A demand index needs a retail-demand data provider." },
];

export function MarketTrends({ market }: { market: { project: ProjectItem; data: MarketDto } | null }) {
  const [active, setActive] = useState(0);
  const tract = market?.data.tract;
  const facts = [
    { label: "Median income", value: tract?.medianHouseholdIncome, format: formatUsd },
    { label: "Population", value: tract?.totalPopulation, format: (n: number) => n.toLocaleString("en-US") },
    { label: "Median age", value: tract?.medianAge, format: (n: number) => n.toFixed(1) },
  ];

  return (
    <section className="flex flex-1 flex-col overflow-hidden rounded-[4px] border border-[#CBD5E1] bg-white/80">
      <header className="flex items-center justify-between gap-3 border-b border-[#DDDDDE] px-[22px] py-[14px]">
        <h3 className="text-[20px] font-semibold leading-[1.22] text-[#0F172A]">Market Trends</h3>
        {market?.data.acsYear && (
          <span className="rounded-[6px] bg-[#F0FDF4] px-3 py-1 text-[16px] leading-[1.22] text-[#16A34A]">
            ACS {market.data.acsYear}
          </span>
        )}
      </header>

      <div className="flex flex-1 flex-col gap-5 px-5 pb-5 pt-3">
        <div role="tablist" className="flex gap-1 rounded-[4px] border border-[#EFF6FF] bg-white p-1">
          {TABS.map((tab, index) => (
            <button
              key={tab.label}
              type="button"
              role="tab"
              aria-selected={index === active}
              onClick={() => setActive(index)}
              className={cn(
                "flex-1 rounded-[4px] px-2 py-1.5 text-[12px] leading-[1.22] transition cursor-pointer",
                index === active ? "bg-[#2563EB] text-white shadow-sm" : "text-[#475569] hover:text-[#2563EB]",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <DataNotConnected className="min-h-[170px] flex-1">{TABS[active].missing}</DataNotConnected>

        {market ? (
          <div>
            <p className="truncate text-[12px] text-[#64748B]">
              Census tract around {market.project.name}
            </p>
            <dl className="mt-2 grid grid-cols-3 gap-3">
              {facts.map((fact) => (
                <div key={fact.label} className="rounded-[4px] bg-[#F1F5F9] p-3">
                  <dt className="text-[12px] text-[#475569]">{fact.label}</dt>
                  <dd className="mt-1 text-[16px] font-bold text-[#0F172A]">
                    {isFiniteNumber(fact.value) ? fact.format(fact.value) : "—"}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ) : (
          <p className="text-center text-[14px] text-[#475569]">
            Area demographics appear here after your first analysis.
          </p>
        )}

        <Link
          href={market ? `/Project/${market.project.id}?tab=market-demographics` : "/Project"}
          className="flex items-center justify-center gap-2.5 rounded-[2px] bg-[#F1F5F9] px-8 py-3 text-[14px] font-medium text-[#0F172A] transition hover:bg-[#E2E8F0]"
        >
          View Full Demographics & Competitors
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

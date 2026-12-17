"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Search } from "lucide-react";

import { GoogleMap, type MapPoint } from "@/components/shared/google-map";
import { useSearchShortcut } from "@/hooks/use-search-shortcut";
import { hasMapsKey } from "@/lib/google-maps";
import {
  formatDrive,
  formatMiles,
  milesToMeters,
  RADIUS_RINGS,
  ringMiles,
  type RadiusRing,
  type Workspace,
} from "../../../api/workspace.mappers";
import { AnalysisCard, AnalysisCardHeader, DataGrid, SegmentedControl, StatusBadge } from "../analysis-ui";
import { DemographicKpis } from "./market-demographics-tab";

const VIEWS = ["Interactive Map", "List View"] as const;
const DRIVE_FILTERS = [
  { value: "0", label: "All Establishments" },
  { value: "3", label: "Within 3 min drive" },
  { value: "5", label: "Within 5 min drive" },
  { value: "10", label: "Within 10 min drive" },
];
const PROPERTY = "property";
const PIN_COLORS = ["#2563EB", "#F97316", "#16A34A", "#7C3AED", "#0E7490", "#D97706"];

export function CompetitionPoisTab({ workspace }: { workspace: Workspace }) {
  const [ring, setRing] = useState<RadiusRing>("3 Mile");
  const [view, setView] = useState<(typeof VIEWS)[number]>(hasMapsKey ? "Interactive Map" : "List View");
  const [drive, setDrive] = useState("0");
  const [type, setType] = useState("");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const searchRef = useSearchShortcut();
  const { competitors, market } = workspace;

  const types = useMemo(() => [...new Set(competitors.map((item) => item.typeLabel))].sort(), [competitors]);
  const term = query.trim().toLowerCase();
  const visible = competitors.filter(
    (item) =>
      (item.miles === null || item.miles <= ringMiles(ring)) &&
      (drive === "0" || (item.durationSeconds !== null && Math.round(item.durationSeconds / 60) <= Number(drive))) &&
      (!type || item.typeLabel === type) &&
      (!term || `${item.name} ${item.typeLabel}`.toLowerCase().includes(term)),
  );

  const points: MapPoint[] = [
    ...(market?.location
      ? [{ id: PROPERTY, position: market.location, title: workspace.name, color: "#DC2626" }]
      : []),
    ...visible.flatMap((item) =>
      item.location
        ? [
            {
              id: item.id,
              position: item.location,
              title: item.name,
              color: PIN_COLORS[types.indexOf(item.typeLabel) % PIN_COLORS.length],
            },
          ]
        : [],
    ),
  ];

  const popup = (id: string) => {
    const place = competitors.find((item) => item.id === id);
    return (
      <div className="flex flex-col gap-1 p-1 text-[14px] text-[#475569]">
        <p className="font-bold text-[#0F172A]">{place?.name ?? workspace.name}</p>
        {place ? (
          <>
            <p>{place.typeLabel}</p>
            <p>
              {formatMiles(place.miles)} away
              {place.durationSeconds !== null && ` • ${formatDrive(place.durationSeconds)} drive`}
            </p>
          </>
        ) : (
          <p>Selected Property</p>
        )}
      </div>
    );
  };

  return (
    <AnalysisCard>
      <AnalysisCardHeader
        title="Trade Area Competition & Synergies"
        description="Businesses near the property that match the analyzed concepts, from Google Places."
      >
        <div className="flex flex-wrap items-center gap-3">
          <FilterSelect label="Drive time" value={drive} onChange={setDrive} options={DRIVE_FILTERS} />
          <SegmentedControl options={VIEWS} value={view} onChange={setView} />
        </div>
      </AnalysisCardHeader>

      <div className="flex flex-col gap-6 p-5">
        <DemographicKpis workspace={workspace} />

        <div className="flex flex-col gap-5 rounded-[8px] border border-[#E2E8F0] bg-[#F1F5F9] p-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <SegmentedControl label="Radius Ring:" options={RADIUS_RINGS} value={ring} onChange={setRing} />

            <div className="flex flex-wrap items-center gap-4">
              <label className="flex h-9 w-full items-center gap-2 rounded-[6px] border border-[#E2E8F0] bg-white px-3 sm:w-[397px]">
                <Search className="size-5 shrink-0 text-[#808080]" aria-hidden="true" />
                <input
                  ref={searchRef}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search by business name or type..."
                  aria-label="Search competition"
                  className="min-w-0 flex-1 bg-transparent text-[12px] text-[#0F172A] outline-none placeholder:text-[#808080]"
                />
                <kbd className="rounded-[4px] border border-[#DDDDDE] bg-white px-2 py-0.5 text-[12px] text-[#808080]">
                  ⌘K
                </kbd>
              </label>
              <FilterSelect
                label="Business type"
                value={type}
                onChange={setType}
                options={[{ value: "", label: "All Types" }, ...types.map((item) => ({ value: item, label: item }))]}
              />
            </div>
          </div>

          {view === "Interactive Map" ? (
            <GoogleMap
              points={points}
              selectedId={selected}
              onSelect={setSelected}
              renderPopup={popup}
              circle={
                market?.location ? { center: market.location, radiusMeters: milesToMeters(ringMiles(ring)) } : null
              }
              className="h-[420px] md:h-[650px]"
            />
          ) : (
            <DataGrid head={["Business", "Type", "Distance", "Drive Time"]} minWidth={640}>
              {visible.map((item) => (
                <tr key={item.id}>
                  <td className="font-semibold text-[#0F172A]">{item.name}</td>
                  <td className="text-center">
                    <StatusBadge tone="info">{item.typeLabel}</StatusBadge>
                  </td>
                  <td className="text-center text-[#475569]">{formatMiles(item.miles)}</td>
                  <td className="text-center text-[#475569]">{formatDrive(item.durationSeconds)}</td>
                </tr>
              ))}
              {visible.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-center text-[#475569]">
                    {competitors.length ? "No businesses match these filters." : "The analysis found no similar businesses."}
                  </td>
                </tr>
              )}
            </DataGrid>
          )}
          <p className="text-[12px] text-[#64748B]">
            Showing {visible.length} of {competitors.length} businesses. Distances are straight-line; drive times cover the
            first results only.
          </p>
        </div>
      </div>
    </AnalysisCard>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <span className="relative inline-flex">
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-9 max-w-[220px] cursor-pointer appearance-none truncate rounded-[4px] border border-[#DDDDDE] bg-[#F3F4F8] pl-3 pr-9 text-[12px] font-medium text-[#252832] outline-none focus-visible:border-[#2563EB]"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2 top-1/2 size-4 -translate-y-1/2" aria-hidden="true" />
    </span>
  );
}

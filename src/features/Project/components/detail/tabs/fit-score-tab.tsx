"use client";

import { useState } from "react";

import {
  dataPoints,
  SOURCE_FILTERS,
  type DataPoint,
  type SourceFilter,
  type Workspace,
  type WorkspaceConcept,
} from "../../../api/workspace.mappers";
import { AnalysisCard, AnalysisCardHeader, DataGrid, HeaderTotal, SegmentedControl, StatusBadge, type BadgeTone } from "../analysis-ui";

const sourceTones: Record<DataPoint["category"], BadgeTone> = {
  "User Provided": "info",
  "External APIs": "success",
  "Modeled Assumptions": "warning",
};
const verificationTones: Record<DataPoint["category"], string> = {
  "User Provided": "#2563EB",
  "External APIs": "#16A34A",
  "Modeled Assumptions": "#D97706",
};

export function FitScoreTab({ workspace, concept }: { workspace: Workspace; concept: WorkspaceConcept }) {
  const [filter, setFilter] = useState<SourceFilter>("All Sources");
  const points = dataPoints(workspace, concept);
  const rows = filter === "All Sources" ? points : points.filter((point) => point.category === filter);

  return (
    <AnalysisCard>
      <AnalysisCardHeader
        title="Fit Score Data Points & Sources"
        description={`Every figure behind the ${concept.name} score, and where it comes from.`}
      >
        <HeaderTotal label="Fit Score:" value={`${concept.fitScore ?? "—"} / 100`} />
      </AnalysisCardHeader>

      <div className="flex flex-col gap-8 p-5">
        <SegmentedControl options={SOURCE_FILTERS} value={filter} onChange={setFilter} className="self-start" />
        <DataGrid
          head={["Data Point", "Value", "Source Type", "Verification", "Compliance Notes"]}
          minWidth={960}
          align={["left", "center", "center", "center", "left"]}
        >
          {rows.map((row) => (
            <tr key={row.label}>
              <td className="text-[#0F172A]">{row.label}</td>
              <td className="text-center">{row.value}</td>
              <td className="text-center">
                <StatusBadge tone={sourceTones[row.category]}>{row.source}</StatusBadge>
              </td>
              <td>
                <span className="mx-auto flex w-[130px] items-center gap-2.5">
                  <span
                    className="size-4 shrink-0 rounded-full border-[3px]"
                    style={{ borderColor: verificationTones[row.category] }}
                    aria-hidden="true"
                  />
                  <span className="font-medium" style={{ color: verificationTones[row.category] }}>
                    {row.verification}
                  </span>
                </span>
              </td>
              <td className="text-[#64748B]">{row.note}</td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={5} className="text-center text-[#475569]">
                This analysis used no data from this source.
              </td>
            </tr>
          )}
        </DataGrid>
      </div>
    </AnalysisCard>
  );
}

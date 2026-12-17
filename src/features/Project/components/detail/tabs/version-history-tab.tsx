"use client";

import { useState } from "react";
import { Clock } from "lucide-react";

import { formatDate } from "@/lib/format";
import type { ProjectVersion } from "../../../hooks/use-project-detail";
import { AnalysisCard, AnalysisCardHeader, DataGrid, HeaderTotal, SegmentedControl, StatusBadge, type BadgeTone } from "../analysis-ui";

const FILTERS = ["All Versions", "Completed", "Running", "Failed"] as const;

const STATUS: Record<ProjectVersion["status"], { filter: (typeof FILTERS)[number]; tone: BadgeTone }> = {
  completed: { filter: "Completed", tone: "success" },
  partial: { filter: "Completed", tone: "warning" },
  pending: { filter: "Running", tone: "info" },
  running: { filter: "Running", tone: "info" },
  failed: { filter: "Failed", tone: "danger" },
};

export function VersionHistoryTab({
  versions,
  shownRunId,
  onOpen,
}: {
  versions: ProjectVersion[];
  shownRunId: string | null;
  onOpen: (runId: string) => void;
}) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All Versions");
  const rows = versions.filter((run) => filter === "All Versions" || STATUS[run.status].filter === filter);

  return (
    <AnalysisCard>
      <AnalysisCardHeader
        title="Analysis Version History"
        description="Every analysis run of this property. Open an older version to see its results in all tabs."
      >
        <HeaderTotal label="Versions:" value={String(versions.length)} />
      </AnalysisCardHeader>

      <div className="flex flex-col gap-8 p-5">
        <SegmentedControl options={FILTERS} value={filter} onChange={setFilter} className="self-start" />
        <DataGrid head={["Version", "Date", "Top Concept", "Fit Score", "Credits Used", "Status", "Actions"]}>
          {rows.map((run) => {
            const status = STATUS[run.status];
            return (
              <tr key={run.runId}>
                <td className="text-[#0F172A]">Analysis {run.version}</td>
                <td>
                  <span className="flex items-center justify-center gap-2 whitespace-nowrap text-[16px] text-[#252832]">
                    <Clock className="size-4" aria-hidden />
                    {formatDate(run.createdAt)}
                  </span>
                </td>
                <td className="text-center text-[#0F172A]">{run.topConcept?.name ?? "—"}</td>
                <td className="text-center font-medium text-[#15803D]">
                  {typeof run.fitScore === "number" ? `${Math.round(run.fitScore)}/100` : "—"}
                </td>
                <td className="text-center text-[#64748B]">
                  {run.creditsCharged === null ? "—" : `${run.creditsCharged} Credits`}
                </td>
                <td className="text-center">
                  <StatusBadge tone={status.tone}>{run.status === "partial" ? "partly completed" : run.status}</StatusBadge>
                </td>
                <td className="text-center">
                  {run.runId === shownRunId ? (
                    <StatusBadge>Open</StatusBadge>
                  ) : (
                    status.filter === "Completed" && (
                      <button
                        type="button"
                        onClick={() => onOpen(run.runId)}
                        className="cursor-pointer rounded-[6px] transition hover:opacity-80"
                        aria-label={`View analysis ${run.version}`}
                      >
                        <StatusBadge tone="info">View</StatusBadge>
                      </button>
                    )
                  )}
                </td>
              </tr>
            );
          })}
          {rows.length === 0 && (
            <tr>
              <td colSpan={7} className="text-center text-[#475569]">
                No versions here yet.
              </td>
            </tr>
          )}
        </DataGrid>
      </div>
    </AnalysisCard>
  );
}

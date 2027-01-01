"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { formatDate } from "@/lib/format";
import { fetchSharedReport } from "../api/project.api";
import { toWorkspace } from "../api/workspace.mappers";
import { ConceptOpportunities } from "./concept-opportunities";
import { ConceptComparison } from "./detail/concept-comparison";
import { ReportPreviewTab } from "./detail/tabs/report-preview-tab";
import { Notice } from "./project-detail-view";
import { printReport } from "./report/print-report";

/** Read-only report for anyone holding the link. */
export function SharedReportView({ token }: { token: string }) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["shared-report", token],
    queryFn: () => fetchSharedReport(token),
    retry: false,
  });
  const [conceptId, setConceptId] = useState<string | null>(null);

  const workspace = useMemo(
    () =>
      data
        ? toWorkspace({
            analysis: data.analysis,
            results: data.run?.results,
            renderings: data.renderings,
            completedAt: data.run?.completedAt,
            preparedBy: data.preparedBy,
          })
        : null,
    [data],
  );

  if (isLoading) return <Notice>Loading report...</Notice>;
  if (!data || !workspace) return <Notice>{error?.message || "This link is invalid or has expired."}</Notice>;

  const concept = workspace.concepts.find((item) => item.conceptId === conceptId) ?? workspace.concepts[0];
  if (!concept) return <Notice>This report is not ready yet.</Notice>;

  return (
    <section className="flex flex-col gap-6 print:block">
      <div className="flex flex-wrap items-end justify-between gap-3 print:hidden">
        <div>
          <h1 className="text-[24px] font-bold text-[#0F172A]">{workspace.name}</h1>
          <p className="mt-1 text-[16px] text-[#475569]">
            {workspace.address}
            {workspace.preparedBy.companyName && ` • Shared by ${workspace.preparedBy.companyName}`}
          </p>
        </div>
        <p className="text-[14px] text-[#64748B]">Link works until {formatDate(data.expiresAt)}</p>
      </div>
      <ConceptOpportunities concepts={workspace.concepts} activeId={concept.conceptId} onSelect={setConceptId} />
      {workspace.concepts.length > 1 && (
        <div className="print:hidden">
          <ConceptComparison workspace={workspace} />
        </div>
      )}
      <ReportPreviewTab workspace={workspace} concept={concept} onExport={() => printReport(workspace.name)} />
    </section>
  );
}

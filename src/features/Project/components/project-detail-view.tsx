"use client";

import { useState } from "react";
import Link from "next/link";

import { AnalysisTabId, projectInfo } from "../api/analysis-report.data";
import { useProjectDetail } from "../hooks/use-project-detail";
import { ConceptOpportunities } from "./concept-opportunities";
import AnalysisHeader from "./detail/analysis-header";
import AnalysisTabs from "./detail/analysis-tabs";
import AiRenderingsTab from "./detail/tabs/ai-renderings-tab";
import AssumptionsTab from "./detail/tabs/assumptions-tab";
import BudgetInvestmentTab from "./detail/tabs/budget-investment-tab";
import CompetitionPoisTab from "./detail/tabs/competition-pois-tab";
import FitScoreTab from "./detail/tabs/fit-score-tab";
import MarketDemographicsTab from "./detail/tabs/market-demographics-tab";
import OverviewTab from "./detail/tabs/overview-tab";
import ReportPreviewTab from "./detail/tabs/report-preview-tab";
import VersionHistoryTab from "./detail/tabs/version-history-tab";

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-[4px] border border-[#E2E8F0] bg-white py-16 text-center text-[14px] text-[#475569]">
      {children}
    </p>
  );
}

export function ProjectDetailView({ projectId }: { projectId: string }) {
  const [activeTab, setActiveTab] = useState<AnalysisTabId>("overview");
  const [activeConcept, setActiveConcept] = useState(1);

  const {
    project,
    analysis,
    run,
    concepts,
    isRunning,
    runFailed,
    runErrors,
    hasRun,
    isLoading,
    isError,
    error,
    rerun,
    isStartingRun,
  } = useProjectDetail(projectId);

  if (isLoading) return <Notice>Loading project...</Notice>;

  if (isError || !project || !analysis) {
    return (
      <Notice>
        {error?.message || "Project not found."}{" "}
        <Link href="/Project" className="text-[#2563EB] underline">
          Back to projects
        </Link>
      </Notice>
    );
  }

  const statusLabel = isRunning
    ? "Analysis Running"
    : runFailed
      ? "Analysis Failed"
      : project.status === "Completed"
        ? "Report Ready"
        : project.status;

  const info = {
    ...projectInfo,
    name: project.name,
    suite: analysis.property?.suite_name || project.name,
    address:
      [analysis.property?.address, analysis.property?.state_county].filter(Boolean).join(", ") ||
      project.address,
    status: statusLabel,
    summary: [
      project.footprint !== "—" ? project.footprint : null,
      analysis.lease_terms?.asking_base_rent
        ? `Asking $${analysis.lease_terms.asking_base_rent}/SF ${(analysis.lease_terms.lease_type ?? "").toUpperCase()}`.trim()
        : null,
      analysis.lease_terms?.landlord_work_contribution
        ? `TI $${analysis.lease_terms.landlord_work_contribution}/SF`
        : null,
    ]
      .filter(Boolean)
      .join(" • "),
  };

  const activeRank = concepts.some((c) => c.rank === activeConcept)
    ? activeConcept
    : (concepts[0]?.rank ?? 1);

  return (
    <section className="flex flex-col gap-6">
      <AnalysisHeader info={info} onRerun={rerun} isRerunning={isStartingRun || isRunning} />

      {isRunning && (
        <Notice>AI analysis is running. This page updates automatically when results are ready...</Notice>
      )}
      {runFailed && (
        <Notice>
          The last analysis run failed
          {runErrors[0]?.message ? `: ${runErrors[0].message}` : "."} Use “Re-run Analysis” to try again.
        </Notice>
      )}
      {!hasRun && !isRunning && (
        <Notice>No analysis has been run for this property yet. Use “Re-run Analysis” to start one.</Notice>
      )}
      {run?.status === "partial" && (
        <Notice>Some analysis modules did not finish; showing available results.</Notice>
      )}

      {concepts.length > 0 && (
        <ConceptOpportunities concepts={concepts} activeRank={activeRank} onSelect={setActiveConcept} />
      )}
      <AnalysisTabs activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === "overview" && <OverviewTab />}
      {activeTab === "ai-renderings" && <AiRenderingsTab />}
      {activeTab === "market-demographics" && <MarketDemographicsTab />}
      {activeTab === "competition-pois" && <CompetitionPoisTab />}
      {activeTab === "budget-investment" && <BudgetInvestmentTab />}
      {activeTab === "assumptions" && <AssumptionsTab />}
      {activeTab === "fit-score" && <FitScoreTab />}
      {activeTab === "report-preview" && <ReportPreviewTab />}
      {activeTab === "version-history" && <VersionHistoryTab />}
    </section>
  );
}

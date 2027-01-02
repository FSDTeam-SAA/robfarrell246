"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { GenerateConceptModal } from "@/features/NewAnalysis/components/generate-concept-modal";
import { useCreditEstimates } from "@/hooks/use-credit-estimates";
import { useCreditBalance } from "@/hooks/use-profile";
import { ANALYSIS_TABS, type AnalysisTabId } from "../api/workspace.mappers";
import { useProjectDetail } from "../hooks/use-project-detail";
import { ConceptOpportunities } from "./concept-opportunities";
import { AnalysisHeader } from "./detail/analysis-header";
import { AnalysisTabs } from "./detail/analysis-tabs";
import type { BadgeTone } from "./detail/analysis-ui";
import { ConceptComparison } from "./detail/concept-comparison";
import { ShareDialog } from "./detail/share-dialog";
import { AiRenderingsTab } from "./detail/tabs/ai-renderings-tab";
import { AssumptionsTab } from "./detail/tabs/assumptions-tab";
import { BudgetInvestmentTab } from "./detail/tabs/budget-investment-tab";
import { CompetitionPoisTab } from "./detail/tabs/competition-pois-tab";
import { FitScoreTab } from "./detail/tabs/fit-score-tab";
import { MarketDemographicsTab } from "./detail/tabs/market-demographics-tab";
import { OverviewTab } from "./detail/tabs/overview-tab";
import { ReportPreviewTab } from "./detail/tabs/report-preview-tab";
import { VersionHistoryTab } from "./detail/tabs/version-history-tab";
import { printReport } from "./report/print-report";

export function Notice({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-[4px] border border-[#E2E8F0] bg-white px-6 py-12 text-center text-[14px] text-[#475569] print:hidden">
      {children}
    </div>
  );
}

export function ProjectDetailView({ projectId }: { projectId: string }) {
  // The open tab, concept and version live in the URL, so links and reloads keep them.
  const params = useSearchParams();
  const setParams = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    const query = next.toString();
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  };
  const activeTab: AnalysisTabId = ANALYSIS_TABS.find((tab) => tab.id === params.get("tab"))?.id ?? "overview";

  const project = useProjectDetail(projectId, params.get("run"));
  const { workspace, actions, isRunning, isLatest } = project;
  const [sharing, setSharing] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [generating, setGenerating] = useState(false);
  const { creditBalance } = useCreditBalance();
  const estimates = useCreditEstimates();

  // "Download Report" may be pressed on any tab: open the report first, then print it.
  useEffect(() => {
    if (!printing || activeTab !== "report-preview" || !workspace) return;
    let active = true;
    printReport(workspace.name).finally(() => active && setPrinting(false));
    return () => {
      active = false;
    };
  }, [printing, activeTab, workspace]);

  if (project.isLoading) return <Notice>Loading project...</Notice>;
  if (project.isError || !workspace) {
    return (
      <Notice>
        {project.error?.message || "Project not found."}{" "}
        <Link href="/Project" className="text-[#2563EB] underline">
          Back to projects
        </Link>
      </Notice>
    );
  }

  const concept =
    workspace.concepts.find((item) => item.conceptId === params.get("concept")) ?? workspace.concepts[0] ?? null;
  const selectConcept = (conceptId: string) => setParams({ concept: conceptId });
  const openTab = (tab: AnalysisTabId) => setParams({ tab: tab === "overview" ? null : tab });

  const status: { label: string; tone: BadgeTone } = isRunning
    ? { label: "Analysis Running", tone: "info" }
    : project.runFailed
      ? { label: "Analysis Failed", tone: "danger" }
      : concept
        ? { label: workspace.partial ? "Report Partly Ready" : "Report Ready", tone: workspace.partial ? "warning" : "success" }
        : { label: project.status ?? "Draft", tone: "neutral" };
  const isRerunning = isRunning || actions.isStartingRun;

  return (
    <section className="flex flex-col gap-6 print:block">
      <AnalysisHeader
        workspace={workspace}
        status={status}
        canExport={!!concept}
        isRerunning={isRerunning}
        onDownload={() => {
          openTab("report-preview");
          setPrinting(true);
        }}
        onShare={() => setSharing(true)}
        onRerun={actions.rerun}
      />

      {isRunning && (
        <Notice>AI analysis is running. This page updates automatically when results are ready.</Notice>
      )}
      {project.runFailed && (
        <Notice>
          The last analysis run failed{project.runError ? `: ${project.runError}` : "."} Use “Re-run Analysis” to try
          again.
        </Notice>
      )}
      {!project.hasRun && !isRunning && (
        <Notice>No analysis has been run for this property yet. Use “Re-run Analysis” to start one.</Notice>
      )}
      {!isLatest && (
        <Notice>
          You are viewing the older analysis {workspace.version}.{" "}
          <button
            type="button"
            onClick={() => setParams({ run: null })}
            className="cursor-pointer font-medium text-[#2563EB] underline"
          >
            Back to the latest
          </button>
        </Notice>
      )}
      {workspace.partial &&
        (concept ? (
          <Notice>Some parts of this analysis did not finish. The results that did are shown.</Notice>
        ) : (
          <Notice>
            This analysis found no tenant concept for the space, so there are no results to show. Check the address and
            square footage, then run it again.{" "}
            <Link href={`/NewAnalysis?id=${projectId}`} className="font-medium text-[#2563EB] underline">
              Edit property details
            </Link>
          </Notice>
        ))}

      {concept && (
        <ConceptOpportunities
          concepts={workspace.concepts}
          activeId={concept.conceptId}
          onSelect={selectConcept}
          // Added concepts belong to the newest analysis, so not while another is open or being made.
          onGenerate={isLatest && !isRerunning ? () => setGenerating(true) : undefined}
        />
      )}
      <AnalysisTabs activeTab={activeTab} onChange={openTab} />

      {activeTab === "version-history" ? (
        <VersionHistoryTab
          versions={project.versions}
          shownRunId={project.shownRunId}
          onOpen={(runId) => setParams({ run: runId, tab: null, concept: null })}
        />
      ) : !concept ? (
        <Notice>This section fills in when an analysis is ready.</Notice>
      ) : activeTab === "compare" ? (
        <ConceptComparison
          workspace={workspace}
          onOpen={(conceptId) => setParams({ concept: conceptId, tab: null })}
          onRender={(conceptId) =>
            void actions.render(conceptId, workspace.photos.slice(0, 1)).catch(() => undefined)
          }
          isRendering={actions.isRendering}
        />
      ) : activeTab === "ai-renderings" ? (
        <AiRenderingsTab
          key={concept.conceptId}
          workspace={workspace}
          concept={concept}
          onSelectConcept={selectConcept}
          actions={actions}
        />
      ) : activeTab === "market-demographics" ? (
        <MarketDemographicsTab workspace={workspace} />
      ) : activeTab === "competition-pois" ? (
        <CompetitionPoisTab workspace={workspace} />
      ) : activeTab === "budget-investment" ? (
        <BudgetInvestmentTab workspace={workspace} concept={concept} actions={isLatest ? actions : undefined} />
      ) : activeTab === "assumptions" ? (
        <AssumptionsTab workspace={workspace} concept={concept} />
      ) : activeTab === "fit-score" ? (
        <FitScoreTab workspace={workspace} concept={concept} />
      ) : activeTab === "report-preview" ? (
        <ReportPreviewTab
          workspace={workspace}
          concept={concept}
          onExport={() => setPrinting(true)}
          onShare={() => setSharing(true)}
        />
      ) : (
        <OverviewTab workspace={workspace} concept={concept} />
      )}

      <GenerateConceptModal
        open={generating}
        onClose={() => setGenerating(false)}
        onSubmit={async (conceptId) => {
          await actions.generateConcept(conceptId);
          selectConcept(conceptId);
        }}
        isSubmitting={actions.isGeneratingConcept}
        creditBalance={creditBalance}
        estimates={estimates}
        existing={workspace.concepts.map((item) => item.conceptId)}
      />
      {sharing && <ShareDialog projectId={projectId} onClose={() => setSharing(false)} />}
    </section>
  );
}

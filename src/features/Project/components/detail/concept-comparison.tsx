import { Fragment } from "react";
import { ImageIcon, Loader2, Sparkles, Trophy, TriangleAlert } from "lucide-react";

import { compareConcepts } from "../../api/concept-comparison";
import type { Workspace, WorkspaceConcept } from "../../api/workspace.mappers";
import { ActionButton, AnalysisCard, AnalysisCardHeader } from "./analysis-ui";

/** Every concept next to the others: the rendering on top, the main facts below it. */
export function ConceptComparison({
  workspace,
  onOpen,
  onRender,
  isRendering = false,
}: {
  workspace: Workspace;
  /** Opens one concept; left out where there is nothing more to open. */
  onOpen?: (conceptId: string) => void;
  /** Makes the missing rendering of one concept; left out on shared reports. */
  onRender?: (conceptId: string) => void;
  isRendering?: boolean;
}) {
  const { concepts } = workspace;
  const groups = compareConcepts(workspace, concepts);
  const cell = "border-l border-[#E2E8F0] p-4 align-top";
  return (
    <AnalysisCard>
      <AnalysisCardHeader
        title="Compare Concepts Side by Side"
        description="The AI rendering and main details of every concept for this space. The best figure in a row is marked."
      />
      <div className="overflow-x-auto">
        <table
          className="w-full table-fixed border-collapse bg-white text-left text-[14px] text-[#0F172A]"
          style={{ minWidth: 150 + concepts.length * 260 }}
        >
          <colgroup>
            <col className="w-[150px]" />
            {concepts.map((concept) => (
              <col key={concept.conceptId} />
            ))}
          </colgroup>
          <thead>
            <tr>
              <td className="p-4" />
              {concepts.map((concept) => (
                <th key={concept.conceptId} scope="col" className={`${cell} font-normal`}>
                  <Picture
                    concept={concept}
                    isRendering={isRendering}
                    onRender={onRender && workspace.photos.length ? () => onRender(concept.conceptId) : undefined}
                  />
                  <span className="mt-3 block text-[12px] font-bold text-[#2563EB]">
                    #{concept.rank} • {concept.category}
                  </span>
                  <span className="mt-1 block text-[18px] font-bold leading-tight">{concept.name}</span>
                  {onOpen && (
                    <button
                      type="button"
                      onClick={() => onOpen(concept.conceptId)}
                      className="mt-2 cursor-pointer font-medium text-[#2563EB] underline"
                    >
                      View details
                    </button>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {groups.map((group) => (
              <Fragment key={group.title}>
                <tr className="bg-[#E2E8F0]">
                  <th scope="colgroup" colSpan={concepts.length + 1} className="px-4 py-2.5 font-semibold">
                    {group.title}
                  </th>
                </tr>
                {group.rows.map((row) => (
                  <tr key={row.label} className="border-t border-[#E2E8F0]">
                    <th scope="row" className="p-4 align-top font-medium text-[#475569]">
                      {row.label}
                    </th>
                    {row.values.map((value, index) => (
                      <td key={concepts[index].conceptId} className={`${cell} ${row.best[index] ? "bg-[#F0FDF4] font-semibold" : ""}`}>
                        {value ?? <span className="text-[#64748B]">Not available</span>}
                        {row.best[index] && (
                          <span className="ml-2 inline-flex items-center gap-1 whitespace-nowrap text-[12px] text-[#15803D]">
                            <Trophy className="size-3.5" aria-hidden="true" /> Best
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </AnalysisCard>
  );
}

function Picture({
  concept,
  isRendering,
  onRender,
}: {
  concept: WorkspaceConcept;
  isRendering: boolean;
  onRender?: () => void;
}) {
  const url = concept.visualizations.flatMap((job) => job.images)[0]?.url;
  if (url) {
    return (
      <a href={url} target="_blank" rel="noreferrer" title="Open the full-size rendering">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={url} alt={`AI rendering: ${concept.name}`} className="aspect-[4/3] w-full rounded-[8px] object-cover" />
      </a>
    );
  }
  const running = concept.rendering?.status === "running";
  const failed = concept.rendering?.status === "failed";
  const Icon = running ? Loader2 : failed ? TriangleAlert : ImageIcon;
  return (
    <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 rounded-[8px] bg-[#F1F5F9] p-3 text-center text-[#475569]">
      <Icon className={`size-7 ${running ? "animate-spin text-[#2563EB]" : failed ? "text-[#DC2626]" : ""}`} aria-hidden="true" />
      <p className="line-clamp-3">
        {running ? "AI rendering in progress..." : failed ? (concept.rendering?.reason ?? "The rendering failed.") : "No rendering yet"}
      </p>
      {!running && onRender && (
        <ActionButton tone="outline" className="h-9 px-4 text-[14px] 2xl:px-4" onClick={onRender} disabled={isRendering}>
          <Sparkles className="size-4" aria-hidden="true" /> {failed ? "Try Again" : "Create Rendering"}
        </ActionButton>
      )}
    </div>
  );
}

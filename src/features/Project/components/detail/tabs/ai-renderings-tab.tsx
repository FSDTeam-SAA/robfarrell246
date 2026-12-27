"use client";

import { useRef, useState, type ReactNode } from "react";
import { Camera, Check, ChevronRight, Copy, Cpu, Download, Layers, Maximize2, Palette, Sparkles, TriangleAlert, X } from "lucide-react";
import { toast } from "sonner";

import { DataNotConnected } from "@/components/shared/data-not-connected";
import { downloadFile } from "@/lib/download";
import { formatDate, formatUsd } from "@/lib/format";
import { cn } from "@/lib/utils";
import { budgetOf, formatTi, perSqft, type Workspace, type WorkspaceConcept } from "../../../api/workspace.mappers";
import type { ProjectActions } from "../../../hooks/use-project-detail";
import { ActionButton, AnalysisCard, DataGrid, StatusBadge } from "../analysis-ui";
import { EstimatePrompt } from "../estimate-prompt";
import { ImageCompare } from "../image-compare";
import { RenderingStudioDialog } from "../rendering-studio-dialog";

/** Every picture made for a concept, newest job first, one per uploaded photo. */
function perspectivesOf(concept: WorkspaceConcept, photos: Workspace["photos"]) {
  return concept.visualizations.flatMap((job) =>
    job.images.map((image, index) => {
      const photoIndex = photos.findIndex((photo) => photo.url === image.sourceUrl);
      return {
        key: `${job.runId}-${index}`,
        url: image.url,
        source: photos[photoIndex] ?? null,
        sourceUrl: image.sourceUrl,
        title: photoIndex > 0 ? `Space View ${photoIndex + 1}` : "Main Space View",
        brief: job.description,
        date: job.completedAt,
      };
    }),
  );
}

export function AiRenderingsTab({
  workspace,
  concept,
  onSelectConcept,
  actions,
}: {
  workspace: Workspace;
  concept: WorkspaceConcept;
  onSelectConcept: (conceptId: string) => void;
  actions: ProjectActions;
}) {
  const [pickedKey, setPickedKey] = useState<string | null>(null);
  const [studio, setStudio] = useState(false);
  const [copied, setCopied] = useState(false);
  const stage = useRef<HTMLDivElement>(null);

  const { sqft, lease, photos } = workspace;
  const perspectives = perspectivesOf(concept, photos);
  const shown = perspectives.find((item) => item.key === pickedKey) ?? perspectives[0] ?? null;
  const budget = budgetOf(concept, workspace);
  const brief = shown?.brief ?? concept.rationale;
  const photo = shown?.source ?? photos[0] ?? null;
  const isRendering = actions.isRendering || concept.rendering?.status === "running";
  const failed = !isRendering && concept.rendering?.status === "failed";

  const copyBrief = async () => {
    if (!brief) return;
    try {
      await navigator.clipboard.writeText(brief);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Could not copy. Select the text and copy it by hand.");
    }
  };
  const render = (conceptId: string, chosen: Workspace["photos"]) =>
    actions
      .render(conceptId, chosen)
      .then(() => setStudio(false))
      .catch(() => undefined);
  const fullScreen = () => stage.current?.requestFullscreen?.().catch(() => undefined);

  return (
    <div className="flex flex-col gap-5">
      <AnalysisCard>
        <div className="flex flex-col gap-4 border-b border-[#CBD5E1] p-5">
          <div className="flex flex-wrap items-center gap-4">
            <StatusBadge tone="success" className="py-1">
              <Sparkles className="size-4" aria-hidden="true" /> AI Spatial Intelligence Engine
            </StatusBadge>
            <p className="text-[14px] text-[#475569]">
              {workspace.concepts.length} Architectural Concept{" "}
              {workspace.concepts.length === 1 ? "Dossier" : "Dossiers"}
            </p>
          </div>
          <h2 className="text-[20px] font-bold text-[#0F172A]">Photorealistic AI Tenant Visualizations</h2>
          <p className="text-[16px] leading-snug text-[#475569]">
            Explore how this vacant commercial footprint converts into top recommended business concepts. Select a concept
            below to inspect its renderings, space plan and building systems.
          </p>
          <div className="flex flex-wrap gap-4">
            <ActionButton tone="primary" onClick={() => setStudio(true)} disabled={!photos.length}>
              <Sparkles className="size-5" aria-hidden="true" /> AI Rendering Studio
            </ActionButton>
            <ActionButton
              disabled={!shown}
              onClick={() => shown && downloadFile(shown.url, `${concept.name} rendering.png`)}
            >
              <Download className="size-5" aria-hidden="true" /> Download Image
            </ActionButton>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">
          {workspace.concepts.map((item) => {
            const selected = item.conceptId === concept.conceptId;
            const tone = selected ? "success" : "neutral";
            const cost = budgetOf(item, workspace);
            const count = perspectivesOf(item, photos).length;
            return (
              <button
                key={item.conceptId}
                type="button"
                aria-pressed={selected}
                onClick={() => onSelectConcept(item.conceptId)}
                className={cn(
                  "flex cursor-pointer flex-col gap-3 rounded-[8px] border-2 bg-white p-4 text-left transition",
                  selected ? "border-[#2563EB]" : "border-[#E2E8F0] hover:border-[#94A3B8]",
                )}
              >
                <span className="flex w-full items-center justify-between gap-2">
                  <StatusBadge tone={tone} className="font-bold">
                    Concept #{item.rank}
                  </StatusBadge>
                  <span className="text-[14px] text-[#475569]">
                    Fit Score:{" "}
                    <b className={selected ? "text-[#16A34A]" : "text-[#2563EB]"}>{item.fitScore ?? "—"} / 100</b>
                  </span>
                </span>
                <span className="text-[18px] font-bold leading-tight text-[#0F172A] 2xl:text-[20px]">{item.name}</span>
                <span className="line-clamp-3 text-[14px] leading-snug text-[#475569] 2xl:text-[16px]">
                  {item.rationale ?? item.category}
                </span>
                <span className="mt-auto flex w-full items-center justify-between gap-2 border-t border-[#CBD5E1] pt-3">
                  <StatusBadge tone={tone} className="font-bold">
                    {cost
                      ? (perSqft(cost.gross.expected, sqft) ?? formatUsd(cost.gross.expected))
                      : "Cost not estimated"}
                  </StatusBadge>
                  <span className="flex items-center gap-2 text-[14px] text-[#475569]">
                    {count} {count === 1 ? "Perspective" : "Perspectives"}
                    <ChevronRight className="size-4" aria-hidden="true" />
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </AnalysisCard>

      <div className="flex flex-col gap-5 bg-white p-4">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#CBD5E1] pb-4">
          <div className="min-w-0 flex-1 basis-[320px]">
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge tone="success" className="py-1">
                ★ #{concept.rank} Recommended Tenant Match
              </StatusBadge>
              <span className="text-[14px] text-[#475569]">• {concept.category}</span>
            </div>
            <h3 className="mt-3 text-[20px] font-bold text-[#0F172A]">{shown?.title ?? concept.name}</h3>
            <p className="mt-2 line-clamp-2 text-[16px] text-[#475569]">
              {shown
                ? (shown.brief ?? `Made from your photo${shown.source ? ` "${shown.source.name}"` : ""}.`)
                : isRendering
                  ? "The rendering is being made. It appears here when it is ready."
                  : failed
                    ? "The last rendering of this concept failed."
                    : "No rendering has been made for this concept yet."}
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <ActionButton tone="primary" onClick={copyBrief} disabled={!brief}>
              {copied ? <Check className="size-5" /> : <Copy className="size-5" />} Copy Brief
            </ActionButton>
            <ActionButton disabled={!shown && !photo} onClick={fullScreen}>
              <Maximize2 className="size-5" aria-hidden="true" /> Full Screen
            </ActionButton>
          </div>
        </div>

        {failed && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-4 rounded-[8px] border border-[#FECACA] bg-[#FEF2F2] p-4"
          >
            <p className="flex min-w-0 flex-1 basis-[280px] items-start gap-2 text-[14px] text-[#991B1B]">
              <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>
                <b>Rendering failed.</b> {concept.rendering?.reason} No credits were charged.
              </span>
            </p>
            {photo && (
              <ActionButton onClick={() => render(concept.conceptId, [photo])}>
                <Sparkles className="size-5" aria-hidden="true" /> Try Again
              </ActionButton>
            )}
          </div>
        )}

        <ImageCompare
          title={`${concept.name} • ${shown?.title ?? "Current Space"}`}
          subtitle={concept.category}
          conceptName={concept.name}
          before={shown?.sourceUrl ?? photo?.url ?? null}
          after={shown?.url ?? null}
          tier={budget && sqft ? `Expected cost: ${perSqft(budget.gross.expected, sqft)}` : null}
          onRegenerate={photo ? () => render(concept.conceptId, [photo]) : undefined}
          isRegenerating={isRendering}
          stage={stage}
          onFullScreen={fullScreen}
        />

        <AnalysisCard>
          <SectionHeader
            icon={<Camera className="size-6" />}
            title={`Architectural Angles for ${concept.name}`}
            aside={<p className="text-[12px] text-[#475569]">Click any perspective to load in interactive comparison</p>}
          />
          {perspectives.length ? (
            <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {perspectives.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  aria-pressed={item === shown}
                  onClick={() => setPickedKey(item.key)}
                  className={cn(
                    "cursor-pointer overflow-hidden rounded-[8px] border bg-[#F8FAFC] text-left transition hover:border-[#2563EB]",
                    item === shown ? "border-[#2563EB] ring-1 ring-[#2563EB]" : "border-[#CBD5E1]",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.url} alt="" className="aspect-[8/5] w-full object-cover" />
                  <span className="block px-3 pt-2 text-[16px] font-semibold text-[#0F172A]">{item.title}</span>
                  <span className="block truncate px-3 pb-3 pt-1 text-[12px] text-[#475569]">
                    {formatDate(item.date)}
                    {item.source && ` • ${item.source.name}`}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <p className="p-5 text-[14px] text-[#475569]">
              {isRendering
                ? "The rendering is being made. It appears here when it is ready."
                : photos.length
                ? "Use the AI Rendering Studio to make the first picture of this concept."
                : "Renderings need a photo of the space. This property has none."}
            </p>
          )}
        </AnalysisCard>

        <AnalysisCard className="bg-[#F0FDF4]">
          <SectionHeader
            icon={<Layers className="size-6" />}
            title="Spatial Conversion & MEP Transformation Analysis"
            description="How the space is divided for this concept, and what each building system still needs."
            aside={
              sqft && (
                <span className="rounded-full bg-[#CBD5E1] px-6 py-3 text-[14px] font-bold text-[#0F172A] 2xl:text-[16px]">
                  Property Area: {sqft.toLocaleString("en-US")} RSF
                </span>
              )
            }
          />
          <div className="flex flex-col gap-5 p-5">
            <DataGrid
              head={["BUILDING COMPONENT", "CURRENT CONDITION", "WORK NEEDED", "STATUS"]}
              align={["left", "left", "left", "right"]}
            >
              {workspace.audits.map((audit) => {
                const work = audit.facts.find(([label]) => label === "Work needed")?.[1];
                const ready = audit.tone === "success";
                return (
                  <tr key={audit.key} className="text-[#0F172A]">
                    <td>{audit.label}</td>
                    <td className="max-w-[380px]">
                      {audit.condition ? (
                        <span className="flex items-start gap-1.5">
                          {ready ? (
                            <Check className="mt-0.5 size-4 shrink-0 text-[#16A34A]" aria-hidden="true" />
                          ) : (
                            <X className="mt-0.5 size-4 shrink-0 text-[#DC2626]" aria-hidden="true" />
                          )}
                          {audit.condition}
                        </span>
                      ) : (
                        "Not described in the property form"
                      )}
                    </td>
                    <td className="max-w-[380px]">{work ?? (ready ? "None listed" : "Not listed")}</td>
                    <td className="whitespace-nowrap text-right text-[#16A34A]">{audit.status}</td>
                  </tr>
                );
              })}
            </DataGrid>

            {concept.spacePlan?.zones.length ? (
              <DataGrid head={["SPACE PLAN ZONE", "AREA", "SHARE OF SPACE"]} minWidth={560}>
                {concept.spacePlan.zones.map((zone) => (
                  <tr key={zone.id} className="text-[#0F172A]">
                    <td>{zone.label}</td>
                    <td className="text-center">{Math.round(zone.sqft).toLocaleString("en-US")} SF</td>
                    <td className="text-center text-[#16A34A]">{Math.round(zone.ratio * 100)}%</td>
                  </tr>
                ))}
              </DataGrid>
            ) : (
              <EstimatePrompt
                text={`The analysis plans the space of its top concept only. ${concept.name} has no space plan yet.`}
                action="Make Space Plan"
                busyLabel="Planning..."
                onClick={() => actions.planSpace(concept.conceptId)}
                isBusy={actions.isPlanning}
              />
            )}
            {concept.spacePlan?.workflowNotes.map((note) => (
              <p key={note} className="text-[14px] text-[#475569]">
                • {note}
              </p>
            ))}
          </div>
        </AnalysisCard>

        <AnalysisCard>
          <SectionHeader
            icon={<Palette className="size-6" />}
            title="Architectural Materials & Finishes Specification Board"
            description="Commercial-grade materials for this concept."
          />
          <div className="p-5">
            <DataNotConnected>The rendering engine returns pictures only, without a list of materials.</DataNotConnected>
          </div>
        </AnalysisCard>

        <AnalysisCard className="bg-[#F1F5F9]">
          <SectionHeader icon={<Cpu className="size-6" />} title="VisionSpatial Rendering Brief" />
          <div className="flex flex-col gap-4 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[16px] font-bold text-[#0F172A]">Concept the rendering shows:</p>
              <ActionButton tone="outline" onClick={copyBrief} disabled={!brief}>
                {copied ? <Check className="size-5" /> : <Copy className="size-5" />} Copy Brief
              </ActionButton>
            </div>
            <p className="rounded-[4px] border border-[#94A3B8] bg-white p-4 text-[14px] leading-snug text-[#475569]">
              {brief ?? "This concept has no brief yet."}
            </p>
            <div className="flex flex-wrap justify-between gap-x-6 gap-y-2 border-t border-[#CBD5E1] pt-4 text-[14px] text-[#475569] 2xl:text-[16px]">
              <Fact label="Target Opening Timeline" value={workspace.openingTimeline ?? "Not set"} />
              <Fact
                label="Estimated Tenant Net CapEx"
                value={budget ? formatUsd(budget.net.expected) : "Not estimated"}
              />
              <Fact
                label="Landlord TI Contribution"
                value={lease.tiPsf !== null && sqft ? `${formatUsd(lease.tiPsf * sqft)} (${formatTi(lease)} TI)` : "Not set"}
              />
            </div>
          </div>
        </AnalysisCard>
      </div>

      {studio && (
        <RenderingStudioDialog
          onClose={() => setStudio(false)}
          concepts={workspace.concepts}
          conceptId={concept.conceptId}
          photos={photos}
          isBusy={isRendering}
          onStart={(conceptId, chosen) => {
            onSelectConcept(conceptId);
            render(conceptId, chosen);
          }}
        />
      )}
    </div>
  );
}

const Fact = ({ label, value }: { label: string; value: string }) => (
  <p>
    {label}: <b className="font-semibold text-[#0F172A]">{value}</b>
  </p>
);

function SectionHeader({
  icon,
  title,
  description,
  aside,
}: {
  icon: ReactNode;
  title: string;
  description?: string;
  aside?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#CBD5E1] px-5 py-4">
      <div className="flex min-w-0 items-center gap-3">
        <span
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#F0FDF4] text-[#16A34A]"
          aria-hidden="true"
        >
          {icon}
        </span>
        <div className="min-w-0">
          <h3 className="text-[16px] font-bold text-[#0F172A]">{title}</h3>
          {description && <p className="mt-1 text-[12px] text-[#475569]">{description}</p>}
        </div>
      </div>
      {aside}
    </header>
  );
}

"use client";

import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  ChevronDown,
  FileDown,
  Share2,
  ShieldCheck,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

import { cn } from "@/lib/utils";
import type { Workspace, WorkspaceConcept } from "../../../api/workspace.mappers";
import { ReportDocument } from "../../report/report-document";
import { REPORT_PAGES, reportPageId } from "../../report/report-ui";
import { ActionButton } from "../analysis-ui";

const VIEWS = ["continuous", "page"] as const;
const box = "flex items-center rounded-[4px] border border-[#94A3B8] bg-white";
const step =
  "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[4px] border border-[#E2E8F0] px-2.5 text-[14px] font-medium text-[#0F172A] transition enabled:hover:border-[#2563EB] enabled:hover:text-[#2563EB] disabled:cursor-not-allowed disabled:opacity-50";
const toggle =
  "inline-flex h-[50px] cursor-pointer items-center gap-2 rounded-[4px] border border-[#2563EB] px-3 text-[16px] font-medium text-[#2563EB] transition hover:bg-[#EFF6FF]";

export function ReportPreviewTab({
  workspace,
  concept,
  onExport,
  onShare,
}: {
  workspace: Workspace;
  concept: WorkspaceConcept;
  onExport: () => void;
  /** Left out on the shared page itself. */
  onShare?: () => void;
}) {
  const [view, setView] = useState<(typeof VIEWS)[number]>("continuous");
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(100);
  const [brand, setBrand] = useState(true);
  const [watermark, setWatermark] = useState(false);
  const total = REPORT_PAGES.length;

  const goTo = (next: number) => {
    const target = Math.min(total, Math.max(1, next));
    setPage(target);
    if (view === "continuous") {
      document.getElementById(reportPageId(target))?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="flex flex-col gap-5 print:block">
      <section
        aria-label="Report controls"
        className="flex flex-col gap-4 border-b border-[#DDDDDE] px-2 pb-5 md:px-5 print:hidden"
      >
        <div className="flex flex-wrap items-stretch gap-4">
          <div className={cn(box, "gap-1 p-1.5")}>
            {VIEWS.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setView(key)}
                aria-pressed={view === key}
                className={cn(
                  "h-9 cursor-pointer rounded-[4px] px-4 text-[14px] font-medium transition md:px-8 md:text-[16px]",
                  view === key
                    ? "bg-[#2563EB] text-white shadow-[0_1px_1.5px_rgba(0,0,0,0.1)]"
                    : "text-[#475569] hover:text-[#2563EB]",
                )}
              >
                {key === "continuous" ? "Continuous Folio" : `Page View (${page}/${total})`}
              </button>
            ))}
          </div>

          <div className="relative">
            <select
              aria-label="Jump to page"
              value={page}
              onChange={(event) => goTo(Number(event.target.value))}
              className="h-full min-h-[50px] w-full cursor-pointer appearance-none rounded-[4px] border border-[#94A3B8] bg-white pl-3 pr-10 text-[14px] font-medium text-[#475569] outline-none transition hover:border-[#2563EB] focus-visible:border-[#2563EB] md:text-[16px]"
            >
              {REPORT_PAGES.map((name, index) => (
                <option key={name} value={index + 1}>
                  Page {index + 1}: {name}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3 top-1/2 size-5 -translate-y-1/2 text-[#475569]"
              aria-hidden
            />
          </div>

          <div className={cn(box, "gap-2 p-1.5 text-[14px] font-medium")}>
            <button type="button" onClick={() => goTo(page - 1)} disabled={page <= 1} className={step}>
              <ArrowLeft className="size-4" aria-hidden /> Prev
            </button>
            <span className="inline-flex size-9 items-center justify-center rounded-[4px] bg-[#2563EB] text-white">
              {page}
            </span>
            OF
            <span className="inline-flex size-9 items-center justify-center rounded-[4px] border border-[#E2E8F0] bg-[#EEF2F7]">
              {total}
            </span>
            <button type="button" onClick={() => goTo(page + 1)} disabled={page >= total} className={step}>
              Next <ArrowRight className="size-4" aria-hidden />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className={cn(box, "h-[50px] gap-3 px-3 text-[16px] font-medium text-[#475569]")}>
            <button
              type="button"
              aria-label="Zoom in"
              onClick={() => setZoom((value) => Math.min(150, value + 10))}
              className="cursor-pointer transition hover:text-[#2563EB]"
            >
              <ZoomIn className="size-5" />
            </button>
            <span className="min-w-[48px] text-center">{zoom}%</span>
            <button
              type="button"
              aria-label="Zoom out"
              onClick={() => setZoom((value) => Math.max(50, value - 10))}
              className="cursor-pointer transition hover:text-[#2563EB]"
            >
              <ZoomOut className="size-5" />
            </button>
          </div>

          <button
            type="button"
            aria-pressed={brand}
            onClick={() => setBrand((value) => !value)}
            className={cn(toggle, brand ? "bg-[#EFF6FF]" : "bg-white")}
          >
            <Building2 className="size-6" aria-hidden /> VisionBeforeLease Brand
          </button>
          <button
            type="button"
            aria-pressed={watermark}
            onClick={() => setWatermark((value) => !value)}
            className={cn(toggle, watermark ? "bg-[#EFF6FF]" : "bg-white")}
          >
            <ShieldCheck className="size-6" aria-hidden /> Confidential Watermark
          </button>
          <ActionButton tone="primary" onClick={onExport}>
            <FileDown className="size-5" aria-hidden /> Export PDF
          </ActionButton>
          {onShare && (
            <ActionButton onClick={onShare}>
              <Share2 className="size-5" aria-hidden /> Share
            </ActionButton>
          )}
        </div>
      </section>

      <div className="[zoom:var(--report-zoom)] print:[zoom:0.72]" style={{ "--report-zoom": zoom / 100 } as React.CSSProperties}>
        <ReportDocument
          workspace={workspace}
          concept={concept}
          brand={brand}
          watermark={watermark}
          only={view === "page" ? page : null}
        />
      </div>
    </div>
  );
}

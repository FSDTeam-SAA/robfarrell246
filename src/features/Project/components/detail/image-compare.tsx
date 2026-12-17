"use client";

import { useState, type RefObject } from "react";
import {
  Columns2,
  Download,
  Eye,
  ImageIcon,
  Maximize2,
  PanelsTopLeft,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  TriangleAlert,
} from "lucide-react";

import { downloadFile } from "@/lib/download";
import { cn } from "@/lib/utils";

const MODES = [
  { id: "Slider", Icon: PanelsTopLeft },
  { id: "Side-by-Side", Icon: Columns2 },
  { id: "Fade", Icon: SlidersHorizontal },
  { id: "AI Only", Icon: Eye },
] as const;
type Mode = (typeof MODES)[number]["id"];

interface ImageCompareProps {
  title: string;
  subtitle: string;
  conceptName: string;
  before: string | null;
  after: string | null;
  tier: string | null;
  onRegenerate?: () => void;
  isRegenerating: boolean;
  /** The picture area, so a button outside can open it full screen too. */
  stage: RefObject<HTMLDivElement | null>;
  onFullScreen: () => void;
}

const iconButton =
  "inline-flex size-11 cursor-pointer items-center justify-center rounded-[2px] border border-white bg-[#F1F5F9] text-[#0F172A] transition hover:bg-[#E2E8F0] disabled:cursor-not-allowed disabled:opacity-50";
const chip =
  "pointer-events-none absolute top-4 max-w-[46%] truncate rounded-full border border-white px-4 py-2.5 text-[12px] font-medium text-white md:px-7 md:text-[14px]";

export function ImageCompare({
  title,
  subtitle,
  conceptName,
  before,
  after,
  tier,
  onRegenerate,
  isRegenerating,
  stage,
  onFullScreen,
}: ImageCompareProps) {
  const [picked, setMode] = useState<Mode>("Slider");
  /** Share of the original photo still visible. */
  const [original, setOriginal] = useState(50);

  // Without both pictures there is nothing to compare.
  const mode: Mode = before && after ? picked : "AI Only";
  const concept = mode === "AI Only" || mode === "Side-by-Side" ? 100 : 100 - original;
  const single = after ?? before;

  return (
    <div className="overflow-hidden rounded-[4px] border border-[#CBD5E1] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DDDDDE] px-5 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#F0FDF4] text-[#16A34A]">
            <Sparkles className="size-6" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[16px] font-bold text-[#0F172A]">{title}</p>
            <p className="mt-1 text-[12px] text-[#475569]">{subtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Comparison mode"
            className="flex flex-wrap rounded-[4px] border border-[#F1F5F9] p-1"
          >
            {MODES.map(({ id, Icon }) => (
              <button
                key={id}
                type="button"
                aria-pressed={id === mode}
                disabled={!before || !after}
                onClick={() => setMode(id)}
                className={cn(
                  "inline-flex h-9 cursor-pointer items-center gap-2 rounded-[4px] px-3.5 text-[14px] font-medium transition disabled:cursor-not-allowed 2xl:text-[16px]",
                  id === mode
                    ? "bg-[#2563EB] text-white shadow-[0_1px_1.5px_rgba(0,0,0,0.1)]"
                    : "text-[#475569] enabled:hover:text-[#2563EB] disabled:opacity-50",
                )}
              >
                <Icon className="size-4" aria-hidden="true" /> {id}
              </button>
            ))}
          </div>
          {onRegenerate && (
            <button
              type="button"
              onClick={onRegenerate}
              disabled={isRegenerating}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-[2px] bg-[#EFF6FF] px-4 text-[16px] font-medium text-[#2563EB] transition hover:bg-[#DBEAFE] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw className={cn("size-5", isRegenerating && "animate-spin")} aria-hidden="true" />
              {isRegenerating ? "Rendering..." : after ? "Regenerate" : "Generate"}
            </button>
          )}
          <button
            type="button"
            aria-label="Download rendering"
            disabled={!after}
            onClick={() => after && downloadFile(after, `${conceptName} rendering.png`)}
            className={iconButton}
          >
            <Download className="size-5" />
          </button>
          <button type="button" aria-label="Full screen" disabled={!single} onClick={onFullScreen} className={iconButton}>
            <Maximize2 className="size-5" />
          </button>
        </div>
      </div>

      <div className="px-5 pt-5">
        <div
          ref={stage}
          className="relative h-[300px] w-full select-none overflow-hidden bg-[#E2E8F0] sm:h-[420px] 2xl:h-[585px]"
        >
          {!single ? (
            <div className="flex size-full flex-col items-center justify-center gap-2 p-6 text-center text-[14px] text-[#475569]">
              <ImageIcon className="size-10 text-[#94A3B8]" aria-hidden="true" />
              This property has no photo. Add a main photo to the analysis to get AI renderings.
            </div>
          ) : mode === "Side-by-Side" ? (
            <div className="grid size-full grid-cols-2 gap-2 bg-white">
              <Picture src={before!} alt="Current space" />
              <Picture src={after!} alt={`AI rendering of ${conceptName}`} />
            </div>
          ) : mode === "AI Only" ? (
            <Picture src={single} alt={after ? `AI rendering of ${conceptName}` : "Current space"} />
          ) : (
            <>
              <Picture src={before!} alt="Current space" className="absolute inset-0" />
              <div
                className="absolute inset-0"
                style={mode === "Slider" ? { clipPath: `inset(0 0 0 ${original}%)` } : { opacity: concept / 100 }}
              >
                <Picture src={after!} alt={`AI rendering of ${conceptName}`} />
              </div>
            </>
          )}

          {mode === "Slider" && (
            <>
              {/* The whole picture is the slider track, so it works with mouse, touch and keyboard. */}
              <input
                type="range"
                min={0}
                max={100}
                value={original}
                onChange={(event) => setOriginal(Number(event.target.value))}
                aria-label="Share of the original photo"
                className="peer absolute inset-0 z-10 size-full cursor-ew-resize opacity-0"
              />
              <div
                className="pointer-events-none absolute inset-y-0 w-1 -translate-x-1/2 bg-[#2563EB] peer-focus-visible:w-2"
                style={{ left: `${original}%` }}
              >
                <span className="absolute left-1/2 top-1/2 flex size-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[4px] border-2 border-[#2563EB] bg-white text-[#2563EB]">
                  <Columns2 className="size-4" aria-hidden="true" />
                </span>
              </div>
              <span className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white bg-[#E2E8F0] px-5 py-2.5 text-[12px] font-semibold text-[#0F172A] md:px-8 md:text-[16px]">
                {concept}% Concept / {original}% Original
              </span>
            </>
          )}
          {mode === "Fade" && (
            <label className="absolute bottom-4 left-1/2 flex w-[min(900px,92%)] -translate-x-1/2 items-center gap-3 rounded-full bg-[#F1F5F9] px-6 py-3 text-[12px] font-semibold text-[#0F172A] md:px-8 md:text-[16px]">
              ORIGINAL
              <input
                type="range"
                min={0}
                max={100}
                value={concept}
                onChange={(event) => setOriginal(100 - Number(event.target.value))}
                aria-label="Share of the AI rendering"
                className="min-w-0 flex-1 cursor-pointer accent-[#F59E0B]"
              />
              TRANSFORMED
            </label>
          )}

          {single && (mode !== "AI Only" || !after) && (
            <span className={cn(chip, "left-4 bg-[#0F172A]")}>CURRENT RAW VACANCY</span>
          )}
          {after && (
            <span className={cn(chip, "bg-[#2563EB]", mode === "AI Only" ? "left-4" : "right-4")}>
              AI TRANSFORMED: {conceptName.toUpperCase()} ({concept}%)
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-[14px] text-[#475569] 2xl:text-[16px]">
        <p className="flex items-center gap-2">
          <TriangleAlert className="size-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
          <span>
            <b>Conceptual Architectural AI Visualization.</b> For spatial feasibility, lease marketing &amp; cost
            planning.
          </span>
        </p>
        {tier && <span className="rounded-[6px] bg-[#F1F5F9] px-3 py-2">{tier}</span>}
      </div>
    </div>
  );
}

function Picture({ src, alt, className }: { src: string; alt: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} draggable={false} className={cn("size-full min-h-0 object-cover", className)} />
  );
}

import Link from "next/link";
import { ChevronRight, FileDown, MapPin, Repeat, Share2 } from "lucide-react";

import { propertySummary, type Workspace } from "../../api/workspace.mappers";
import { ActionButton, StatusBadge, type BadgeTone } from "./analysis-ui";

interface AnalysisHeaderProps {
  workspace: Workspace;
  status: { label: string; tone: BadgeTone };
  canExport: boolean;
  isRerunning: boolean;
  onDownload: () => void;
  onShare: () => void;
  onRerun: () => void;
}

export function AnalysisHeader({
  workspace,
  status,
  canExport,
  isRerunning,
  onDownload,
  onShare,
  onRerun,
}: AnalysisHeaderProps) {
  return (
    <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between print:hidden">
      <div className="flex min-w-0 flex-col gap-3">
        <nav className="flex items-center gap-1 text-[14px]">
          <Link href="/Project" className="font-medium text-[#475569] hover:text-[#2563EB]">
            Projects
          </Link>
          <ChevronRight className="size-5 shrink-0 text-[#475569]" aria-hidden="true" />
          <span className="truncate font-bold text-[#2563EB]">{workspace.name}</span>
        </nav>

        <div className="flex flex-wrap items-center gap-3">
          <p className="text-[14px] font-semibold text-[#0F172A]">{workspace.name}</p>
          {workspace.version && <StatusBadge tone="info">Analysis {workspace.version}</StatusBadge>}
          <StatusBadge tone={status.tone}>● {status.label}</StatusBadge>
        </div>

        <div className="flex items-center gap-2">
          <MapPin className="size-5 shrink-0 text-[#2563EB]" aria-hidden="true" />
          <h1 className="text-[20px] font-bold leading-tight text-[#0F172A]">{workspace.address}</h1>
        </div>

        <p className="text-[14px] font-medium text-[#475569]">{propertySummary(workspace)}</p>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <ActionButton onClick={onDownload} disabled={!canExport}>
          <FileDown className="size-5" aria-hidden="true" />
          Download Report
        </ActionButton>
        <ActionButton onClick={onShare} disabled={!canExport}>
          <Share2 className="size-5" aria-hidden="true" />
          Share Brief
        </ActionButton>
        <ActionButton tone="primary" onClick={onRerun} disabled={isRerunning}>
          <Repeat className="size-5" aria-hidden="true" />
          {isRerunning ? "Running..." : "Re-run Analysis"}
        </ActionButton>
      </div>
    </div>
  );
}

import { ArrowLeft, ChevronRight, FileText, ImageIcon, Trash2 } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import { formatFileSize } from "../api/support.api";
import type { TicketStatusLabel } from "../types/support.types";

export const supportButton =
  "inline-flex h-[52px] cursor-pointer items-center justify-center gap-2.5 rounded-[2px] bg-[#2563EB] px-8 text-[16px] font-medium text-[#F8FAFC] transition hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60";

export const ATTACHMENT_TYPES = "image/jpeg,image/png,application/pdf";

export function Breadcrumb({ current, onBack }: { current: string; onBack: () => void }) {
  return (
    <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-4 text-[14px]">
      <button
        type="button"
        onClick={onBack}
        aria-label="Back to support requests"
        className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#475569] text-[#0F172A] transition hover:bg-[#F1F5F9]"
      >
        <ArrowLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={onBack}
        className="shrink-0 cursor-pointer font-medium text-[#475569] hover:text-[#0F172A]"
      >
        Help & Support
      </button>
      <ChevronRight className="h-4 w-4 shrink-0 text-[#475569]" aria-hidden="true" />
      <span className="truncate font-bold text-[#2563EB]">{current}</span>
    </nav>
  );
}

export function Pill({ className, children }: { className: string; children: ReactNode }) {
  return (
    <span
      className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-[6px] px-2 py-1 leading-none", className)}
    >
      {children}
    </span>
  );
}

export const statusTone = (status: TicketStatusLabel) =>
  status === "Resolved" ? "bg-[#F0FDF4] text-[#16A34A]" : "bg-[#FFFBEB] text-[#F59E0B]";

/** Picked file waiting to be sent. */
export function FileRow({ file, onRemove }: { file: File; onRemove: () => void }) {
  const isPdf = file.type === "application/pdf";
  const Icon = isPdf ? FileText : ImageIcon;
  return (
    <div className="flex items-center gap-4 rounded-[4px] border border-dotted border-[#94A3B8] px-4 py-2">
      <span
        className={cn(
          "flex h-12 w-12 shrink-0 items-center justify-center rounded-[6px] border border-dotted border-[#CBD5E1]",
          isPdf ? "text-[#DC2626]" : "text-[#2563EB]",
        )}
      >
        <Icon className="h-7 w-7" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[16px] font-semibold text-[#0F172A]">{file.name}</p>
        <p className="text-[14px] text-[#475569]">{formatFileSize(file.size)} • Ready to send</p>
      </div>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${file.name}`}
        className="inline-flex h-[52px] shrink-0 cursor-pointer items-center gap-2.5 rounded-[2px] border border-[#94A3B8] bg-[#F1F5F9] px-4 text-[16px] font-medium text-[#DC2626] transition hover:bg-[#FEF2F2] sm:px-8"
      >
        <Trash2 className="h-5 w-5" aria-hidden="true" />
        <span className="hidden sm:inline">Remove</span>
      </button>
    </div>
  );
}

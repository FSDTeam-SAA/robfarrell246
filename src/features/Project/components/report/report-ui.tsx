import Image from "next/image";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** The report folio, in order. "Competition" holds two sheets, as in the design. */
export const REPORT_PAGES = [
  "Cover",
  "Strategic Abstract",
  "Market Demographics",
  "Competition & Space Plan",
  "MEP Engineering",
  "CapEx Underwriting",
  "Pro Forma Economics",
  "Delivery Roadmap",
  "Certification",
] as const;

export const reportPageId = (page: number) => `report-page-${page}`;

/** A report page. Hidden ones stay in the document so printing always has the whole folio. */
export const ReportPage = ({ page, only, children }: { page: number; only: number | null; children: ReactNode }) => (
  <div
    id={reportPageId(page)}
    className={cn(
      "flex scroll-mt-24 flex-col gap-8 print:!block print:break-after-page print:last:break-after-auto",
      "print:[&>article+article]:break-before-page",
      only !== null && only !== page && "hidden",
    )}
  >
    {children}
  </div>
);

export const Sheet = ({
  section,
  page,
  title,
  brand,
  watermark,
  children,
}: {
  section: string;
  page: number;
  title: string;
  brand: boolean;
  watermark: boolean;
  children: ReactNode;
}) => (
  <SheetFrame watermark={watermark}>
    <header className="flex items-center gap-2 border-b-4 border-black bg-[#F1F5F9] px-4 py-3">
      {brand && (
        <Image
          src="/assets/images/rpt-preview-logo-icon.svg"
          alt="VisionBeforeLease"
          width={50}
          height={40}
          className="shrink-0"
        />
      )}
      <p className="min-w-0 flex-1 text-[16px] font-semibold text-[#2563EB]">{section}</p>
      <PageTag>
        Page {page} of {REPORT_PAGES.length}
      </PageTag>
    </header>
    <h2 className="text-[22px] font-bold leading-tight text-[#0F172A] md:text-[24px]">{title}</h2>
    {children}
  </SheetFrame>
);

export const SheetFrame = ({ watermark, children }: { watermark: boolean; children: ReactNode }) => (
  <article className="relative overflow-hidden rounded-[4px] border border-[#CBD5E1] bg-white print:overflow-visible print:rounded-none print:border-0">
    {watermark && (
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center overflow-hidden"
      >
        <span className="-rotate-[24deg] select-none whitespace-nowrap text-[64px] font-bold tracking-[0.2em] text-[#2563EB]/10 sm:text-[110px]">
          CONFIDENTIAL
        </span>
      </div>
    )}
    <div className="flex flex-col gap-5 p-4 md:p-5 print:p-0">{children}</div>
  </article>
);

export const PageTag = ({ children }: { children: ReactNode }) => (
  <span className="shrink-0 rounded-[4px] border border-[#E2E8F0] bg-[#EEF2F7] px-2.5 py-2 text-[14px] font-medium text-[#0F172A]">
    {children}
  </span>
);

/** Centered figure tile. A null value reads "Data not connected". */
export const StatTile = ({
  label,
  value,
  note,
  tone = "text-[#0F172A]",
  noteTone = "text-[#475569]",
}: {
  label: string;
  value: string | null;
  note?: string | null;
  tone?: string;
  noteTone?: string;
}) => (
  <div className="flex break-inside-avoid flex-col justify-center gap-2 rounded-[8px] bg-[#F1F5F9] p-4 text-center">
    <p className="text-[14px] text-[#475569]">{label}</p>
    <p className={cn("text-[20px] font-bold leading-tight", value ? tone : "text-[16px] text-[#94A3B8]")}>
      {value ?? "Data not connected"}
    </p>
    {note && <p className={cn("text-[14px]", noteTone)}>{note}</p>}
  </div>
);

/** Report table: title bar, grey head, bordered rows. */
export const ReportTable = ({
  title,
  head,
  minWidth = 760,
  children,
}: {
  title?: string;
  head: string[];
  minWidth?: number;
  children: ReactNode;
}) => (
  <div className="border border-[#CBD5E1]">
    {title && <h3 className="px-5 py-4 text-[20px] font-bold text-[#0F172A]">{title}</h3>}
    <div className="overflow-x-auto print:overflow-visible">
      <table className="w-full border-collapse text-[14px] print:!min-w-0" style={{ minWidth }}>
        <thead>
          <tr className="bg-[#E2E8F0] text-[#252832]">
            {head.map((label, index) => (
              <th key={label} scope="col" className={cn("px-5 py-4 font-normal", index ? "text-center" : "text-left")}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="[&>tr]:break-inside-avoid [&>tr]:border-t [&>tr]:border-[#DDDDDE] [&_td]:px-5 [&_td]:py-4 [&_td]:font-medium [&_td]:text-[#0F172A] [&_td:not(:first-child)]:text-center">
          {children}
        </tbody>
      </table>
    </div>
  </div>
);

/** Grey callout with an icon, title and text. */
export const Callout = ({
  icon,
  title,
  titleClass = "text-[#0F172A]",
  children,
}: {
  icon?: ReactNode;
  title: string;
  titleClass?: string;
  children: ReactNode;
}) => (
  <div className="flex break-inside-avoid items-start gap-3 rounded-[8px] bg-[#F1F5F9] p-4">
    {icon}
    <div className="flex min-w-0 flex-1 flex-col gap-2">
      <h3 className={cn("text-[20px] font-bold leading-tight", titleClass)}>{title}</h3>
      <div className="text-[14px] leading-snug text-[#475569]">{children}</div>
    </div>
  </div>
);

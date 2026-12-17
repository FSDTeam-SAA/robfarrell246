import type { ButtonHTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils";

/** White glass card used across every analysis tab (Figma "Table" frame). */
export const AnalysisCard = ({ children, className }: { children: ReactNode; className?: string }) => (
  <section
    className={cn(
      "overflow-hidden rounded-[4px] border border-[#CBD5E1] bg-white/80 backdrop-blur-[10px]",
      className,
    )}
  >
    {children}
  </section>
);

/** Card header row: bold title + optional description + optional right slot. */
export const AnalysisCardHeader = ({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: ReactNode;
  children?: ReactNode;
  className?: string;
}) => (
  <header
    className={cn("flex flex-wrap items-center justify-between gap-4 border-b border-[#DDDDDE] px-5 py-4", className)}
  >
    <div className="min-w-0 flex-1 basis-[280px]">
      <h3 className="text-[20px] font-bold leading-tight text-[#0F172A]">{title}</h3>
      {description && <p className="mt-2 text-[16px] leading-snug text-[#475569]">{description}</p>}
    </div>
    {children}
  </header>
);

/** "Expected Total: $653,000" block on the right of a card header. */
export const HeaderTotal = ({ label, value, tone = "text-[#0F172A]" }: { label: string; value: string; tone?: string }) => (
  <div className="flex flex-col gap-2">
    <p className="text-[16px] text-[#475569]">{label}</p>
    <p className={cn("text-[20px] font-bold leading-tight", tone)}>{value}</p>
  </div>
);

const badgeTones = {
  success: "bg-[#F0FDF4] text-[#16A34A]",
  info: "bg-[#F0F9FF] text-[#3157D5]",
  brand: "bg-[#EFF6FF] text-[#2563EB]",
  warning: "bg-[#FFFBEB] text-[#D97706]",
  danger: "bg-[#FEF2F2] text-[#DC2626]",
  neutral: "bg-[#F1F5F9] text-[#475569]",
} as const;

export type BadgeTone = keyof typeof badgeTones;

export const StatusBadge = ({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}) => (
  <span
    className={cn(
      "inline-flex items-center gap-1.5 whitespace-nowrap rounded-[6px] px-2 py-0.5 text-[12px] font-medium leading-[18px]",
      badgeTones[tone],
      className,
    )}
  >
    {children}
  </span>
);

const valueTones = {
  default: "text-[#0E1224]",
  brand: "text-[#2563EB]",
  success: "text-[#16A34A]",
} as const;

/** KPI tile: label / big value / divider / footnote. A null value reads "Data not connected". */
export const MetricCard = ({
  label,
  value,
  note,
  tone = "default",
}: {
  label: string;
  value: string | null;
  note: string;
  tone?: keyof typeof valueTones;
}) => (
  <div className="flex flex-col gap-4 rounded-[8px] border border-[#CBD5E1] bg-white/80 p-4 backdrop-blur-[10px]">
    <p className="text-[12px] font-medium text-[#475569]">{label}</p>
    {value ? (
      <p className={cn("text-[24px] font-bold leading-none", valueTones[tone])}>{value}</p>
    ) : (
      <p className="text-[16px] font-semibold leading-[24px] text-[#94A3B8]">Data not connected</p>
    )}
    <div className="h-px w-full bg-[#CBD5E1]" />
    <p className="text-[12px] font-semibold text-[#475569]">{note}</p>
  </div>
);

/** Segmented control (radius ring, map/list view, source filters ...). */
export const SegmentedControl = <T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  label?: string;
  className?: string;
}) => (
  <div
    role="group"
    aria-label={label ?? "View"}
    className={cn(
      "inline-flex max-w-full flex-wrap items-center gap-2 rounded-[4px] border border-[#CBD5E1] bg-white px-2 py-1",
      className,
    )}
  >
    {label && <span className="text-[16px] font-medium text-[#475569]">{label}</span>}
    {options.map((option) => (
      <button
        key={option}
        type="button"
        aria-pressed={option === value}
        onClick={() => onChange(option)}
        className={cn(
          "cursor-pointer rounded-[4px] px-3 py-1.5 text-[12px] font-medium transition",
          option === value
            ? "bg-[#2563EB] text-white shadow-[0_1px_1.5px_rgba(0,0,0,0.1)]"
            : "text-[#475569] hover:text-[#2563EB]",
        )}
      >
        {option}
      </button>
    ))}
  </div>
);

const actionStyles = {
  primary: "bg-[#2563EB] text-[#F8FAFC] hover:bg-[#1D4ED8]",
  secondary: "border border-white bg-[#F1F5F9] text-[#0F172A] hover:bg-[#E2E8F0]",
  outline: "border border-[#94A3B8] bg-white text-[#0F172A] hover:bg-[#F1F5F9]",
} as const;

export const ActionButton = ({
  tone = "secondary",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: keyof typeof actionStyles }) => (
  <button
    type="button"
    className={cn(
      "inline-flex h-[50px] cursor-pointer items-center justify-center gap-2.5 whitespace-nowrap rounded-[2px] px-6 text-[16px] font-medium transition disabled:cursor-not-allowed disabled:opacity-60 2xl:px-8",
      actionStyles[tone],
      className,
    )}
    {...props}
  />
);

/** Table shell shared by the budget, fit score, version and space plan tables. */
export const DataGrid = ({
  head,
  children,
  minWidth = 900,
  align = [],
}: {
  head: string[];
  children: ReactNode;
  minWidth?: number;
  /** Alignment per column; the first defaults to left, the rest to center. */
  align?: ("left" | "center" | "right")[];
}) => (
  <div className="overflow-x-auto rounded-[8px] border border-[#E2E8F0] bg-white">
    <table className="w-full border-collapse text-[14px]" style={{ minWidth }}>
      <thead>
        <tr className="border-b border-[#DDDDDE] bg-[#E2E8F0] text-[#252832]">
          {head.map((label, index) => (
            <th
              key={label}
              scope="col"
              className="px-5 py-4 font-normal"
              style={{ textAlign: align[index] ?? (index ? "center" : "left") }}
            >
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="[&>tr]:border-b [&>tr]:border-[#DDDDDE] [&>tr:last-child]:border-b-0 [&_td]:px-5 [&_td]:py-4">
        {children}
      </tbody>
    </table>
  </div>
);

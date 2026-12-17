"use client";

import { TablePager } from "@/components/shared/table-pager";
import { cn, formatDateTime } from "@/lib/utils";
import type { LedgerEntry } from "../types/credit.types";

interface CreditConsumptionTableProps {
  currentRows: LedgerEntry[];
  totalRows: number;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
  errorMessage?: string | null;
  onRetry?: () => void;
}

const th = "px-5 py-[18px] text-[14px] font-normal leading-[1.22] text-[#252832]";
const td = "px-5 py-[18px] text-[14px] leading-[1.22]";
const badge = "inline-flex whitespace-nowrap rounded-[6px] px-2 py-1 text-[12px] font-medium leading-none";

export function CreditConsumptionTable({
  currentRows,
  totalRows,
  currentPage,
  totalPages,
  onPageChange,
  isLoading = false,
  errorMessage = null,
  onRetry,
}: CreditConsumptionTableProps) {
  return (
    <section className="overflow-hidden rounded-[12px] border border-[#CBD5E1] bg-white">
      <h2 className="px-5 py-[18px] text-[20px] font-semibold leading-[1.22] text-[#0F172A]">
        Credit Consumption Ledger
      </h2>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[920px] border-collapse text-left">
          <thead>
            <tr className="bg-[#E2E8F0]">
              <th className={th}>DATE</th>
              <th className={th}>ACTIVITY DESCRIPTION</th>
              <th className={th}>TARGET PROJECT</th>
              <th className={cn(th, "text-center")}>CREDITS DELTA</th>
              <th className={cn(th, "text-center")}>REMAINING BALANCE</th>
            </tr>
          </thead>
          <tbody>
            {(isLoading || errorMessage || currentRows.length === 0) && (
              <tr>
                <td colSpan={5} className="px-5 py-14 text-center text-[14px] text-[#64748B]">
                  {isLoading ? (
                    "Loading credit ledger..."
                  ) : errorMessage ? (
                    <>
                      {errorMessage}{" "}
                      {onRetry && (
                        <button type="button" onClick={onRetry} className="cursor-pointer text-[#2563EB] underline">
                          Retry
                        </button>
                      )}
                    </>
                  ) : (
                    "No credit activity yet. Run an analysis to see your ledger."
                  )}
                </td>
              </tr>
            )}
            {currentRows.map((row) => (
              <tr key={row.id} className="border-b border-[#DDDDDE] transition last:border-b-0 hover:bg-[#F8FAFC]">
                <td className={cn(td, "whitespace-nowrap font-medium text-[#0F172A]")}>{formatDateTime(row.date)}</td>
                <td className={cn(td, "font-medium text-[#0F172A]")}>{row.activity}</td>
                <td className={cn(td, "font-medium text-[#0F172A]")}>{row.project}</td>
                <td className={cn(td, "text-center")}>
                  <span
                    className={cn(
                      badge,
                      row.credits > 0 ? "bg-[#F0FDF4] text-[#16A34A]" : "bg-[#FEF2F2] text-[#DC2626]",
                    )}
                  >
                    {row.credits > 0 ? `+${row.credits}` : row.credits} Credits
                  </span>
                </td>
                <td className={cn(td, "text-center")}>
                  <span className={cn(badge, "bg-[#FFFBEB] text-[#F59E0B]")}>{row.balanceAfter ?? "—"}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <TablePager
        summary={`${totalRows} ${totalRows === 1 ? "entry" : "entries"}`}
        page={currentPage}
        totalPages={totalPages}
        onPageChange={onPageChange}
      />
    </section>
  );
}

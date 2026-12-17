import { ArrowLeft, ArrowRight } from "lucide-react";

interface TablePagerProps {
  /** e.g. "12 requests" */
  summary: string;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const button =
  "inline-flex h-8 items-center gap-1.5 rounded-[4px] border border-[#E2E8F0] bg-white px-2.5 text-[14px] font-medium text-[#0F172A] transition enabled:cursor-pointer enabled:hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:text-[#64748B] disabled:opacity-60";

/** Footer row under the Credit and Support tables. */
export function TablePager({ summary, page, totalPages, onPageChange }: TablePagerProps) {
  return (
    <div className="flex flex-col items-center justify-between gap-4 border-t border-[#DDDDDE] px-5 py-[18px] sm:flex-row">
      <p className="text-[14px] font-medium text-[#475569]">
        {summary} · Page {page} of {totalPages}
      </p>
      <div className="flex items-center gap-2.5">
        <button type="button" disabled={page <= 1} onClick={() => onPageChange(page - 1)} className={button}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Prev
        </button>
        <span className="flex h-8 min-w-8 items-center justify-center rounded-[4px] border border-[#E2E8F0] bg-[#F1F5F9] px-2 text-[14px] font-medium text-[#0F172A]">
          {page}
        </span>
        <button type="button" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)} className={button}>
          Next
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

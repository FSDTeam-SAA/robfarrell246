import type { ReactNode } from "react";
import { Unplug } from "lucide-react";

import { cn } from "@/lib/utils";

/** Stands in for a figure that has no data source yet, so nothing invented is ever shown. */
export function DataNotConnected({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-1 rounded-[4px] border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-4 py-5 text-center",
        className,
      )}
    >
      <Unplug className="h-5 w-5 text-[#94A3B8]" aria-hidden="true" />
      <p className="text-[14px] font-medium text-[#475569]">Data not connected</p>
      {children && <p className="max-w-[380px] text-[12px] text-[#64748B]">{children}</p>}
    </div>
  );
}

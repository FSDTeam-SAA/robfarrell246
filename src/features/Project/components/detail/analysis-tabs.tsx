import { cn } from "@/lib/utils";
import { ANALYSIS_TABS, type AnalysisTabId } from "../../api/workspace.mappers";

export function AnalysisTabs({
  activeTab,
  onChange,
}: {
  activeTab: AnalysisTabId;
  onChange: (tab: AnalysisTabId) => void;
}) {
  return (
    <nav
      aria-label="Analysis sections"
      className="flex justify-between gap-1 overflow-x-auto rounded-[4px] border border-[#EFF6FF] bg-white p-1.5 print:hidden"
    >
      {ANALYSIS_TABS.map((tab) => {
        const active = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            aria-current={active ? "page" : undefined}
            onClick={() => onChange(tab.id)}
            className={cn(
              "h-9 shrink-0 cursor-pointer whitespace-nowrap rounded-[4px] px-4 text-[14px] font-medium transition 2xl:text-[16px]",
              active
                ? "bg-[#2563EB] text-white shadow-[0_1px_1.5px_rgba(0,0,0,0.1)]"
                : "text-[#475569] hover:text-[#2563EB]",
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </nav>
  );
}

import { Loader2, Sparkles } from "lucide-react";

import { ActionButton } from "./analysis-ui";

/** Shown where a figure exists only after one more AI call for this concept. */
export function EstimatePrompt({
  text,
  action,
  busyLabel,
  onClick,
  isBusy,
}: {
  text: string;
  action: string;
  busyLabel: string;
  /** Left out on older versions and shared reports, which cannot start AI calls. */
  onClick?: () => void;
  isBusy?: boolean;
}) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-[8px] border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-6 py-10 text-center">
      <p className="max-w-[520px] text-[16px] text-[#475569]">{text}</p>
      {onClick && (
        <>
          <ActionButton tone="primary" onClick={onClick} disabled={isBusy}>
            {isBusy ? <Loader2 className="size-5 animate-spin" /> : <Sparkles className="size-5" />}
            {isBusy ? busyLabel : action}
          </ActionButton>
          <p className="text-[12px] text-[#64748B]">Uses AI credits.</p>
        </>
      )}
    </div>
  );
}

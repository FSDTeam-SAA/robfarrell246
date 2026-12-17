"use client";

import { MaskIcon } from "@/components/shared/asset-icon";
import { useGreeting } from "@/hooks/use-greeting";

interface CreditHeaderProps {
  onTopUpClick: () => void;
}

export function CreditHeader({ onTopUpClick }: CreditHeaderProps) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div className="flex flex-col gap-2">
        <h2 className="text-[24px] font-bold leading-[1.22] text-[#0F172A]">AI Credits & Wallet</h2>
        <p className="text-[16px] leading-[1.22] text-[#475569]">
          {useGreeting()}
        </p>
      </div>

      <button
        type="button"
        onClick={onTopUpClick}
        className="inline-flex h-[52px] shrink-0 cursor-pointer items-center justify-center gap-2.5 rounded-[2px] bg-[#2563EB] px-8 text-[16px] font-medium text-[#F8FAFC] transition hover:bg-[#1D4ED8]"
      >
        <MaskIcon name="coin-outline" />
        Top Up Credits
      </button>
    </div>
  );
}

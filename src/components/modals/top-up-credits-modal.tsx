"use client";

import { useState, type ReactNode } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ArrowRight, CircleX, CreditCard, X } from "lucide-react";
import { toast } from "sonner";

import { MaskIcon } from "@/components/shared/asset-icon";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { createCheckout, fetchCreditPlans, planToPackage } from "@/features/Credit/api/credit.api";
import type { CreditPackage } from "@/features/Credit/types/credit.types";
import { queryKeys } from "@/lib/query-keys";
import { cn } from "@/lib/utils";

interface TopUpCreditsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function TopUpCreditsModal({ isOpen, onClose }: TopUpCreditsModalProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const plansQuery = useQuery({
    queryKey: queryKeys.creditPlans,
    queryFn: fetchCreditPlans,
    enabled: isOpen,
    staleTime: 5 * 60_000,
  });

  const packages = (plansQuery.data ?? [])
    .slice()
    .sort((a, b) => a.discountedPrice - b.discountedPrice || a.creditVolume - b.creditVolume)
    .map(planToPackage);
  const selected =
    packages.find((pack) => pack.id === selectedId) ?? packages[Math.min(1, packages.length - 1)] ?? null;

  const checkout = useMutation({
    mutationFn: async (planId: string) => {
      const { url } = await createCheckout(planId);
      if (!url) throw new Error("Could not start checkout. Please try again.");
      return url;
    },
    // Hand off to Stripe Checkout; credits are added by the webhook.
    onSuccess: (url) => window.location.assign(url),
    onError: (error: Error) => toast.error(error.message || "Failed to start checkout."),
  });

  // Stays on "processing" after success too, until the browser leaves for Stripe.
  const isProcessing = checkout.isPending || checkout.isSuccess;
  const close = () => {
    if (isProcessing) return;
    onClose();
  };

  if (isProcessing) {
    return (
      <TopUpFrame isOpen={isOpen}>
        <TopUpProcessing
          title="Processing Payment With Stripe"
          text={selected ? `Opening secure checkout for $${selected.price}...` : "Opening secure checkout..."}
        />
      </TopUpFrame>
    );
  }

  return (
    <TopUpFrame isOpen={isOpen} onClose={close}>
      <p className="text-[14px] leading-[1.22] text-[#475569]">
        Credits never expire and unlock instant AI feasibility studies, photorealistic concept rendering, and report
        exports.
      </p>

      {plansQuery.isLoading ? (
        <p className="py-10 text-center text-[14px] text-[#475569]">Loading credit packages...</p>
      ) : plansQuery.isError ? (
        <p className="py-10 text-center text-[14px] text-[#DC2626]">
          {plansQuery.error.message || "Failed to load credit packages."}{" "}
          <button type="button" onClick={() => plansQuery.refetch()} className="cursor-pointer underline">
            Retry
          </button>
        </p>
      ) : packages.length === 0 ? (
        <p className="py-10 text-center text-[14px] text-[#475569]">No credit packages are available right now.</p>
      ) : (
        <div role="radiogroup" aria-label="Credit packages" className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {packages.map((pack) => (
            <PackageCard
              key={pack.id}
              pack={pack}
              isSelected={selected?.id === pack.id}
              onSelect={() => setSelectedId(pack.id)}
            />
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[4px] border border-[#64748B] p-4 text-[14px]">
        <span className="flex items-center gap-2 text-[#475569]">
          <CreditCard className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
          Payment: <span className="font-semibold text-[#0F172A]">Secure Stripe Checkout</span>
        </span>
        <span className="font-semibold text-[#16A34A]">Instant Deposit</span>
      </div>

      <div className="flex flex-col-reverse gap-4 border-t border-[#F1F5F9] pt-4 sm:flex-row">
        <button
          type="button"
          onClick={close}
          className="flex h-[52px] cursor-pointer items-center justify-center gap-2.5 rounded-[2px] bg-[#F8FAFC] px-8 text-[16px] font-medium text-[#475569] transition hover:bg-[#F1F5F9]"
        >
          <CircleX className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
          Cancel
        </button>
        <button
          type="button"
          onClick={() => selected && checkout.mutate(selected.id)}
          disabled={!selected}
          className="flex h-[52px] flex-1 cursor-pointer items-center justify-center gap-2.5 rounded-[2px] bg-[#2563EB] px-8 text-[16px] font-medium text-[#F8FAFC] transition hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {selected ? `Purchase ${selected.credits} credits for $${selected.price}` : "Select a package"}
          <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </TopUpFrame>
  );
}

/** White card with the "Top Up Credits" header; without `onClose` it cannot be dismissed. */
export function TopUpFrame({
  isOpen,
  onClose,
  children,
}: {
  isOpen: boolean;
  onClose?: () => void;
  children: ReactNode;
}) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose?.()}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] max-w-[629px] overflow-y-auto rounded-[4px] border-0 p-6 [&>button]:hidden">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-4 border-b border-[#F1F5F9] pb-4">
            <DialogTitle className="flex items-center gap-2 text-[20px] font-semibold text-[#0F172A]">
              <MaskIcon name="coin-outline" size={32} className="text-[#F59E0B]" />
              Top Up Credits
            </DialogTitle>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#64748B] transition hover:bg-[#F1F5F9]"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>
          {children}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function TopUpProcessing({ title, text }: { title: string; text: string }) {
  return (
    <div role="status" className="flex flex-col items-center gap-3 px-4 pb-4 pt-8 text-center">
      <span className="mb-8 h-[60px] w-[60px] animate-spin rounded-full border-[6px] border-[#DBEAFE] border-b-[#2563EB]" />
      <p className="text-[24px] font-bold leading-[1.22] text-[#0F172A]">{title}</p>
      <p className="text-[14px] text-[#475569]">{text}</p>
    </div>
  );
}

function PackageCard({
  pack,
  isSelected,
  onSelect,
}: {
  pack: CreditPackage;
  isSelected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={isSelected}
      onClick={onSelect}
      className={cn(
        "flex min-w-0 cursor-pointer flex-col items-start gap-4 rounded-[8px] p-4 text-left ring-inset transition",
        isSelected ? "bg-[#EFF6FF] ring-2 ring-[#2563EB]" : "bg-[#F8FAFC] ring-1 ring-[#94A3B8] hover:ring-[#64748B]",
      )}
    >
      <span className="max-w-full truncate rounded-[4px] bg-[#DBEAFE] px-2 py-1 text-[14px] font-semibold leading-[1.22] text-[#2563EB]">
        {pack.badge}
      </span>
      <span className="flex items-center gap-2 text-[16px] font-bold leading-[1.22] text-[#F59E0B]">
        <MaskIcon name="coin-outline" size={16} />
        {pack.credits} CREDITS
      </span>
      <span className="text-[14px] font-bold leading-[1.22] text-[#2563EB]">{pack.priceDisplay}</span>
    </button>
  );
}

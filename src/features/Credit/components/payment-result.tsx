"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Check, X } from "lucide-react";

import { TopUpFrame, TopUpProcessing } from "@/components/modals/top-up-credits-modal";
import { queryKeys } from "@/lib/query-keys";
import { cn } from "@/lib/utils";
import { fetchCreditLedger } from "../api/credit.api";
import { CreditView } from "./credit-view";

/** The webhook usually lands within seconds; stop asking after this long. */
const WAIT_MS = 30_000;
/** A purchase confirmed this shortly before the page opened is the one just paid for. */
const RECENT_MS = 10 * 60_000;

/** Landing page for Stripe's success_url / cancel_url: the wallet with the result on top. */
export function PaymentResult({ status }: { status: "success" | "cancel" }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [openedAt] = useState(() => Date.now());
  const [hasTimedOut, setHasTimedOut] = useState(false);
  const isSuccess = status === "success";

  const ledger = useQuery({
    queryKey: queryKeys.paymentCheck,
    queryFn: () => fetchCreditLedger(1, 10),
    enabled: isSuccess && !hasTimedOut,
    refetchInterval: (query) => (recentPurchase(query.state.data, openedAt) ? false : 2500),
    staleTime: 0,
  });
  const purchase = recentPurchase(ledger.data, openedAt);

  useEffect(() => {
    if (!isSuccess) return;
    const timer = setTimeout(() => setHasTimedOut(true), WAIT_MS);
    return () => clearTimeout(timer);
  }, [isSuccess]);

  useEffect(() => {
    if (!purchase?._id) return;
    void queryClient.invalidateQueries({ queryKey: queryKeys.profile });
    void queryClient.invalidateQueries({ queryKey: queryKeys.creditUsageAll });
    void queryClient.invalidateQueries({ queryKey: queryKeys.notificationsAll });
  }, [purchase?._id, queryClient]);

  const leave = () => router.replace("/Credit");

  return (
    <>
      <CreditView />
      {isSuccess && !purchase && !hasTimedOut ? (
        <TopUpFrame isOpen onClose={leave}>
          <TopUpProcessing title="Confirming Your Payment" text="Adding the credits to your wallet..." />
        </TopUpFrame>
      ) : (
        <TopUpFrame isOpen onClose={leave}>
          <div className="flex flex-col items-center gap-3 px-4 pb-10 pt-8 text-center">
            <span
              className={cn(
                "mb-8 flex h-[120px] w-[120px] items-center justify-center rounded-full",
                isSuccess ? "bg-[#F0FDF4] text-[#16A34A]" : "bg-[#FEF2F2] text-[#DC2626]",
              )}
            >
              {isSuccess ? (
                <Check className="h-14 w-14" strokeWidth={3} aria-hidden="true" />
              ) : (
                <X className="h-14 w-14" strokeWidth={3} aria-hidden="true" />
              )}
            </span>
            <p className="text-[24px] font-bold leading-[1.22] text-[#0F172A]">
              {purchase ? "Payment Successful!" : isSuccess ? "Payment Received" : "Payment Cancelled"}
            </p>
            <p className="text-[14px] text-[#475569]">
              {purchase
                ? `${purchase.credits} Credits have been deposited to your wallet.`
                : isSuccess
                  ? "Your credits are not in the wallet yet. They can take a few minutes to arrive."
                  : "No charge was made. You can top up your credits any time."}
            </p>
          </div>
          <button
            type="button"
            onClick={leave}
            className="flex h-[52px] cursor-pointer items-center justify-center gap-2.5 rounded-[2px] bg-[#2563EB] px-8 text-[16px] font-medium text-[#F8FAFC] transition hover:bg-[#1D4ED8]"
          >
            {isSuccess ? "Continue Working" : "Back to Credits"}
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </TopUpFrame>
      )}
    </>
  );
}

function recentPurchase(data: Awaited<ReturnType<typeof fetchCreditLedger>> | undefined, openedAt: number) {
  return data?.entries.find(
    (entry) => entry.type === "purchase" && new Date(entry.date).getTime() > openedAt - RECENT_MS,
  );
}

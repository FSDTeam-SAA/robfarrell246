"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, XCircle } from "lucide-react";
import { queryKeys } from "@/lib/query-keys";
import { useCreditBalance } from "@/hooks/use-profile";

/** Landing page for Stripe's success_url / cancel_url. */
export function PaymentResult({ status }: { status: "success" | "cancel" }) {
  const queryClient = useQueryClient();
  const { creditBalance } = useCreditBalance();
  const isSuccess = status === "success";

  // Credits are added by the Stripe webhook; poll briefly until they land.
  useEffect(() => {
    if (!isSuccess) return;
    let attempts = 0;
    const refresh = () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.profile });
      void queryClient.invalidateQueries({ queryKey: queryKeys.creditUsageAll });
      void queryClient.invalidateQueries({ queryKey: queryKeys.notificationsAll });
    };
    refresh();
    const timer = setInterval(() => {
      attempts += 1;
      refresh();
      if (attempts >= 5) clearInterval(timer);
    }, 3000);
    return () => clearInterval(timer);
  }, [isSuccess, queryClient]);

  return (
    <div className="mx-auto mt-16 flex w-full max-w-[520px] flex-col items-center gap-6 rounded-lg border border-neutral-200 bg-white p-10 text-center shadow-xs">
      {isSuccess ? (
        <CheckCircle2 className="size-16 text-emerald-500" />
      ) : (
        <XCircle className="size-16 text-red-500" />
      )}
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold font-['Montserrat'] text-text-primary">
          {isSuccess ? "Payment Successful!" : "Payment Cancelled"}
        </h1>
        <p className="text-sm font-['Montserrat'] text-text-secondary">
          {isSuccess
            ? `Your credits are being added to your wallet. Current balance: ${creditBalance} credits.`
            : "No charge was made. You can top up your credits any time."}
        </p>
      </div>
      <Link
        href="/Credit"
        className="rounded-xs bg-text-brand px-8 py-3.5 text-base font-medium font-['Montserrat'] text-bg-canvas transition hover:bg-blue-700"
      >
        {isSuccess ? "Back to Credits" : "Try again"}
      </Link>
    </div>
  );
}

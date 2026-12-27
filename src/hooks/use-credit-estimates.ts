"use client";

import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";

import { fetchCreditEstimates } from "@/features/Credit/api/credit.api";
import { queryKeys } from "@/lib/query-keys";

/** What AI work usually costs, from recent runs. Undefined until loaded. */
export function useCreditEstimates() {
  const { status } = useSession();
  return useQuery({
    queryKey: queryKeys.creditEstimates,
    queryFn: fetchCreditEstimates,
    enabled: status === "authenticated",
    staleTime: 5 * 60_000,
  }).data;
}

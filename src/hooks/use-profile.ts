"use client";

import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { fetchCreditUsage } from "@/features/Credit/api/credit.api";
import { api } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type { UserProfile } from "@/types/user.types";
import { useHydrated } from "./use-hydrated";

export function fetchProfile() {
  return api.get<UserProfile>("/user/me");
}

/** Current user's profile (name, company, credit balance, …). */
export function useProfile() {
  const { status } = useSession();
  return useQuery({
    queryKey: queryKeys.profile,
    queryFn: fetchProfile,
    enabled: status === "authenticated",
    staleTime: 30_000,
  });
}

/** Name, email, picture and role for the page chrome; empty until hydrated. */
export function useAccount() {
  const { data: profile } = useProfile();
  const { data: session } = useSession();
  if (!useHydrated()) return {};
  return {
    name: profile?.name || session?.user?.name || undefined,
    email: session?.user?.email || undefined,
    role: profile?.role ?? session?.user?.role,
    image: profile?.profileImage || session?.user?.image || undefined,
  };
}

/** Balance plus everything spent so far, for the "28/100" bars. */
export function useCreditAllowance() {
  const { creditBalance } = useCreditBalance();
  const { status } = useSession();
  const { data } = useQuery({
    queryKey: queryKeys.creditUsage(1, 1),
    queryFn: () => fetchCreditUsage(1, 1),
    enabled: status === "authenticated",
  });
  const spent = useHydrated() ? (data?.totals.creditsDeducted ?? 0) : 0;
  return { creditBalance, creditAllowance: creditBalance + spent };
}

/** Live credit balance from the backend (0 until loaded). */
export function useCreditBalance() {
  const { data, isLoading } = useProfile();
  return { creditBalance: (useHydrated() && data?.creditBalance) || 0, isLoading };
}

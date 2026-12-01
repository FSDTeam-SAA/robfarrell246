"use client";

import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { api } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type { UserProfile } from "@/types/user.types";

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

/** Live credit balance from the backend (0 until loaded). */
export function useCreditBalance() {
  const { data, isLoading } = useProfile();
  return { creditBalance: data?.creditBalance ?? 0, isLoading };
}

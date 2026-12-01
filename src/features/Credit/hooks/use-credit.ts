"use client";

import { useMemo, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchCreditUsage, usageToLedgerEntry } from "../api/credit.api";
import { useCreditBalance } from "@/hooks/use-profile";
import { queryKeys } from "@/lib/query-keys";

const ITEMS_PER_PAGE = 12;

export function useCredit() {
  const { creditBalance } = useCreditBalance();
  const [currentPage, setCurrentPage] = useState(1);
  const [isTopUpOpen, setIsTopUpOpen] = useState(false);

  const query = useQuery({
    queryKey: queryKeys.creditUsage(currentPage, ITEMS_PER_PAGE),
    queryFn: () => fetchCreditUsage(currentPage, ITEMS_PER_PAGE),
    placeholderData: keepPreviousData,
  });

  const currentRows = useMemo(
    () => (query.data?.usage ?? []).map(usageToLedgerEntry),
    [query.data],
  );

  return {
    creditBalance,
    currentRows,
    currentPage,
    totalPages: Math.max(1, query.data?.paginationInfo.totalPages ?? 1),
    totalRows: query.data?.paginationInfo.totalData ?? 0,
    setCurrentPage,
    isTopUpOpen,
    setIsTopUpOpen,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error as Error | null,
    refetch: query.refetch,
  };
}

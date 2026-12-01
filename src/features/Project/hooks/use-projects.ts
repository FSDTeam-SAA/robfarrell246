"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { toast } from "sonner";

import { deleteAnalysis, fetchUserAnalyses, toProjectItem } from "../api/project.api";
import { queryKeys } from "@/lib/query-keys";

export function useUserAnalyses() {
  const { data: session, status } = useSession();
  const userId = session?.user?.id;

  return useQuery({
    queryKey: queryKeys.analyses(userId),
    queryFn: () => fetchUserAnalyses(userId as string),
    enabled: status === "authenticated" && !!userId,
  });
}

export function useProjects() {
  const queryClient = useQueryClient();
  const analysesQuery = useUserAnalyses();

  const [searchQuery, setSearchQuery] = useState("");
  const [status, setStatus] = useState("All Statuses");
  const [market, setMarket] = useState("All Markets");
  const [propertyType, setPropertyType] = useState("All Property Types");

  const allProjects = useMemo(
    () => (analysesQuery.data?.items ?? []).map(toProjectItem),
    [analysesQuery.data],
  );

  const marketOptions = useMemo(
    () => ["All Markets", ...Array.from(new Set(allProjects.map((p) => p.market)))],
    [allProjects],
  );
  const propertyTypeOptions = useMemo(
    () => ["All Property Types", ...Array.from(new Set(allProjects.map((p) => p.propertyType)))],
    [allProjects],
  );

  const projects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return allProjects.filter((item) => {
      const matchesSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.address.toLowerCase().includes(query);
      const matchesStatus = status === "All Statuses" || item.status === status;
      const matchesMarket = market === "All Markets" || item.market === market;
      const matchesType = propertyType === "All Property Types" || item.propertyType === propertyType;
      return matchesSearch && matchesStatus && matchesMarket && matchesType;
    });
  }, [allProjects, searchQuery, status, market, propertyType]);

  const deleteMutation = useMutation({
    mutationFn: deleteAnalysis,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.analysesAll });
      toast.success("Project deleted.");
    },
    onError: (error: Error) => toast.error(error.message || "Failed to delete project."),
  });

  return {
    projects,
    totalProjects: allProjects.length,
    isLoading: analysesQuery.isLoading,
    isError: analysesQuery.isError,
    error: analysesQuery.error as Error | null,
    refetch: analysesQuery.refetch,
    deleteProject: (id: string) => deleteMutation.mutate(id),
    isDeleting: deleteMutation.isPending,
    searchQuery,
    setSearchQuery,
    status,
    setStatus,
    market,
    setMarket,
    propertyType,
    setPropertyType,
    marketOptions,
    propertyTypeOptions,
  };
}

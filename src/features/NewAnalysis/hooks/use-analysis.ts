"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { AnalysisFormData } from "../types/analysis.types";
import { DEFAULT_ANALYSIS_DATA, submitAnalysis } from "../api/analysis.api";
import { useCreditBalance } from "@/hooks/use-profile";
import { queryKeys } from "@/lib/query-keys";

export function useAnalysis() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const { creditBalance } = useCreditBalance();
  const [form, setForm] = useState<AnalysisFormData>(DEFAULT_ANALYSIS_DATA);

  const mutation = useMutation({
    mutationFn: (data: AnalysisFormData) => {
      const userId = session?.user?.id;
      if (!userId) throw new Error("Your session has expired. Please sign in again.");
      return submitAnalysis(data, userId);
    },
    onSuccess: ({ analysis }) => {
      toast.success(`AI Spatial Feasibility Study started for "${form.propertyName}"!`);
      queryClient.invalidateQueries({ queryKey: queryKeys.analysesAll });
      queryClient.invalidateQueries({ queryKey: queryKeys.aiRunsAll });
      router.push(`/Project/${analysis._id}`);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to start the analysis.");
      // The property may already be saved even if the AI job could not start.
      queryClient.invalidateQueries({ queryKey: queryKeys.analysesAll });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.propertyName.trim() || !form.propertyAddress.trim()) {
      toast.error("Please fill in property name and address.");
      return;
    }

    if (creditBalance < 1) {
      toast.error("Insufficient credit balance. Please top up your wallet.");
      return;
    }

    mutation.mutate(form);
  };

  return {
    form,
    setForm,
    creditBalance,
    isSubmitting: mutation.isPending,
    handleSubmit,
  };
}

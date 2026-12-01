"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { requestPasswordReset } from "../api/auth.api";

/** Step 1 of the reset flow: ask the backend to email an OTP. */
export function useForgotPassword() {
  const router = useRouter();
  const [email, setEmail] = useState("");

  const mutation = useMutation({
    mutationFn: (value: string) => requestPasswordReset(value),
    onSuccess: (_data, value) => {
      toast.success("A 6-digit verification code has been sent to your email.");
      router.push(`/verify-email?email=${encodeURIComponent(value)}`);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to send verification code.");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = email.trim().toLowerCase();
    if (!value || !value.includes("@")) {
      toast.error("Please enter a valid email address.");
      return;
    }
    mutation.mutate(value);
  };

  return {
    email,
    setEmail,
    isLoading: mutation.isPending,
    handleSubmit,
    handleGoBack: () => router.back(),
  };
}

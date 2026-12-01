"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { resetPassword } from "../api/auth.api";
import { toast } from "sonner";

export function useResetPassword() {
  const router = useRouter();
  const email = useSearchParams().get("email") || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const mutation = useMutation({
    mutationFn: () => resetPassword(email, password),
    onSuccess: () => {
      toast.success("Your password has been changed and is ready to go.");
      setIsSuccess(true);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to reset password.");
    },
  });
  const isLoading = mutation.isPending;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!password || password.length < 6) {
      toast.error("New password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    if (!email) {
      toast.error("Missing email. Please restart the password reset.");
      router.push("/forgot-password");
      return;
    }

    mutation.mutate();
  };

  const handleGoBack = () => {
    router.back();
  };

  const handleContinueToSignIn = () => {
    router.push("/login");
  };

  return {
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    showPassword,
    setShowPassword,
    showConfirmPassword,
    setShowConfirmPassword,
    isLoading,
    isSuccess,
    handleSubmit,
    handleGoBack,
    handleContinueToSignIn,
  };
}

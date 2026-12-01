"use client";

import { useState, useRef, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { verifyEmailCode, requestPasswordReset } from "../api/auth.api";
import { toast } from "sonner";

export function useVerifyEmail() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";

  const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""]);
  const [resendCooldown, setResendCooldown] = useState(0);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const handleChange = (index: number, value: string) => {
    // Only accept numeric digit
    const cleaned = value.replace(/\D/g, "");
    if (!cleaned) {
      const updated = [...otp];
      updated[index] = "";
      setOtp(updated);
      return;
    }

    // Single digit
    const digit = cleaned.slice(-1);
    const updated = [...otp];
    updated[index] = digit;
    setOtp(updated);

    // Auto-focus next input
    if (index < 5 && digit) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!pastedData) return;

    const digits = pastedData.slice(0, 6).split("");
    const updated = [...otp];
    digits.forEach((d, i) => {
      if (i < 6) updated[i] = d;
    });
    setOtp(updated);

    const nextIndex = Math.min(digits.length, 5);
    inputRefs.current[nextIndex]?.focus();
  };

  const verifyMutation = useMutation({
    mutationFn: (code: string) => verifyEmailCode(email, code),
    onSuccess: () => {
      toast.success("Email verified successfully!");
      router.push(`/reset-password?email=${encodeURIComponent(email)}`);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Invalid verification code.");
    },
  });

  const resendMutation = useMutation({
    mutationFn: () => requestPasswordReset(email),
    onSuccess: () => {
      toast.success(`A new 6-digit verification code has been sent to ${email}.`);
      setResendCooldown(60);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to resend code.");
    },
  });

  const isVerifying = verifyMutation.isPending;
  const isResending = resendMutation.isPending;

  const handleVerify = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!email) {
      toast.error("Missing email. Please restart the password reset.");
      router.push("/forgot-password");
      return;
    }
    const code = otp.join("");
    if (code.length < 6) {
      toast.error("Please enter all 6 digits of your verification code.");
      return;
    }
    verifyMutation.mutate(code);
  };

  const handleResend = () => {
    if (resendCooldown > 0 || isResending || !email) return;
    resendMutation.mutate();
  };

  const handleGoBack = () => {
    router.back();
  };

  return {
    email,
    otp,
    inputRefs,
    isVerifying,
    isResending,
    resendCooldown,
    handleChange,
    handleKeyDown,
    handlePaste,
    handleVerify,
    handleResend,
    handleGoBack,
  };
}

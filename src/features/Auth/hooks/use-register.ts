"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { RegisterFormData, PrimaryFunction } from "../types/auth.types";
import {
  DEFAULT_REGISTER_DATA,
  registerUser,
  toRegisterPayload,
} from "../api/auth.api";

export function useRegister() {
  const router = useRouter();
  const [form, setForm] = useState<RegisterFormData>(DEFAULT_REGISTER_DATA);
  const [showPassword, setShowPassword] = useState(false);

  const registerMutation = useMutation({
    mutationFn: async (data: RegisterFormData) => {
      const payload = toRegisterPayload(data);
      await registerUser(payload);
      // The backend does not issue tokens on register, so sign in right away.
      const result = await signIn("credentials", {
        redirect: false,
        email: payload.email,
        password: payload.password,
      });
      if (!result || result.error) {
        throw new Error(
          "Account created, but automatic sign in failed. Please sign in manually.",
        );
      }
    },
    onSuccess: () => {
      toast.success("Account created successfully! Welcome to Vision Before Lease.");
      router.replace("/");
      router.refresh();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to create account. Please try again.");
    },
  });

  const handleRoleSelect = (role: PrimaryFunction) => {
    setForm((prev) => ({ ...prev, role }));
  };

  const handleFieldChange = (
    field: keyof RegisterFormData,
    value: string | boolean
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.agreeToTerms) {
      toast.error("Please agree to the Terms & Conditions and Privacy Policy.");
      return;
    }

    if (!form.fullName.trim()) {
      toast.error("Full Name is required.");
      return;
    }

    if (!form.company.trim()) {
      toast.error("Company / Brokerage name is required.");
      return;
    }

    if (!form.workEmail.trim() || !form.workEmail.includes("@")) {
      toast.error("Please enter a valid work email address.");
      return;
    }

    if (!form.password || form.password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    registerMutation.mutate(form);
  };

  const handleGoogleSignIn = () => {
    toast.info("Google sign-up is not available yet.");
  };

  return {
    form,
    showPassword,
    setShowPassword,
    isLoading: registerMutation.isPending,
    handleRoleSelect,
    handleFieldChange,
    handleSubmit,
    handleGoogleSignIn,
  };
}

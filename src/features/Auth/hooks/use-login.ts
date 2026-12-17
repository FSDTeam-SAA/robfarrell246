"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { LoginFormData } from "../types/auth.types";
import { DEFAULT_LOGIN_DATA } from "../api/auth.api";

function getSafeCallbackUrl() {
  if (typeof window === "undefined") return "/";
  const url = new URLSearchParams(window.location.search).get("callbackUrl");
  return url && url.startsWith("/") && !url.startsWith("//") ? url : "/";
}

export function useLogin() {
  const router = useRouter();
  const [form, setForm] = useState<LoginFormData>(DEFAULT_LOGIN_DATA);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    const error = new URLSearchParams(window.location.search).get("error");
    if (error === "AdminNotAllowed") {
      toast.error("Admin accounts must sign in through the admin dashboard.");
    }
  }, []);

  const loginMutation = useMutation({
    mutationFn: async (data: LoginFormData) => {
      const result = await signIn("credentials", {
        redirect: false,
        email: data.email.trim().toLowerCase(),
        password: data.password,
        rememberMe: data.rememberMe,
      });
      if (!result || result.error) {
        throw new Error(
          result?.error && result.error !== "CredentialsSignin"
            ? result.error
            : "Invalid email or password.",
        );
      }
      return result;
    },
    onSuccess: () => {
      toast.success("Signed in successfully! Welcome back.");
      router.replace(getSafeCallbackUrl());
      router.refresh();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to sign in. Please verify your credentials.");
    },
  });

  const handleFieldChange = (
    field: keyof LoginFormData,
    value: string | boolean
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.email || !form.email.includes("@")) {
      toast.error("Please enter a valid email address.");
      return;
    }

    if (!form.password || form.password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    loginMutation.mutate(form);
  };

  const handleGoogleSignIn = () => {
    toast.info("Google sign-in is not available yet.");
  };

  return {
    form,
    showPassword,
    setShowPassword,
    isLoading: loginMutation.isPending,
    handleFieldChange,
    handleSubmit,
    handleGoogleSignIn,
  };
}

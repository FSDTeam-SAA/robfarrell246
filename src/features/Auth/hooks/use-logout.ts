"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { logoutRequest } from "../api/auth.api";

export function useLogout() {
  const queryClient = useQueryClient();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const logout = async () => {
    setIsLoggingOut(true);
    try {
      // Invalidate the refresh token server-side; sign out locally even if it fails.
      await logoutRequest().catch(() => undefined);
      queryClient.clear();
      toast.success("Logout successful!");
      await signOut({ callbackUrl: "/login" });
    } catch {
      toast.error("Logout failed. Please try again.");
      setIsLoggingOut(false);
    }
  };

  return { logout, isLoggingOut };
}

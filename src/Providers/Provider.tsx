"use client";

import React, { useEffect } from "react";
import { SessionProvider, signOut, useSession } from "next-auth/react";

interface ProviderProps {
  children: React.ReactNode;
}

/** Signs the user out when the refresh token can no longer be renewed. */
function SessionGuard({ children }: ProviderProps) {
  const { data: session } = useSession();

  useEffect(() => {
    if (session?.error === "RefreshAccessTokenError") {
      void signOut({ callbackUrl: "/login" });
    }
  }, [session?.error]);

  return <>{children}</>;
}

export default function AuthProvider({ children }: ProviderProps) {
  return (
    <SessionProvider refetchOnWindowFocus={false}>
      <SessionGuard>{children}</SessionGuard>
    </SessionProvider>
  );
}

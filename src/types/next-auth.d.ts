import type { DefaultSession } from "next-auth";
import "next-auth/jwt";
import type { BackendRole } from "./api.types";

declare module "next-auth" {
  interface Session {
    accessToken?: string;
    error?: "RefreshAccessTokenError";
    user: {
      id: string;
      role: BackendRole;
      profileImage?: string;
    } & DefaultSession["user"];
  }

  interface User {
    id: string;
    role: BackendRole;
    profileImage?: string;
    accessToken: string;
    refreshToken: string;
    /** Ms; only set when "Remember me" was left off. */
    signedInUntil?: number;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: BackendRole;
    profileImage?: string;
    accessToken: string;
    refreshToken: string;
    accessTokenExpires: number;
    signedInUntil?: number;
    error?: "RefreshAccessTokenError";
  }
}

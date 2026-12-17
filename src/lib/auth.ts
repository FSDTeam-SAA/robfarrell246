import type { NextAuthOptions } from "next-auth";
import type { JWT } from "next-auth/jwt";
import CredentialsProvider from "next-auth/providers/credentials";
import { apiRequest } from "@/lib/api-client";
import type { BackendRole } from "@/types/api.types";

/** The sign-in call leaves from this server, so pass on which browser asked (for "Active Sessions"). */
function browserHeaders(headers?: Record<string, unknown>): Record<string, string> {
  const read = (name: string) => (typeof headers?.[name] === "string" ? (headers[name] as string) : "");
  const userAgent = read("user-agent");
  const ip = (read("x-forwarded-for").split(",")[0] || read("x-real-ip")).trim();
  return {
    ...(userAgent && { "X-Client-User-Agent": userAgent }),
    ...(ip && { "X-Client-IP": ip }),
  };
}

/** Without "Remember me" a sign-in ends after this long; with it, after next-auth's 30 days. */
const SHORT_SESSION_MS = 12 * 60 * 60 * 1000;

interface LoginResponse {
  user: {
    _id: string;
    name: string;
    email: string;
    role: BackendRole;
    profileImage?: string;
    refreshToken: string;
  };
  accessToken: string;
}

interface RefreshResponse {
  accessToken: string;
  refreshToken: string;
}

/** Reads the `exp` claim (ms) from a JWT without verifying it. */
function getTokenExpiry(token: string): number {
  try {
    const payload = JSON.parse(
      Buffer.from(token.split(".")[1], "base64url").toString("utf8"),
    );
    if (typeof payload.exp === "number") return payload.exp * 1000;
  } catch {
    // fall through
  }
  return Date.now() + 60 * 60 * 1000;
}

async function refreshAccessToken(token: JWT): Promise<JWT> {
  try {
    const { data } = await apiRequest<RefreshResponse>(
      "/auth/refresh-access-token",
      {
        method: "POST",
        body: { refreshToken: token.refreshToken },
        auth: false,
      },
    );
    return {
      ...token,
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
      accessTokenExpires: getTokenExpiry(data.accessToken),
      error: undefined,
    };
  } catch {
    return { ...token, error: "RefreshAccessTokenError" };
  }
}

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  secret: process.env.NEXTAUTH_SECRET,
  pages: { signIn: "/login", error: "/login" },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        rememberMe: { label: "Remember me", type: "checkbox" },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) return null;

        // Throwing surfaces the backend message through `signIn(...).error`.
        const { data } = await apiRequest<LoginResponse>("/auth/login", {
          method: "POST",
          body: { email: credentials.email, password: credentials.password },
          headers: browserHeaders(req.headers),
          auth: false,
        });

        if (data.user.role === "ADMIN") {
          throw new Error(
            "Admin accounts must sign in through the admin dashboard.",
          );
        }

        return {
          id: data.user._id,
          name: data.user.name,
          email: data.user.email,
          role: data.user.role,
          profileImage: data.user.profileImage,
          image: data.user.profileImage || null,
          accessToken: data.accessToken,
          refreshToken: data.user.refreshToken,
          signedInUntil: credentials.rememberMe === "false" ? Date.now() + SHORT_SESSION_MS : undefined,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        return {
          ...token,
          id: user.id,
          role: user.role,
          profileImage: user.profileImage,
          accessToken: user.accessToken,
          refreshToken: user.refreshToken,
          accessTokenExpires: getTokenExpiry(user.accessToken),
          signedInUntil: user.signedInUntil,
          error: undefined,
        };
      }

      // `useSession().update({ name, picture })` after a profile edit
      if (trigger === "update" && session) {
        if (typeof session.name === "string") token.name = session.name;
        if (typeof session.image === "string") {
          token.picture = session.image;
          token.profileImage = session.image;
        }
      }

      if (token.signedInUntil && Date.now() > token.signedInUntil) {
        return { ...token, error: "RefreshAccessTokenError" };
      }

      // Refresh one minute before expiry
      if (Date.now() < token.accessTokenExpires - 60_000) return token;
      return refreshAccessToken(token);
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken;
      session.error = token.error;
      session.user = {
        ...session.user,
        id: token.id,
        role: token.role,
        profileImage: token.profileImage,
        name: token.name,
        image: token.picture ?? token.profileImage ?? null,
      };
      return session;
    },
  },
};

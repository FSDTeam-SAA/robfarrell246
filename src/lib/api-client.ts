/**
 * Reusable fetch wrapper for the backend REST API.
 *
 * - Prefixes every call with NEXT_PUBLIC_API_URL
 * - Attaches the JWT access token (from the NextAuth session) when `auth` is true
 * - Unwraps the backend envelope `{ statusCode, success, message, data, meta }`
 * - Throws a typed `ApiError` carrying the backend message
 *
 * Native `fetch` only – no third-party HTTP client.
 */
import type { ApiEnvelope, ApiMeta } from "@/types/api.types";

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1"
).replace(/\/+$/, "");

export class ApiError extends Error {
  status: number;
  errors: { path: string; message: string }[];

  constructor(
    message: string,
    status: number,
    errors: { path: string; message: string }[] = [],
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

export type QueryParams = Record<
  string,
  string | number | boolean | null | undefined
>;

export interface ApiRequestOptions
  extends Omit<RequestInit, "body" | "headers"> {
  /** JSON-serialised unless it is `FormData`. */
  body?: unknown;
  query?: QueryParams;
  headers?: Record<string, string>;
  /** Attach the Bearer token. Defaults to true; pass false for public endpoints. */
  auth?: boolean;
  /** Explicit token (e.g. in the NextAuth `jwt` callback, where no session exists yet). */
  token?: string;
}

export interface ApiResult<T> {
  data: T;
  message: string;
  meta?: ApiMeta;
}

function buildUrl(path: string, query?: QueryParams) {
  const url = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
  if (!query) return url;
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  });
  const qs = params.toString();
  return qs ? `${url}?${qs}` : url;
}

async function resolveToken(): Promise<string | undefined> {
  // Browser only – dynamic import keeps next-auth/react out of server bundles.
  if (typeof window === "undefined") return undefined;
  const { getSession } = await import("next-auth/react");
  const session = await getSession();
  return session?.accessToken;
}

let signingOut = false;

async function handleUnauthorized() {
  if (typeof window === "undefined" || signingOut) return;
  signingOut = true;
  const { signOut } = await import("next-auth/react");
  await signOut({ callbackUrl: "/login" });
}

/** Low-level call returning data + message + meta. */
export async function apiRequest<T = unknown>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<ApiResult<T>> {
  const { body, query, headers = {}, auth = true, token, ...init } = options;

  const finalHeaders: Record<string, string> = {
    Accept: "application/json",
    ...headers,
  };

  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;
  if (body !== undefined && !isFormData) {
    finalHeaders["Content-Type"] = "application/json";
  }

  if (auth) {
    const accessToken = token ?? (await resolveToken());
    if (accessToken) finalHeaders.Authorization = `Bearer ${accessToken}`;
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), {
      ...init,
      headers: finalHeaders,
      body:
        body === undefined
          ? undefined
          : isFormData
            ? (body as FormData)
            : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(
      "Unable to reach the server. Please check your connection and try again.",
      0,
    );
  }

  let payload: Partial<ApiEnvelope<T>> & {
    errorSources?: { path: string; message: string }[];
  } = {};
  try {
    payload = await response.json();
  } catch {
    // empty / non-JSON body
  }

  if (!response.ok || payload.success === false) {
    if (response.status === 401 && auth && !token) {
      void handleUnauthorized();
    }
    const detail = payload.errorSources?.filter((e) => e.message) ?? [];
    const message =
      detail.length > 1
        ? detail.map((e) => e.message).join(", ")
        : payload.message || `Request failed (${response.status})`;
    throw new ApiError(message, response.status, detail);
  }

  return {
    data: payload.data as T,
    message: payload.message ?? "",
    meta: payload.meta,
  };
}

/** Convenience: returns just `data`. */
export async function apiFetch<T = unknown>(
  path: string,
  options?: ApiRequestOptions,
): Promise<T> {
  return (await apiRequest<T>(path, options)).data;
}

export const api = {
  get: <T>(path: string, options?: ApiRequestOptions) =>
    apiFetch<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    apiFetch<T>(path, { ...options, method: "POST", body }),
  put: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    apiFetch<T>(path, { ...options, method: "PUT", body }),
  patch: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    apiFetch<T>(path, { ...options, method: "PATCH", body }),
  delete: <T>(path: string, options?: ApiRequestOptions) =>
    apiFetch<T>(path, { ...options, method: "DELETE" }),
};

export function getErrorMessage(error: unknown, fallback = "Something went wrong.") {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

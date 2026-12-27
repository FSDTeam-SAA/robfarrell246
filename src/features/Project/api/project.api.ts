import { api, apiRequest } from "@/lib/api-client";
import type { ApiMeta } from "@/types/api.types";
import {
  AiRunSummary,
  AiRunsResponse,
  AssetKind,
  CreatePropertyAnalysisPayload,
  ProjectItem,
  MarketDto,
  ProjectStatus,
  RenderingsDto,
  SharedReportDto,
  PropertyAnalysisDto,
  PropertyAssetDto,
} from "../types/project.types";

export const STATUS_FILTERS = ["All Statuses", "Completed", "In Progress", "Draft"] as const;

const NO_IMAGE = "/assets/images/no-image.png";

/** PRP-9A3F: short code people can read out. */
export const projectCode = (id: string) => `PRP-${id.slice(-4).toUpperCase()}`;

export function statusFromBackend(status?: string | null): ProjectStatus {
  const value = (status ?? "").toLowerCase().replace(/[\s-]+/g, "_");
  if (["completed", "complete", "done", "report_ready", "partial"].includes(value)) return "Completed";
  if (["in_progress", "running", "processing", "pending", "analyzing"].includes(value)) return "In Progress";
  return "Draft";
}

/** "123 Main St, Austin, TX 78701" -> "Austin, TX" */
export function marketOf(address?: string | null): string {
  if (!address) return "Unknown";
  const parts = address.split(",").map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 3) {
    const state = parts[parts.length - 1].replace(/\d{5}(-\d{4})?/, "").trim();
    return `${parts[parts.length - 2]}, ${state || parts[parts.length - 1]}`;
  }
  return parts.length === 2 ? parts[1] : parts[0];
}

export function toProjectItem(dto: PropertyAnalysisDto): ProjectItem {
  const property = dto.property ?? {};
  const sqft = property.square_footage_sf ?? dto.lease_terms?.rentable_square_footage;
  const address = [property.address, property.state_county].filter(Boolean).join(", ");
  return {
    id: dto._id,
    name: property.suite_name || property.address || "Untitled Property",
    address: property.address || "Address not provided",
    topConcept: dto.insight?.topConcept?.name ?? "Not analyzed yet",
    footprint: sqft ? `${Number(sqft).toLocaleString("en-US")} RSF` : "—",
    status: statusFromBackend(dto.status),
    imageUrl:
      dto.insight?.coverImage ||
      dto.assets?.find((asset) => asset.kind === "main_photo")?.url ||
      NO_IMAGE,
    market: marketOf(property.address || address),
    propertyType: property.property_type || "Commercial",
    createdAt: dto.createdAt,
    code: projectCode(dto._id),
    insight: dto.insight ?? null,
  };
}

// ─── Property analyses (/property-analyses) ───

export async function fetchUserAnalyses(userId: string, limit = 100) {
  const { data, meta } = await apiRequest<PropertyAnalysisDto[]>(
    `/property-analyses/user/${userId}`,
    { query: { limit, page: 1 } },
  );
  return { items: data, meta: meta as ApiMeta | undefined };
}

export function fetchAnalysis(id: string) {
  return api.get<PropertyAnalysisDto>(`/property-analyses/${id}`);
}

export function createAnalysis(payload: CreatePropertyAnalysisPayload) {
  return api.post<PropertyAnalysisDto>("/property-analyses", payload);
}

export function updateAnalysis(id: string, payload: CreatePropertyAnalysisPayload) {
  return api.patch<PropertyAnalysisDto>(`/property-analyses/${id}`, payload);
}

export function deleteAnalysis(id: string) {
  return api.delete<null>(`/property-analyses/${id}`);
}

/** POST multipart; answers with every file of the property. */
export function uploadAssets(id: string, kind: AssetKind, files: File[]) {
  const body = new FormData();
  body.append("kind", kind);
  files.forEach((file) => body.append("files", file));
  return api.post<PropertyAssetDto[]>(`/property-analyses/${id}/assets`, body);
}

export function deleteAsset(id: string, assetId: string) {
  return api.delete<PropertyAssetDto[]>(`/property-analyses/${id}/assets/${assetId}`);
}

/** Every concept of the property with its fit, cost, space plan and renderings. */
export function fetchRenderings(id: string) {
  return api.get<RenderingsDto>(`/property-analyses/${id}/renderings`);
}

/** Census figures and competitors of the newest analysis; null before the first one. */
export function fetchMarket(id: string) {
  return api.get<MarketDto | null>(`/property-analyses/${id}/market`);
}

// ─── AI runs (/ai) ───

/** POST /ai/analysis/run – async job (202); poll GET /ai/runs/:id */
export function startAnalysisRun(propertyAnalysisId: string) {
  return api.post<AiRunSummary>("/ai/analysis/run", { propertyAnalysisId });
}

// Single-concept calls; each one uses credits.

export function requestConceptCost(propertyAnalysisId: string, conceptId: string) {
  return api.post<AiRunSummary>("/ai/cost/estimate", { propertyAnalysisId, concept_id: conceptId });
}

export function requestSpacePlan(propertyAnalysisId: string, conceptId: string) {
  return api.post<AiRunSummary>("/ai/space-plan", { propertyAnalysisId, concept_id: conceptId });
}

/** POST /ai/visualize – async job; a few versions of one photo, or one picture for each of several. */
export function requestRendering(
  propertyAnalysisId: string,
  conceptId: string,
  photos: { id: string; url: string }[],
) {
  return api.post<AiRunSummary>("/ai/visualize", {
    propertyAnalysisId,
    concept_id: conceptId,
    images: photos.map(({ id, url }) => ({ url, kind: "space_photo", image_id: id })),
  });
}

// ─── Public report link ───

export function createShareLink(id: string) {
  return api.post<{ token: string; expiresAt: string }>(`/property-analyses/${id}/share`);
}

export function removeShareLink(id: string) {
  return api.delete<null>(`/property-analyses/${id}/share`);
}

export function fetchSharedReport(token: string) {
  return api.get<SharedReportDto>(`/shared-reports/${token}`, { auth: false });
}

export function fetchAiRun(id: string) {
  return api.get<AiRunSummary>(`/ai/runs/${id}`);
}

export async function fetchAiRuns(query: { page?: number; limit?: number; module?: string; status?: string; propertyAnalysisId?: string } = {}) {
  const { data, meta } = await apiRequest<AiRunsResponse>("/ai/runs", { query });
  return { runs: data.runs, meta: meta as ApiMeta | undefined };
}

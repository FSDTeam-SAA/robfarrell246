import { api, apiRequest } from "@/lib/api-client";
import type { ApiMeta } from "@/types/api.types";
import {
  AiRunSummary,
  AiRunsResponse,
  ConceptOpportunity,
  CreatePropertyAnalysisPayload,
  ProjectItem,
  ProjectStatus,
  PropertyAnalysisDto,
} from "../types/project.types";

export const STATUS_FILTERS = ["All Statuses", "Completed", "In Progress", "Draft"] as const;

const FALLBACK_IMAGES = [
  "/assets/images/project-restaurant.png",
  "/assets/images/project-fitness.png",
  "/assets/images/project-reception.png",
];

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

function hash(value: string) {
  let h = 0;
  for (let i = 0; i < value.length; i++) h = (h * 31 + value.charCodeAt(i)) >>> 0;
  return h;
}

export function toProjectItem(dto: PropertyAnalysisDto): ProjectItem {
  const property = dto.property ?? {};
  const sqft = property.square_footage_sf ?? dto.lease_terms?.rentable_square_footage;
  const address = [property.address, property.state_county].filter(Boolean).join(", ");
  return {
    id: dto._id,
    name: property.suite_name || property.address || "Untitled Property",
    address: property.address || "Address not provided",
    topConcept:
      dto.lease_terms?.preferred_categories?.[0] ||
      dto.analysis_preferences?.business_categories ||
      "Commercial Feasibility Study",
    footprint: sqft ? `${Number(sqft).toLocaleString("en-US")} RSF` : "—",
    status: statusFromBackend(dto.status),
    imageUrl: FALLBACK_IMAGES[hash(dto._id) % FALLBACK_IMAGES.length],
    market: marketOf(property.address || address),
    propertyType: property.property_type || "Commercial",
    createdAt: dto.createdAt,
  };
}

export function toConceptOpportunities(
  concepts: { concept_id: string; name: string; score: number }[] | undefined,
): ConceptOpportunity[] {
  return (concepts ?? []).slice(0, 3).map((c, index) => ({
    rank: index + 1,
    category: c.concept_id.replace(/_/g, " ").replace(/\b\w/g, (m) => m.toUpperCase()),
    title: c.name,
    fitScore: Math.round(c.score),
  }));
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

// ─── AI runs (/ai) ───

/** POST /ai/analysis/run – async job (202); poll GET /ai/runs/:id */
export function startAnalysisRun(propertyAnalysisId: string) {
  return api.post<AiRunSummary>("/ai/analysis/run", { propertyAnalysisId });
}

export function fetchAiRun(id: string) {
  return api.get<AiRunSummary>(`/ai/runs/${id}`);
}

export async function fetchAiRuns(query: { page?: number; limit?: number; module?: string; status?: string } = {}) {
  const { data, meta } = await apiRequest<AiRunsResponse>("/ai/runs", { query });
  return { runs: data.runs, meta: meta as ApiMeta | undefined };
}

export type ProjectStatus = "Completed" | "In Progress" | "Draft";

/** View model used by the project cards / list. */
export interface ProjectItem {
  id: string;
  name: string;
  address: string;
  topConcept: string;
  footprint: string;
  status: ProjectStatus;
  imageUrl: string;
  market: string;
  propertyType: string;
  createdAt: string;
}

export type ProjectFilterStatus = "all" | ProjectStatus;

export interface ConceptOpportunity {
  rank: number;
  category: string;
  title: string;
  fitScore: number;
}

// ─── Backend DTOs ───

export interface PropertyAnalysisDto {
  _id: string;
  user?: string | { _id: string; name?: string; email?: string; role?: string };
  status: string;
  property?: {
    address?: string | null;
    suite_name?: string | null;
    state_county?: string | null;
    property_type?: string | null;
    square_footage_sf?: number | null;
    previous_tenant?: string | null;
    previous_use?: string | null;
  };
  space_condition?: Record<string, unknown>;
  systems?: Record<string, unknown>;
  lease_terms?: {
    asking_base_rent?: number | null;
    rent_calculation_unit?: string | null;
    lease_type?: string | null;
    tenant_improvement_level?: string | null;
    landlord_work_contribution?: number | null;
    rentable_square_footage?: number | null;
    desired_lease_term?: string | null;
    preferred_categories?: string[];
    excluded_categories?: string[];
    landlord_notes?: string | null;
  };
  analysis_preferences?: {
    opening_timeline?: string | null;
    preferred_tenant_quality?: string | null;
    business_categories?: string | null;
    ai_instructions?: string | null;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CreatePropertyAnalysisPayload {
  user?: string;
  status?: string;
  property?: PropertyAnalysisDto["property"];
  space_condition?: Record<string, unknown>;
  systems?: Record<string, unknown>;
  lease_terms?: PropertyAnalysisDto["lease_terms"];
  analysis_preferences?: PropertyAnalysisDto["analysis_preferences"];
}

export type AiRunStatus = "pending" | "running" | "completed" | "partial" | "failed";

export interface AiRunSummary {
  runId: string;
  module: string;
  status: AiRunStatus;
  jobId: string | null;
  propertyAnalysis: string | null;
  totalTokens: number;
  creditsCharged: number | null;
  createdAt: string;
  results?: AnalysisRunResults | null;
  errors?: { module?: string; code?: string; message?: string; retryable?: boolean }[];
  completedAt?: string | null;
}

export interface AiConcept {
  concept_id: string;
  name: string;
  score: number;
  rationale?: string;
  fit?: { overall_score: number; subscores?: Record<string, number> };
}

export interface AiCostEstimate {
  low_usd: number;
  high_usd: number;
  base_low_usd?: number;
  base_high_usd?: number;
  credits_usd?: number;
  drivers?: string[];
}

export interface AnalysisRunResults {
  market?: Record<string, unknown>;
  concepts?: AiConcept[];
  fit_score?: Record<string, unknown>;
  cost?: AiCostEstimate;
  space_plan?: Record<string, unknown>;
  report?: Record<string, string>;
}

export interface AiRunsResponse {
  runs: Omit<AiRunSummary, "results" | "errors" | "completedAt">[];
}

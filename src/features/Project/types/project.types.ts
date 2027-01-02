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
  code: string;
  insight: ProjectInsight | null;
}

/** Result summary the backend adds to each row of the property list. */
export interface ProjectInsight {
  fitScore: number | null;
  topConcept: { id: string; name: string } | null;
  location: { lat: number; lng: number } | null;
  cost: {
    lowUsd: number | null;
    highUsd: number | null;
    baseLowUsd: number | null;
    baseHighUsd: number | null;
  } | null;
  coverImage: string | null;
  completedAt: string | null;
}

export type AssetKind = "main_photo" | "additional_photo" | "floor_plan";

export interface PropertyAssetDto {
  _id: string;
  kind: AssetKind;
  url: string;
  name: string;
  size: number;
  format?: string;
}

export type ProjectFilterStatus = "all" | ProjectStatus;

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
  assets?: PropertyAssetDto[];
  shareExpiresAt?: string | null;
  /** List rows only. */
  insight?: ProjectInsight | null;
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
  conceptId?: string | null;
  topConcept?: { id: string; name: string } | null;
  fitScore?: number | null;
}

/** GET /property-analyses/:id/market */
export interface MarketArea {
  totalPopulation: number | null;
  medianHouseholdIncome: number | null;
  medianAge: number | null;
  households: number | null;
}

export interface MarketCompetitor {
  id: string;
  name: string;
  type: string | null;
  location: { lat: number; lng: number } | null;
  distanceMeters: number | null;
  durationSeconds: number | null;
}

export interface MarketDto {
  formattedAddress: string | null;
  location: { lat: number; lng: number } | null;
  acsYear: number | null;
  tract: MarketArea;
  county: MarketArea;
  competitorCountsByRadius: { miles: number; count: number }[];
  /** Most businesses one search returns: a count this high means "at least". */
  competitorCountLimit?: number | null;
  competitors: MarketCompetitor[];
  summary: string | null;
  completedAt: string | null;
}

/** GET /property-analyses/:id/renderings */
export interface RenderingDto {
  runId: string;
  conceptId: string | null;
  label: string | null;
  description: string | null;
  images: { url: string; sourceUrl: string | null; sourceKind: string | null }[];
  completedAt: string | null;
}

export interface SpaceZone {
  id: string;
  label: string;
  sqft: number;
  ratio: number;
}

export interface FitScoreResult {
  concept_id?: string;
  overall_score: number;
  subscores?: Record<string, number>;
  normalized_weights?: Record<string, number>;
  strengths?: string[];
  weaknesses?: string[];
  risks?: string[];
  reasons?: string[];
}

/** A fit score as `/renderings` sends it: the factors are a list, not an object. */
export interface RenderingFit {
  subscores?: { key: string; score: number | null; weight: number | null }[];
  strengths?: string[];
  weaknesses?: string[];
  risks?: string[];
  reasons?: string[];
}

/** The newest rendering request of a concept; null when none was made. */
export interface RenderingState {
  runId: string | null;
  status: "running" | "completed" | "failed";
  /** Why it failed, in plain words. */
  reason: string | null;
  requestedAt: string | null;
}

export interface RenderingConcept {
  conceptId: string;
  rank: number;
  name: string | null;
  rationale: string | null;
  fitScore: number | null;
  fit: RenderingFit | null;
  cost: {
    lowUsd: number | null;
    highUsd: number | null;
    creditsUsd: number | null;
    baseLowUsd: number | null;
    baseHighUsd: number | null;
    conditionMultiplier: number | null;
    drivers: string[];
  } | null;
  spacePlan: { totalSqft: number | null; zones: SpaceZone[]; workflowNotes: string[] } | null;
  rendering?: RenderingState | null;
  visualizations: RenderingDto[];
}

export interface RenderingsDto {
  concepts: RenderingConcept[];
  unassignedVisualizations: RenderingDto[];
}

/** GET /shared-reports/:token – public, without the owner's email or notes. */
export interface SharedReportDto {
  analysis: Pick<
    PropertyAnalysisDto,
    "_id" | "status" | "property" | "space_condition" | "systems" | "lease_terms" | "createdAt" | "updatedAt"
  > & { assets: Pick<PropertyAssetDto, "_id" | "kind" | "url" | "name">[] };
  preparedBy: { companyName: string | null; companyLogo: string | null };
  run: { results: AnalysisRunResults | null; completedAt: string | null } | null;
  renderings: RenderingsDto;
  expiresAt: string;
}

export interface AiConcept {
  concept_id: string;
  name: string;
  score: number;
  rationale?: string;
  fit?: FitScoreResult;
  /** The owner asked for this concept or its category. */
  preferred?: boolean;
  size_note?: string | null;
  cost?: AiCostEstimate | null;
}

/** A requested concept that is not recommended, and why. */
export interface ConceptNote {
  concept_id: string;
  name: string;
  reason: string;
}

/** How the ranking answered the owner's preferred categories. */
export interface ConceptPreferences {
  requested: string[];
  not_fitting: ConceptNote[];
  /** Fit the space but are not among the recommended ones; absent in older runs. */
  also_fit?: ConceptNote[];
}

export interface AiCostEstimate {
  concept_id?: string;
  condition_multiplier?: number;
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
  preferences?: ConceptPreferences;
  fit_score?: FitScoreResult;
  cost?: AiCostEstimate;
  space_plan?: Record<string, unknown>;
  report?: Record<string, string>;
  /** Answer to the AI instructions; never part of a shared report. */
  owner_notes_reply?: string | null;
}

export interface AiRunsResponse {
  runs: Omit<AiRunSummary, "results" | "errors">[];
}

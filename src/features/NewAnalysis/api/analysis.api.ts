import {
  createAnalysis,
  startAnalysisRun,
  updateAnalysis,
} from "@/features/Project/api/project.api";
import type {
  AnalysisRunResults,
  CreatePropertyAnalysisPayload,
  PropertyAnalysisDto,
} from "@/features/Project/types/project.types";
import { api } from "@/lib/api-client";
import type {
  AnalysisFormData,
  ConceptCardData,
  SystemAnswers,
  SystemKey,
} from "../types/analysis.types";
import { CONCEPT_CATALOG, SYSTEMS } from "./analysis.options";

const emptySystem = (): SystemAnswers => ({
  responsibility: "",
  condition: "",
  work_needed: [],
  final_answer: "",
  existing_service: "",
  tonnage: "",
  existing_units: "",
  additional_capacity: "",
});

export function createEmptyForm(): AnalysisFormData {
  return {
    address: "",
    suiteName: "",
    squareFootage: "",
    spaceType: "vacant_space",
    previousUse: "",
    currentCondition: "",
    ceilingHeight: "",
    parking: "",
    signage: "",
    zoning: "",
    systems: {
      plumbing: emptySystem(),
      hvac: emptySystem(),
      electrical: emptySystem(),
      fire_protection: emptySystem(),
      gas: emptySystem(),
    },
    mainPhotos: [],
    additionalPhotos: [],
    floorPlans: [],
    askingRent: "",
    leaseType: "",
    rentUnit: "per_sf_year",
    tiAllowance: "",
    landlordContribution: "",
    leaseTerm: "",
    preferredCategories: [],
    excludedCategories: [],
    landlordNotes: "",
    openingTimeline: "",
    tenantQuality: "",
    businessCategories: "",
    aiInstructions: "",
  };
}

// ─── Address helpers ───

const STATE_NAMES: Record<string, string> = {
  AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California",
  CO: "Colorado", CT: "Connecticut", DE: "Delaware", DC: "District of Columbia",
  FL: "Florida", GA: "Georgia", HI: "Hawaii", ID: "Idaho", IL: "Illinois",
  IN: "Indiana", IA: "Iowa", KS: "Kansas", KY: "Kentucky", LA: "Louisiana",
  ME: "Maine", MD: "Maryland", MA: "Massachusetts", MI: "Michigan", MN: "Minnesota",
  MS: "Mississippi", MO: "Missouri", MT: "Montana", NE: "Nebraska", NV: "Nevada",
  NH: "New Hampshire", NJ: "New Jersey", NM: "New Mexico", NY: "New York",
  NC: "North Carolina", ND: "North Dakota", OH: "Ohio", OK: "Oklahoma", OR: "Oregon",
  PA: "Pennsylvania", RI: "Rhode Island", SC: "South Carolina", SD: "South Dakota",
  TN: "Tennessee", TX: "Texas", UT: "Utah", VT: "Vermont", VA: "Virginia",
  WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming",
};

/** "1601 S Congress Ave, Austin, TX 78704" -> street / locality / state name. */
export function parseAddress(address: string) {
  const parts = address.split(",").map((p) => p.trim()).filter(Boolean);
  const street = parts[0] ?? "";
  const locality = parts.slice(1).join(", ");
  const last = parts[parts.length - 1] ?? "";
  const code = last.match(/\b([A-Za-z]{2})\b(?:\s+\d{5}(?:-\d{4})?)?$/)?.[1]?.toUpperCase();
  const city = parts.length >= 3 ? parts[parts.length - 2] : "";
  return {
    street,
    locality,
    city,
    stateName: code ? STATE_NAMES[code] : undefined,
  };
}

// ─── Form <-> backend DTO ───

const toNumber = (value: string) => {
  const n = Number(String(value).replace(/[^0-9.]/g, ""));
  return value.trim() && Number.isFinite(n) ? n : undefined;
};
const orUndefined = (value: string) => (value.trim() ? value.trim() : undefined);

const SYSTEM_NOTES_MARKER = "\n\n[Property system notes]";

function systemNotes(form: AnalysisFormData) {
  const hvac = form.systems.hvac;
  const notes = [
    hvac.tonnage.trim() && `HVAC tonnage of existing unit(s): ${hvac.tonnage.trim()}.`,
    form.systems.plumbing.responsibility && `Plumbing responsibility: ${form.systems.plumbing.responsibility}.`,
    form.mainPhotos.length + form.additionalPhotos.length > 0 &&
      `${form.mainPhotos.length + form.additionalPhotos.length} property photo(s) provided.`,
    form.floorPlans.length > 0 && `Architectural floor plan provided (${form.floorPlans[0].name}).`,
  ].filter(Boolean);
  return notes.length ? `${SYSTEM_NOTES_MARKER} ${notes.join(" ")}` : "";
}

/** Maps the wizard form to the backend `CreatePropertyAnalysisDto`. */
export function toAnalysisPayload(
  form: AnalysisFormData,
  userId: string,
  status = "draft",
): CreatePropertyAnalysisPayload {
  const sqft = toNumber(form.squareFootage);
  const { stateName } = parseAddress(form.address);
  const s = form.systems;
  const units = parseInt(s.hvac.existing_units, 10);

  return {
    user: userId,
    status,
    property: {
      address: form.address.trim(),
      suite_name: form.suiteName.trim(),
      state_county: stateName ?? null,
      property_type: form.spaceType,
      square_footage_sf: sqft ?? null,
      previous_use: orUndefined(form.previousUse) ?? null,
    },
    space_condition: {
      current_condition: orUndefined(form.currentCondition),
      ceiling_height_ft: toNumber(form.ceilingHeight),
      parking_availability: orUndefined(form.parking),
      signage_availability: orUndefined(form.signage),
      zoning_permitted_use: orUndefined(form.zoning),
    },
    systems: {
      plumbing: {
        condition: orUndefined(s.plumbing.condition),
        work_needed: s.plumbing.work_needed,
        requires_additional_plumbing: orUndefined(s.plumbing.final_answer),
      },
      hvac: {
        responsibility: orUndefined(s.hvac.responsibility),
        condition: orUndefined(s.hvac.condition),
        existing_units: Number.isFinite(units) ? units : undefined,
        additional_capacity_required: orUndefined(s.hvac.additional_capacity),
        work_needed: s.hvac.work_needed,
      },
      electrical: {
        responsibility: orUndefined(s.electrical.responsibility),
        existing_service: orUndefined(s.electrical.existing_service),
        condition: orUndefined(s.electrical.condition),
        work_needed: s.electrical.work_needed,
        preferred_upgrade: orUndefined(s.electrical.final_answer),
      },
      fire_protection: {
        responsibility: orUndefined(s.fire_protection.responsibility),
        condition: orUndefined(s.fire_protection.condition),
        // "none" lets the backend mapper read has_sprinkler = false
        sprinkler_status:
          s.fire_protection.final_answer === "Not Sprinklered"
            ? "none"
            : orUndefined(s.fire_protection.final_answer),
        work_needed: s.fire_protection.work_needed,
      },
      gas: {
        condition: orUndefined(s.gas.condition),
        work_needed: s.gas.work_needed,
        requires_natural_gas: orUndefined(s.gas.final_answer),
      },
    },
    lease_terms: {
      asking_base_rent: toNumber(form.askingRent) ?? null,
      rent_calculation_unit: form.rentUnit || null,
      lease_type: orUndefined(form.leaseType) ?? null,
      tenant_improvement_level: orUndefined(form.tiAllowance) ?? null,
      landlord_work_contribution: toNumber(form.landlordContribution) ?? null,
      rentable_square_footage: sqft ?? null,
      desired_lease_term: orUndefined(form.leaseTerm) ?? null,
      preferred_categories: form.preferredCategories,
      excluded_categories: form.excludedCategories,
      landlord_notes: orUndefined(form.landlordNotes) ?? null,
    },
    analysis_preferences: {
      opening_timeline: orUndefined(form.openingTimeline) ?? null,
      preferred_tenant_quality: orUndefined(form.tenantQuality) ?? null,
      business_categories: orUndefined(form.businessCategories) ?? null,
      ai_instructions: `${form.aiInstructions.trim()}${systemNotes(form)}`.trim() || null,
    },
  };
}

const str = (value: unknown) => (value === null || value === undefined ? "" : String(value));

/** Rebuild the wizard form from a saved draft (`?id=` resumes it). */
export function fromAnalysisDto(dto: PropertyAnalysisDto): AnalysisFormData {
  const form = createEmptyForm();
  const p = dto.property ?? {};
  const space = (dto.space_condition ?? {}) as Record<string, unknown>;
  const systems = (dto.systems ?? {}) as Record<string, Record<string, unknown>>;
  const lease = dto.lease_terms ?? {};
  const prefs = dto.analysis_preferences ?? {};

  const system = (key: SystemKey, finalField?: string): SystemAnswers => {
    const raw = systems[key] ?? {};
    return {
      ...emptySystem(),
      responsibility: str(raw.responsibility),
      condition: str(raw.condition),
      work_needed: Array.isArray(raw.work_needed) ? (raw.work_needed as string[]) : [],
      final_answer: finalField ? str(raw[finalField]) : "",
      existing_service: str(raw.existing_service),
    };
  };

  const fire = system("fire_protection", "sprinkler_status");
  if (fire.final_answer === "none") fire.final_answer = "Not Sprinklered";
  const hvac = system("hvac");
  const units = Number(systems.hvac?.existing_units);
  hvac.existing_units = Number.isFinite(units) && units > 0 ? `${units} Unit${units === 1 ? "" : "s"}` : "";
  hvac.additional_capacity = str(systems.hvac?.additional_capacity_required);

  const [instructions] = str(prefs.ai_instructions).split(SYSTEM_NOTES_MARKER);

  return {
    ...form,
    address: str(p.address),
    suiteName: str(p.suite_name),
    squareFootage: str(p.square_footage_sf ?? lease.rentable_square_footage),
    spaceType: str(p.property_type) || form.spaceType,
    previousUse: str(p.previous_use ?? p.previous_tenant),
    currentCondition: str(space.current_condition),
    ceilingHeight: str(space.ceiling_height_ft),
    parking: str(space.parking_availability),
    signage: str(space.signage_availability),
    zoning: str(space.zoning_permitted_use),
    systems: {
      plumbing: system("plumbing", "requires_additional_plumbing"),
      hvac,
      electrical: system("electrical", "preferred_upgrade"),
      fire_protection: fire,
      gas: system("gas", "requires_natural_gas"),
    },
    askingRent: str(lease.asking_base_rent),
    leaseType: str(lease.lease_type),
    rentUnit: str(lease.rent_calculation_unit) || form.rentUnit,
    tiAllowance: str(lease.tenant_improvement_level),
    landlordContribution: str(lease.landlord_work_contribution),
    leaseTerm: str(lease.desired_lease_term),
    preferredCategories: lease.preferred_categories ?? [],
    excludedCategories: lease.excluded_categories ?? [],
    landlordNotes: str(lease.landlord_notes),
    openingTimeline: str(prefs.opening_timeline),
    tenantQuality: str(prefs.preferred_tenant_quality),
    businessCategories: str(prefs.business_categories),
    aiInstructions: instructions.trim(),
  };
}

/** Create the draft the first time, then keep patching the same record. */
export async function saveDraft(
  form: AnalysisFormData,
  userId: string,
  analysisId: string | null,
  status = "draft",
) {
  const payload = toAnalysisPayload(form, userId, status);
  return analysisId ? updateAnalysis(analysisId, payload) : createAnalysis(payload);
}

/**
 * 1. POST|PATCH /property-analyses – store the property
 * 2. POST /ai/analysis/run         – start the async AI job (poll GET /ai/runs/:id)
 * 3. PATCH /property-analyses      – mark it in progress
 */
export async function submitAnalysis(
  form: AnalysisFormData,
  userId: string,
  analysisId: string | null,
) {
  const analysis = await saveDraft(form, userId, analysisId);
  const run = await startAnalysisRun(analysis._id);
  await updateAnalysis(analysis._id, { status: "in_progress" }).catch(() => undefined);
  return { analysis, run };
}

// ─── Single-concept AI calls (Generate Another Concept) ───

interface FitResult {
  concept_id?: string;
  overall_score?: number;
  subscores?: Record<string, number>;
  strengths?: string[];
  weaknesses?: string[];
  risks?: string[];
  reasons?: string[];
}

interface CostResult {
  concept_id?: string;
  low_usd?: number;
  high_usd?: number;
}

interface ModuleRun<T> {
  status: string;
  results?: T | null;
}

export function runFitScore(propertyAnalysisId: string, conceptId: string) {
  return api.post<ModuleRun<FitResult>>("/ai/fit-score", { propertyAnalysisId, concept_id: conceptId });
}

export function runCostEstimate(propertyAnalysisId: string, conceptId: string) {
  return api.post<ModuleRun<CostResult>>("/ai/cost/estimate", {
    propertyAnalysisId,
    concept_id: conceptId,
  });
}

// ─── AI results -> concept cards ───

const usdK = (value: number) =>
  value >= 1_000_000 ? `$${(value / 1_000_000).toFixed(1)}M` : `$${Math.round(value / 1000)}K`;

function demandLabel(score?: number) {
  if (score === undefined) return "—";
  if (score >= 80) return "Very High";
  if (score >= 65) return "High";
  if (score >= 50) return "Moderate to High";
  if (score >= 35) return "Moderate";
  return "Low";
}

export function conceptImage(conceptId: string) {
  const id = conceptId.toLowerCase();
  if (/(fitness|spa|salon|nail|therapy|chiro|gym|yoga|pilates)/.test(id)) return "/assets/images/project-fitness.png";
  if (/(medical|dental|clinic|vet|pharmacy|health)/.test(id)) return "/assets/images/project-reception.png";
  if (/(restaurant|bar|pizza|bakery|coffee|cafe|brew|food)/.test(id)) return "/assets/images/project-restaurant.png";
  return "/assets/images/taproom-interior.png";
}

export function conceptName(conceptId: string) {
  return (
    CONCEPT_CATALOG.find((c) => c.value === conceptId)?.label ??
    conceptId.replace(/_/g, " ").replace(/\b\w/g, (m) => m.toUpperCase())
  );
}

interface CardInputs {
  conceptId: string;
  name: string;
  score: number;
  rationale?: string | null;
  fit?: FitResult | null;
  cost?: CostResult | null;
  competitorCount?: number;
}

export function buildConceptCard(input: CardInputs, form: AnalysisFormData): ConceptCardData {
  const { fit, cost } = input;
  const sqft = toNumber(form.squareFootage) ?? 0;
  const tiTotal = (toNumber(form.tiAllowance) ?? 0) * sqft;
  const demand = fit?.subscores?.demographic_match;
  const physical = fit?.subscores?.physical_fit;

  let buildOut = "Estimate in workspace";
  let netInvestment = "Estimate in workspace";
  if (cost?.low_usd !== undefined && cost?.high_usd !== undefined) {
    const range = `${usdK(cost.low_usd)}–${usdK(cost.high_usd)}`;
    buildOut = sqft
      ? `$${Math.round(cost.low_usd / sqft)} - $${Math.round(cost.high_usd / sqft)} / SF (${range})`
      : range;
    const net = Math.max(cost.low_usd - tiTotal, 0);
    netInvestment = tiTotal > 0 ? `${usdK(net)} (Net after ${usdK(tiTotal)} TI)` : usdK(net);
  }

  const competitors =
    input.competitorCount !== undefined ? ` (${input.competitorCount} competitors nearby)` : "";

  return {
    conceptId: input.conceptId,
    name: input.name,
    fitScore: Math.round(input.score),
    summary: input.rationale || fit?.reasons?.[0] || "AI-ranked tenant concept for this space.",
    marketDemand: `${demandLabel(demand)}${demand !== undefined ? competitors : ""}`,
    spaceCompatibility: physical !== undefined ? `${Math.round(physical)}% Physical Fit` : "—",
    buildOut,
    netInvestment,
    strength: fit?.strengths?.[0] || fit?.reasons?.[0] || "—",
    risk: fit?.risks?.[0] || fit?.weaknesses?.[0] || "—",
    imageUrl: conceptImage(input.conceptId),
  };
}

/** Top 3 concepts from a finished `analysis_run`. Cost is only priced for the lead concept. */
export function conceptCardsFromResults(
  results: AnalysisRunResults | null | undefined,
  form: AnalysisFormData,
): ConceptCardData[] {
  const concepts = (results?.concepts ?? []) as Array<{
    concept_id: string;
    name: string;
    score: number;
    rationale?: string | null;
    fit?: FitResult;
  }>;
  const cost = results?.cost as CostResult | undefined;
  const competitors = (results?.market as { competitors?: unknown[] } | undefined)?.competitors;

  return concepts.slice(0, 3).map((c) =>
    buildConceptCard(
      {
        conceptId: c.concept_id,
        name: c.name,
        score: c.score,
        rationale: c.rationale,
        fit: c.fit,
        cost: cost?.concept_id === c.concept_id ? cost : null,
        competitorCount: competitors?.length,
      },
      form,
    ),
  );
}

// ─── Review helpers ───

/** Share of the key wizard inputs that are filled in (Review "Information Complete"). */
export function completeness(form: AnalysisFormData) {
  const checks = [
    form.address,
    form.suiteName,
    form.squareFootage,
    form.spaceType,
    form.previousUse,
    form.currentCondition,
    form.ceilingHeight,
    form.parking,
    form.signage,
    form.zoning,
    ...SYSTEMS.map((s) => form.systems[s.key].condition),
    form.mainPhotos.length ? "y" : "",
    form.askingRent,
    form.leaseType,
    form.tiAllowance,
    form.leaseTerm,
    form.preferredCategories.length ? "y" : "",
    form.openingTimeline,
    form.tenantQuality,
    form.businessCategories,
  ];
  return Math.round((checks.filter((v) => String(v).trim()).length / checks.length) * 100);
}

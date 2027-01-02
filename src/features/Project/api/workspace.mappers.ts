import {
  CONCEPT_CATALOG,
  OPENING_TIMELINES,
  SPACE_CONDITIONS,
  SPACE_TYPES,
  SYSTEMS,
  type Option,
} from "@/features/NewAnalysis/api/analysis.options";
import { formatUsd, isFiniteNumber } from "@/lib/format";
import type { LatLng } from "@/lib/google-maps";
import type {
  AnalysisRunResults,
  FitScoreResult,
  MarketArea,
  MarketCompetitor,
  MarketDto,
  PropertyAnalysisDto,
  PropertyAssetDto,
  RenderingConcept,
  RenderingFit,
  RenderingsDto,
} from "../types/project.types";

/**
 * Turns the stored property, one analysis run and its renderings into what the workspace
 * tabs and the report show. Anything without a source stays null; nothing is estimated here.
 */

export const ANALYSIS_TABS = [
  { id: "overview", label: "Overview" },
  { id: "compare", label: "Compare Concepts" },
  { id: "ai-renderings", label: "AI Renderings" },
  { id: "market-demographics", label: "Market & Demographics" },
  { id: "competition-pois", label: "Competition & POIs" },
  { id: "budget-investment", label: "Budget & Investment" },
  { id: "assumptions", label: "Assumptions" },
  { id: "fit-score", label: "Fit Score" },
  { id: "report-preview", label: "Report Preview" },
  { id: "version-history", label: "Version History" },
] as const;
export type AnalysisTabId = (typeof ANALYSIS_TABS)[number]["id"];

export const RADIUS_RINGS = ["0.5 Mile", "1 Mile", "3 Mile", "5 Mile"] as const;
export type RadiusRing = (typeof RADIUS_RINGS)[number];
export const ringMiles = (ring: RadiusRing) => parseFloat(ring);

const METERS_PER_MILE = 1609.344;
export const milesToMeters = (miles: number) => miles * METERS_PER_MILE;

type Raw = Record<string, unknown>;
const asObject = (value: unknown): Raw =>
  value && typeof value === "object" && !Array.isArray(value) ? (value as Raw) : {};
const asList = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
const asNumber = (value: unknown) => (isFiniteNumber(value) ? value : null);
const asText = (value: unknown) => (typeof value === "string" && value.trim() ? value.trim() : null);
const asPoint = (value: unknown): LatLng | null => {
  const { lat, lng } = asObject(value);
  return isFiniteNumber(lat) && isFiniteNumber(lng) ? { lat, lng } : null;
};

const labelOf = (options: Option[], value?: string | null) =>
  value ? (options.find((option) => option.value === value)?.label ?? titleCase(value)) : null;

export const titleCase = (value: string) =>
  value.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

// ─── Concepts ───

const CONCEPT_CATEGORIES: [RegExp, string][] = [
  [/restaurant|coffee|bakery|bar_|pizza/, "Food & Beverage"],
  [/fitness/, "Fitness"],
  [/salon|spa/, "Beauty & Personal Care"],
  [/medical|dental|therapy|pharmacy/, "Medical & Wellness"],
  [/veterinary|pet/, "Pet Care"],
  [/store|apparel/, "Retail"],
  [/laundromat/, "Service"],
];

export const conceptCategory = (conceptId: string) =>
  CONCEPT_CATEGORIES.find(([pattern]) => pattern.test(conceptId))?.[1] ?? "Commercial";

const conceptLabel = (conceptId: string) =>
  CONCEPT_CATALOG.find((option) => option.value === conceptId)?.label ?? titleCase(conceptId);

/** The factors of a fit score: what the analysis itself stores. */
export type ConceptFit = Omit<FitScoreResult, "overall_score">;

export interface WorkspaceConcept extends Omit<RenderingConcept, "name" | "fit"> {
  name: string;
  fit: ConceptFit | null;
  category: string;
}

// ─── Market ───

const toArea = (raw: unknown): MarketArea => {
  const area = asObject(raw);
  return {
    totalPopulation: asNumber(area.total_population),
    medianHouseholdIncome: asNumber(area.median_household_income),
    medianAge: asNumber(area.median_age),
    households: asNumber(area.households),
  };
};

export function marketOfRun(results: AnalysisRunResults | null | undefined): MarketDto | null {
  if (!results?.market) return null;
  const raw = asObject(results.market);
  const demographics = asObject(raw.demographics);
  const routes = asList(raw.routes).map(asObject);
  return {
    formattedAddress: asText(raw.formatted_address),
    location: asPoint(raw.location),
    acsYear: asNumber(demographics.acs_year),
    tract: toArea(demographics.tract),
    county: toArea(demographics.county),
    // Keys look like "0.5_miles".
    competitorCountsByRadius: Object.entries(asObject(raw.competitor_counts_by_radius))
      .map(([key, count]) => ({ miles: parseFloat(key), count: asNumber(count) ?? 0 }))
      .filter((row) => Number.isFinite(row.miles))
      .sort((a, b) => a.miles - b.miles),
    competitorCountLimit: asNumber(raw.competitor_count_limit),
    competitors: asList(raw.competitors)
      .map(asObject)
      .map((place, index) => {
        const route = routes.find((item) => item.destination_index === index);
        return {
          id: asText(place.place_id) ?? String(index),
          name: asText(place.name) ?? "Unnamed business",
          type: asText(place.primary_type),
          location: asPoint(place.location),
          distanceMeters: asNumber(route?.distance_meters),
          durationSeconds: asNumber(route?.duration_seconds),
        };
      }),
    summary: asText(raw.summary),
    completedAt: null,
  };
}

/** Straight-line miles between two points. */
export function milesBetween(a: LatLng, b: LatLng) {
  const rad = (degrees: number) => (degrees * Math.PI) / 180;
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 2 * 3958.8 * Math.asin(Math.sqrt(h));
}

export interface Competitor extends MarketCompetitor {
  typeLabel: string;
  miles: number | null;
}

/** Competitors with their distance from the property, nearest first. */
export function competitorsOf(market: MarketDto | null): Competitor[] {
  if (!market) return [];
  return market.competitors
    .map((place) => ({
      ...place,
      typeLabel: place.type ? titleCase(place.type) : "Business",
      miles:
        market.location && place.location
          ? milesBetween(market.location, place.location)
          : place.distanceMeters !== null
            ? place.distanceMeters / METERS_PER_MILE
            : null,
    }))
    .sort((a, b) => (a.miles ?? Infinity) - (b.miles ?? Infinity));
}

/** The search covers three miles, so a wider ring has no count. */
export const countWithin = (market: MarketDto | null, miles: number) =>
  market?.competitorCountsByRadius.find((row) => row.miles === miles)?.count ?? null;

/** Google Places returns no more than this per search. */
const DEFAULT_COUNT_LIMIT = 20;

/** "7", or "20+" when the search returned as many businesses as it can. */
export const formatCompetitorCount = (count: number, limit?: number | null) =>
  count >= (limit ?? DEFAULT_COUNT_LIMIT) ? `${count}+` : String(count);

export const formatMiles = (miles: number | null) => (miles === null ? "—" : `${miles.toFixed(2)} mi`);
export const formatDrive = (seconds: number | null) =>
  seconds === null ? "—" : `${Math.max(1, Math.round(seconds / 60))} min`;

// ─── Report text ───

export interface ReportNarrative {
  executiveSummary: string | null;
  market: string | null;
  fit: string | null;
  cost: string | null;
  spacePlan: string | null;
  risks: string | null;
}

/** The AI service sends this sentence when it could not write a section. */
const NO_NARRATIVE = /^narrative unavailable/i;

function narrativeOf(report: AnalysisRunResults["report"]): ReportNarrative {
  const read = (key: string) => {
    const text = asText(report?.[key]);
    return text && !NO_NARRATIVE.test(text) ? text : null;
  };
  return {
    executiveSummary: read("executive_summary"),
    market: read("market"),
    fit: read("fit"),
    cost: read("cost"),
    spacePlan: read("space_plan"),
    risks: read("risks"),
  };
}

// ─── Building systems ───

export type SystemTone = "success" | "brand" | "warning" | "neutral";

export interface SystemAudit {
  key: string;
  label: string;
  /** REUSE, REPAIR, UPGRADE, NEW … "NOT SET" when the question was skipped. */
  status: string;
  tone: SystemTone;
  condition: string | null;
  description: string | null;
  responsibility: string | null;
  facts: [label: string, value: string][];
}

const STATUS_TONES: Record<string, SystemTone> = {
  REUSE: "success",
  REPAIR: "brand",
  UPGRADE: "warning",
  REPLACE: "warning",
  REBUILD: "warning",
  NEW: "warning",
};

export function systemAudits(systems: Record<string, unknown> | undefined): SystemAudit[] {
  return SYSTEMS.map((definition) => {
    const raw = asObject(systems?.[definition.key]);
    const chosen = definition.conditions.find((item) => item.value === raw.condition);
    const status = chosen?.status ?? "NOT SET";
    const units = asNumber(raw.existing_units);
    const work = asList(raw.work_needed).filter((item): item is string => typeof item === "string");
    const sprinkler = asText(raw.sprinkler_status);
    const facts: [string, string | null][] = [
      ["Existing service", asText(raw.existing_service)],
      ["Preferred upgrade", asText(raw.preferred_upgrade)],
      ["Existing units", units ? String(units) : null],
      ["Extra capacity needed", asText(raw.additional_capacity_required)],
      ["Sprinklers", sprinkler === "none" ? "Not Sprinklered" : sprinkler],
      ["More plumbing needed", asText(raw.requires_additional_plumbing)],
      ["Natural gas needed", asText(raw.requires_natural_gas)],
      ["Work needed", work.join(", ") || null],
    ];
    return {
      key: definition.key,
      label: definition.label,
      status,
      tone: STATUS_TONES[status] ?? "neutral",
      condition: chosen?.title ?? null,
      description: chosen?.description ?? null,
      responsibility: asText(raw.responsibility),
      facts: facts.filter((fact): fact is [string, string] => !!fact[1]),
    };
  });
}

// ─── Workspace ───

/** A shared report carries less than the owner's record. */
export type WorkspaceAnalysis = Pick<
  PropertyAnalysisDto,
  "_id" | "property" | "space_condition" | "systems" | "lease_terms" | "analysis_preferences"
> & { assets?: Pick<PropertyAssetDto, "_id" | "kind" | "url" | "name">[] };

export interface LeaseFacts {
  baseRent: number | null;
  /** "$44/SF", "$3.50/SF/mo", "$9,000/mo" … as the owner entered it. */
  rentLabel: string | null;
  annualRent: number | null;
  leaseType: string | null;
  tiPsf: number | null;
  landlordWork: number | null;
  term: string | null;
}

export interface Workspace {
  analysis: WorkspaceAnalysis;
  name: string;
  address: string;
  city: string | null;
  sqft: number | null;
  spaceType: string | null;
  condition: string | null;
  lease: LeaseFacts;
  openingTimeline: string | null;
  audits: SystemAudit[];
  photos: { id: string; url: string; name: string }[];
  mainPhoto: string | null;
  concepts: WorkspaceConcept[];
  market: MarketDto | null;
  competitors: Competitor[];
  narrative: ReportNarrative;
  instructionsReply: string | null;
  completedAt: string | null;
  partial: boolean;
  version: string | null;
  preparedBy: { companyName: string | null; companyLogo: string | null };
}

const RENT_SUFFIX: Record<string, string> = {
  per_sf_year: "/SF",
  per_sf_month: "/SF/mo",
  per_month: "/mo",
  per_year: "/yr",
};

/** "$45/SF" -> 45, "0" -> 0; "Turnkey" has no usable amount. */
export function tiPerSqft(value: unknown) {
  const amount = String(value ?? "").replace(/,/g, "").match(/\d+(?:\.\d+)?/)?.[0];
  return amount === undefined ? null : Number(amount);
}

/** "$45/SF", "$0/SF" when the landlord offers none, null when it was not answered. */
export const formatTi = ({ tiPsf }: Pick<LeaseFacts, "tiPsf">) => (tiPsf === null ? null : `$${tiPsf}/SF`);

function annualRent(rent: number | null, unit: string | null | undefined, sqft: number | null) {
  if (rent === null) return null;
  if (unit === "per_month") return rent * 12;
  if (unit === "per_year") return rent;
  return sqft ? rent * sqft * (unit === "per_sf_month" ? 12 : 1) : null;
}

function leaseFacts(lease: PropertyAnalysisDto["lease_terms"], sqft: number | null): LeaseFacts {
  const baseRent = asNumber(lease?.asking_base_rent);
  return {
    baseRent,
    rentLabel:
      baseRent === null
        ? null
        : `$${baseRent.toLocaleString("en-US")}${RENT_SUFFIX[lease?.rent_calculation_unit ?? ""] ?? "/SF"}`,
    annualRent: annualRent(baseRent, lease?.rent_calculation_unit, sqft),
    leaseType: asText(lease?.lease_type)?.toUpperCase() ?? null,
    tiPsf: tiPerSqft(lease?.tenant_improvement_level),
    landlordWork: asNumber(lease?.landlord_work_contribution) || null,
    term: asText(lease?.desired_lease_term),
  };
}

/**
 * Concepts of one run. Figures worked out later for a single concept (cost, space plan) live in
 * `renderings` and only belong to the newest run.
 */
function conceptsOf(
  results: AnalysisRunResults | null | undefined,
  renderings: RenderingsDto | null | undefined,
  isLatest: boolean,
): WorkspaceConcept[] {
  const known = new Map((renderings?.concepts ?? []).map((concept) => [concept.conceptId, concept]));
  const ranked = results?.concepts ?? [];

  const concepts = ranked.map((item, index): WorkspaceConcept => {
    const later = known.get(item.concept_id);
    const ownCost = results?.cost?.concept_id === item.concept_id ? results.cost : (item.cost ?? null);
    const plan = asObject(results?.space_plan);
    const ownPlan = plan.concept_id === item.concept_id ? plan : null;
    return {
      conceptId: item.concept_id,
      rank: index + 1,
      name: item.name || conceptLabel(item.concept_id),
      category: conceptCategory(item.concept_id),
      rationale: item.rationale ?? null,
      fitScore: isFiniteNumber(item.score) ? Math.round(item.score) : null,
      fit:
        item.fit ??
        (results?.fit_score?.concept_id === item.concept_id ? results.fit_score : null) ??
        (isLatest ? toConceptFit(later?.fit) : null),
      cost: ownCost
        ? {
            lowUsd: ownCost.low_usd,
            highUsd: ownCost.high_usd,
            creditsUsd: ownCost.credits_usd ?? null,
            baseLowUsd: ownCost.base_low_usd ?? null,
            baseHighUsd: ownCost.base_high_usd ?? null,
            conditionMultiplier: ownCost.condition_multiplier ?? null,
            drivers: ownCost.drivers ?? [],
          }
        : isLatest
          ? (later?.cost ?? null)
          : null,
      spacePlan: ownPlan
        ? {
            totalSqft: asNumber(ownPlan.total_sqft),
            zones: asList(ownPlan.zones) as NonNullable<RenderingConcept["spacePlan"]>["zones"],
            workflowNotes: asList(ownPlan.workflow_notes) as string[],
          }
        : isLatest
          ? (later?.spacePlan ?? null)
          : null,
      rendering: later?.rendering ?? null,
      visualizations: later?.visualizations ?? [],
    };
  });
  if (!isLatest) return concepts;

  // Concepts generated after the run ("Generate Another Concept").
  const listed = new Set(concepts.map((concept) => concept.conceptId));
  const added = [...known.values()]
    .filter((concept) => !listed.has(concept.conceptId))
    .map((concept, index) => ({
      ...concept,
      fit: toConceptFit(concept.fit),
      rank: concepts.length + index + 1,
      name: concept.name || conceptLabel(concept.conceptId),
      category: conceptCategory(concept.conceptId),
    }));
  return [...concepts, ...added];
}

export interface WorkspaceInput {
  analysis: WorkspaceAnalysis;
  results: AnalysisRunResults | null | undefined;
  renderings: RenderingsDto | null | undefined;
  isLatest?: boolean;
  completedAt?: string | null;
  partial?: boolean;
  version?: string | null;
  preparedBy?: Partial<Workspace["preparedBy"]>;
}

export function toWorkspace({
  analysis,
  results,
  renderings,
  isLatest = true,
  completedAt = null,
  partial = false,
  version = null,
  preparedBy,
}: WorkspaceInput): Workspace {
  const property = analysis.property ?? {};
  const address = property.address?.trim() || "Address not provided";
  const parts = address.split(",").map((part) => part.trim()).filter(Boolean);
  const photos = (analysis.assets ?? [])
    .filter((asset) => asset.kind !== "floor_plan")
    .sort((a, b) => Number(b.kind === "main_photo") - Number(a.kind === "main_photo"));
  const market = marketOfRun(results);
  const sqft = asNumber(property.square_footage_sf) ?? asNumber(analysis.lease_terms?.rentable_square_footage);
  return {
    analysis,
    name: property.suite_name || address,
    address,
    city: parts.length >= 3 ? parts[parts.length - 2] : null,
    sqft,
    spaceType: labelOf(SPACE_TYPES, property.property_type),
    condition: labelOf(SPACE_CONDITIONS, asText(analysis.space_condition?.current_condition)),
    lease: leaseFacts(analysis.lease_terms, sqft),
    openingTimeline: labelOf(OPENING_TIMELINES, analysis.analysis_preferences?.opening_timeline),
    audits: systemAudits(analysis.systems),
    photos: photos.map(({ _id, url, name }) => ({ id: _id, url, name })),
    mainPhoto: photos.find((photo) => photo.kind === "main_photo")?.url ?? null,
    concepts: conceptsOf(results, renderings, isLatest),
    market,
    competitors: competitorsOf(market),
    narrative: narrativeOf(results?.report),
    instructionsReply: results?.owner_notes_reply ?? null,
    completedAt,
    partial,
    version,
    preparedBy: {
      companyName: preparedBy?.companyName ?? null,
      companyLogo: preparedBy?.companyLogo ?? null,
    },
  };
}

export const propertySummary = ({ sqft, lease }: Workspace) =>
  [
    sqft && `${sqft.toLocaleString("en-US")} RSF`,
    lease.rentLabel && `Asking ${lease.rentLabel}${lease.leaseType ? ` ${lease.leaseType}` : ""}`,
    formatTi(lease) && `TI ${formatTi(lease)}`,
  ]
    .filter(Boolean)
    .join(" • ");

// ─── Budget ───

export interface Budget {
  /** Before landlord money. `expected` is the middle of the range. */
  gross: { low: number; expected: number; high: number };
  credits: number;
  /** Null when the two parts no longer add up to the credits the estimate used. */
  creditParts: { ti: number; landlordWork: number } | null;
  net: { low: number; expected: number; high: number };
  conditionMultiplier: number | null;
  drivers: string[];
}

export function budgetOf(concept: WorkspaceConcept | null, workspace: Workspace): Budget | null {
  const cost = concept?.cost;
  if (!cost || cost.lowUsd === null || cost.highUsd === null) return null;
  const credits = cost.creditsUsd ?? 0;
  const low = cost.baseLowUsd ?? cost.lowUsd + credits;
  const high = cost.baseHighUsd ?? cost.highUsd + credits;
  const expected = (low + high) / 2;
  const ti = (workspace.lease.tiPsf ?? 0) * (workspace.sqft ?? 0);
  const landlordWork = workspace.lease.landlordWork ?? 0;
  return {
    gross: { low, expected, high },
    credits,
    creditParts: Math.abs(ti + landlordWork - credits) < 1 ? { ti, landlordWork } : null,
    net: { low: cost.lowUsd, expected: Math.max(0, expected - credits), high: cost.highUsd },
    conditionMultiplier: cost.conditionMultiplier,
    drivers: cost.drivers,
  };
}

export const perSqft = (amount: number, sqft: number | null) =>
  sqft ? `$${Math.round(amount / sqft).toLocaleString("en-US")}/SF` : null;

// ─── Fit score ───

export interface FitFactor {
  key: string;
  label: string;
  weight: number | null;
  /** Null when this factor has no usable score. */
  score: number | null;
  note: string;
}

/** What each factor of the scoring engine compares. */
const FIT_FACTORS: Record<string, { label: string; note: string }> = {
  demographic_match: {
    label: "Demographic Fit",
    note: "Tract income, age and population against the concept's target customers",
  },
  competition: {
    label: "Competition Density",
    note: "Similar businesses within 3 miles, closer ones counting more, against what the market can carry",
  },
  physical_fit: {
    label: "Space Compatibility",
    note: "Size, ceiling height, power and plumbing against what the concept needs",
  },
  financial_fit: {
    label: "Financial Feasibility",
    note: "Asking rent against the sales this concept usually makes per square foot",
  },
  access_visibility: {
    label: "Access & Visibility",
    note: "Parking, signage, frontage and corner position",
  },
};

/** Turns the factor list of `/renderings` into the named keys an analysis uses; named keys pass through. */
export function toConceptFit(fit: RenderingFit | ConceptFit | null | undefined): ConceptFit | null {
  if (!fit) return null;
  const { subscores } = fit;
  if (!Array.isArray(subscores)) return fit as ConceptFit;
  const named = (field: "score" | "weight") =>
    Object.fromEntries(subscores.filter((item) => item?.key).map((item) => [item.key, item[field]])) as Record<string, number>;
  return { ...fit, subscores: named("score"), normalized_weights: named("weight") };
}

export function fitFactors(fit: ConceptFit | null | undefined): FitFactor[] {
  return Object.entries(toConceptFit(fit)?.subscores ?? {}).map(([key, score]) => ({
    key,
    label: FIT_FACTORS[key]?.label ?? titleCase(key),
    weight: isFiniteNumber(fit?.normalized_weights?.[key]) ? Math.round(fit.normalized_weights[key] * 100) : null,
    score: isFiniteNumber(score) ? Math.round(score) : null,
    note: FIT_FACTORS[key]?.note ?? "",
  }));
}

// ─── Data points and their sources ───

export const SOURCE_FILTERS = ["All Sources", "User Provided", "External APIs", "Modeled Assumptions"] as const;
export type SourceFilter = (typeof SOURCE_FILTERS)[number];

export interface DataPoint {
  label: string;
  value: string;
  source: string;
  category: Exclude<SourceFilter, "All Sources">;
  verification: string;
  note: string;
}

export function dataPoints(workspace: Workspace, concept: WorkspaceConcept | null): DataPoint[] {
  const { sqft, condition, lease, market, audits } = workspace;
  const space = workspace.analysis.space_condition ?? {};
  const budget = budgetOf(concept, workspace);
  const electrical = audits.find((audit) => audit.key === "electrical");
  const census = `U.S. Census ACS ${market?.acsYear ?? ""}`.trim();
  const widest = market?.competitorCountsByRadius.at(-1);

  const entered = (label: string, value: string | null | undefined, note: string) =>
    value
      ? ({ label, value, source: "Property Form", category: "User Provided", verification: "Provided", note } as const)
      : null;
  const official = (label: string, value: string | null, source: string, note: string) =>
    value ? ({ label, value, source, category: "External APIs", verification: source === census ? "Official" : "Third-party", note } as const) : null;
  const modeled = (label: string, value: string | null, note: string) =>
    value
      ? ({ label, value, source: "AI Cost Model", category: "Modeled Assumptions", verification: "Estimated", note } as const)
      : null;
  const ceiling = asNumber(space.ceiling_height_ft);

  return [
    entered("Rentable Square Footage", sqft ? `${sqft.toLocaleString("en-US")} RSF` : null, "Used for cost, space plan and size fit"),
    entered("Space Condition", condition, "Sets the condition multiplier of the cost estimate"),
    entered("Ceiling Height", ceiling ? `${ceiling} ft` : null, "Compared with the concept's minimum height"),
    entered("Electrical Service", electrical?.facts.find(([label]) => label === "Existing service")?.[1], "Not inspected by us"),
    entered("Asking Base Rent", lease.rentLabel, "Used for the financial fit factor"),
    entered("Tenant Improvement Allowance", formatTi(lease), "Taken off the build-out cost"),
    entered("Landlord Work Contribution", lease.landlordWork ? formatUsd(lease.landlordWork) : null, "Taken off the build-out cost"),
    official("Median Household Income", market?.tract.medianHouseholdIncome ? formatUsd(market.tract.medianHouseholdIncome) : null, census, "Census tract of the property, 5-year estimate"),
    official("Resident Population", market?.tract.totalPopulation?.toLocaleString("en-US") ?? null, census, "Census tract of the property, 5-year estimate"),
    official("Median Age", market?.tract.medianAge ? `${market.tract.medianAge} yrs` : null, census, "Census tract of the property, 5-year estimate"),
    official(
      "Similar Businesses Nearby",
      widest ? `${formatCompetitorCount(widest.count, market?.competitorCountLimit)} within ${widest.miles} mi` : null,
      "Google Places",
      "Business types that match the analyzed concepts",
    ),
    modeled("Condition Multiplier", budget?.conditionMultiplier ? `${budget.conditionMultiplier}x` : null, "Cost profile factor for the space condition"),
    modeled(
      "Build-Out Cost Range",
      budget ? `${formatUsd(budget.gross.low)} - ${formatUsd(budget.gross.high)}` : null,
      "Before landlord credits; not a contractor quote",
    ),
  ].filter((point) => point !== null);
}

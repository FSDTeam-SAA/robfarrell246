import { createAnalysis, startAnalysisRun, updateAnalysis } from "@/features/Project/api/project.api";
import type { CreatePropertyAnalysisPayload } from "@/features/Project/types/project.types";
import { AnalysisFormData } from "../types/analysis.types";

export const DEFAULT_ANALYSIS_DATA: AnalysisFormData = {
  propertyName: "",
  propertyAddress: "",
  stateCounty: "",
  tradeRadiusMiles: 3,
  targetCategory: "Specialty Coffee / Cafe",
  squareFootage: 2400,
  analysisType: "retail_feasibility",
  includeFootTraffic: true,
  includePhotorealisticConcept: true,
};

export const TARGET_CATEGORIES = [
  "Specialty Coffee / Cafe",
  "Casual Dining & QSR",
  "Fitness / Boutique Studio",
  "Health & Wellness / MedSpa",
  "Apparel & Lifestyle Retail",
  "Grocery & Specialty Market",
  "Financial & Advisory Branch",
];

/** Maps the form to the backend `CreatePropertyAnalysisDto`. */
export function toAnalysisPayload(
  form: AnalysisFormData,
  userId: string,
): CreatePropertyAnalysisPayload {
  const instructions = [
    `Trade area radius: ${form.tradeRadiusMiles} miles.`,
    `Target tenant category: ${form.targetCategory}.`,
    form.includeFootTraffic ? "Include foot traffic & demographics gravity model." : null,
    form.includePhotorealisticConcept ? "Include photorealistic concept visualization." : null,
  ]
    .filter(Boolean)
    .join(" ");

  return {
    user: userId,
    status: "draft",
    property: {
      address: form.propertyAddress.trim(),
      suite_name: form.propertyName.trim(),
      state_county: form.stateCounty.trim() || null,
      property_type: "vacant_space",
      square_footage_sf: form.squareFootage,
    },
    lease_terms: {
      rentable_square_footage: form.squareFootage,
      preferred_categories: [form.targetCategory],
    },
    analysis_preferences: {
      business_categories: form.targetCategory,
      ai_instructions: instructions,
    },
  };
}

/**
 * 1. POST /property-analyses   – store the property
 * 2. POST /ai/analysis/run     – start the async AI job
 * 3. PATCH /property-analyses  – mark it in progress
 */
export async function submitAnalysis(form: AnalysisFormData, userId: string) {
  const analysis = await createAnalysis(toAnalysisPayload(form, userId));
  const run = await startAnalysisRun(analysis._id);
  await updateAnalysis(analysis._id, { status: "in_progress" }).catch(() => undefined);
  return { analysis, run };
}

import type { RenderingState } from "@/features/Project/types/project.types";

/** New Analysis wizard: 8 steps (Figma "NEW ANALYSIS" flow). */
export type WizardStep = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type SystemKey = "plumbing" | "hvac" | "electrical" | "fire_protection" | "gas";

export interface SystemAnswers {
  responsibility: string;
  condition: string;
  work_needed: string[];
  /** Plumbing: requires_additional_plumbing · Electrical: preferred_upgrade · Fire: sprinkler_status · Gas: requires_natural_gas */
  final_answer: string;
  /** Electrical only */
  existing_service: string;
  /** HVAC only */
  tonnage: string;
  existing_units: string;
  additional_capacity: string;
}

export interface UploadedAsset {
  id: string;
  name: string;
  size: number;
  /** Object URL while the file is only local, the stored URL once uploaded. */
  url: string;
  /** Present until the file has been uploaded. */
  file?: File;
}

export interface AnalysisFormData {
  // Step 1 — Property Information
  address: string;
  suiteName: string;
  squareFootage: string;
  spaceType: string;
  previousUse: string;

  // Step 2 — Space Condition & Infrastructure
  currentCondition: string;
  ceilingHeight: string;
  parking: string;
  signage: string;
  zoning: string;
  /** Yes, No or Unsure; empty when not answered. */
  greaseTrap: string;
  kitchenHood: string;
  systems: Record<SystemKey, SystemAnswers>;

  // Step 3 — Photos & Floor Plan
  mainPhotos: UploadedAsset[];
  additionalPhotos: UploadedAsset[];
  floorPlans: UploadedAsset[];

  // Step 4 — Lease & Landlord Financial Terms
  askingRent: string;
  leaseType: string;
  rentUnit: string;
  tiAllowance: string;
  landlordContribution: string;
  leaseTerm: string;
  preferredCategories: string[];
  excludedCategories: string[];
  landlordNotes: string;

  // Step 5 — AI Analysis Preferences
  openingTimeline: string;
  tenantQuality: string;
  businessCategories: string;
  aiInstructions: string;
}

/** One recommended tenant concept as shown on the Recommendations step. */
export interface ConceptCardData {
  conceptId: string;
  name: string;
  fitScore: number;
  summary: string;
  marketDemand: string;
  spaceCompatibility: string;
  buildOut: string;
  netInvestment: string;
  strength: string;
  risk: string;
  /** Set when the space is a little outside the usual size of the concept. */
  sizeNote: string | null;
  /** First AI rendering; null while none exists. */
  imageUrl: string | null;
  rendering: RenderingState | null;
}

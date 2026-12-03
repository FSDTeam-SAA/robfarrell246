/** Option lists and copy for the New Analysis wizard (text mirrors the Figma frames). */
import type { SystemKey } from "../types/analysis.types";

export const WIZARD_STEPS = [
  "Property Info",
  "Space Condition",
  "Photos & Files",
  "Lease Terms",
  "Preferences",
  "Review",
  "Processing",
  "Recommendations",
] as const;

export interface Option {
  value: string;
  label: string;
}

export const SPACE_TYPES: Option[] = [
  { value: "vacant_space", label: "Vacant space" },
  { value: "second_generation_restaurant", label: "Second-generation restaurant" },
  { value: "retail_storefront", label: "Retail storefront" },
  { value: "office", label: "Office" },
  { value: "medical", label: "Medical" },
  { value: "flex_industrial", label: "Flex / Industrial" },
];

/** Values are normalised by the backend's AI mapper (shell | vanilla_box | second_gen). */
export const SPACE_CONDITIONS: Option[] = [
  { value: "shell", label: "Down to Studs" },
  { value: "vanilla_box", label: "Vanilla Box" },
  { value: "turnkey", label: "Turnkey" },
  { value: "second_generation", label: "As-Is (Second Generation)" },
  { value: "other", label: "Other" },
];

export const LEASE_TYPES: Option[] = [
  { value: "NNN", label: "NNN" },
  { value: "NN", label: "NN" },
  { value: "Gross", label: "Gross" },
  { value: "Percentage", label: "Percentage" },
  { value: "Modified Gross", label: "Modified gross" },
];

export const RENT_UNITS: Option[] = [
  { value: "per_sf_year", label: "Per SF / Year ( Annual NNN )" },
  { value: "per_sf_month", label: "Per SF / Month" },
  { value: "per_month", label: "Per Month (Total)" },
  { value: "per_year", label: "Per Year (Total)" },
];

export const OPENING_TIMELINES: Option[] = [
  { value: "0-3_months", label: "0 - 3 Months" },
  { value: "3-6_months", label: "3 - 6 Months" },
  { value: "6-12_months", label: "6 - 12 Months" },
  { value: "12+_months", label: "12+ Months" },
];

export const TENANT_QUALITY: Option[] = [
  { value: "Institutional Corporate Tenants", label: "Institutional Corporate Tenants" },
  { value: "Regional Multi-Unit Operators", label: "Regional Multi-Unit Operators" },
  { value: "Local / Independent Operators", label: "Local / Independent Operators" },
  { value: "No Preference", label: "No Preference" },
];

export const PREFERRED_CATEGORIES = [
  "Restaurant",
  "Fitness",
  "Retail",
  "Medical / Wellness",
  "Salon / Beauty",
  "Entertainment",
  "Service",
  "Others",
];

export const EXCLUDED_CATEGORIES = [
  "Nightclub",
  "Smoke / Vape Shop",
  "Industrial / Auto",
  "Cannabis Dispensary",
  "Dollar Store",
];

export const RESPONSIBILITY = ["Landlord", "Tenant", "Shared", "Unknown"];

// ─── Building systems (Step 2) ───

export interface ConditionOption {
  value: string;
  title: string;
  description: string;
  /** Short label shown on the system tab card (e.g. "REUSE"). */
  status: string;
}

export interface SystemDefinition {
  key: SystemKey;
  label: string;
  /** Responsibility question; omitted for systems without one. */
  responsibilityQuestion?: string;
  conditionQuestion: string;
  conditions: ConditionOption[];
  workQuestion: string;
  workOptions: string[];
  finalQuestion: string;
  finalOptions: string[];
}

export const SYSTEMS: SystemDefinition[] = [
  {
    key: "plumbing",
    label: "Plumbing",
    conditionQuestion: "Are the existing bathrooms, sinks and plumbing fixtures functional?",
    conditions: [
      {
        value: "functional",
        title: "Yes — Functional & No Additional Plumbing Work Needed",
        description: "Existing restrooms and sinks are code-compliant and operational.",
        status: "REUSE",
      },
      {
        value: "repairs_needed",
        title: "No — Repairs Needed",
        description: "Minor fixture leaks, drain clearing, or valve replacement required.",
        status: "REPAIR",
      },
      {
        value: "significant_work",
        title: "No — Significant Work Needed",
        description: "Major repiping, new ADA restrooms, or complete trenching required.",
        status: "REBUILD",
      },
      {
        value: "unknown",
        title: "Unknown / Unsure",
        description: "Condition unverified. System will apply modeled feasibility assumptions.",
        status: "UNKNOWN",
      },
      {
        value: "none",
        title: "No Existing Plumbing",
        description: "Cold dark shell with zero sanitary waste lines or water supply stub.",
        status: "NEW",
      },
    ],
    workQuestion: "What plumbing work needs to be done? (Select all that apply)",
    workOptions: [
      "Repair Fixtures",
      "Replace Plumbing",
      "Add Sinks",
      "Add Restroom",
      "Add Floor Drains",
      "Add Mop Sink",
      "Grease Trap / Interceptor",
      "Other",
      "Kitchen Plumbing",
      "Unsure",
    ],
    finalQuestion: "Will the proposed business require plumbing beyond what currently exists?",
    finalOptions: ["No", "Yes", "Unsure"],
  },
  {
    key: "hvac",
    label: "HVAC",
    responsibilityQuestion: "Landlord or tenant responsibility for HVAC?",
    conditionQuestion: "Is the existing HVAC system functional and adequate for the proposed business?",
    conditions: [
      {
        value: "functional",
        title: "Yes — Functional & Adequate",
        description: "Sufficient cooling tonnage and duct layout ready for immediate occupancy.",
        status: "REUSE",
      },
      {
        value: "needs_capacity",
        title: "Yes — Functional but may need additional capacity",
        description: "Operational unit, but high-density or kitchen heat loads may require more tonnage.",
        status: "REUSE",
      },
      {
        value: "repairs_needed",
        title: "No — Repairs Needed",
        description: "Compressor, condenser fan, or thermostat servicing required.",
        status: "REPAIR",
      },
      {
        value: "replacement_needed",
        title: "No — Replacement Needed",
        description: "Existing unit end of useful life (15+ yrs) or non-repairable.",
        status: "REPLACE",
      },
      {
        value: "none",
        title: "No Existing HVAC",
        description: "No package unit or mechanical system present in lease premises.",
        status: "NEW",
      },
      {
        value: "unknown",
        title: "Unknown",
        description: "Condition or tonnage unknown. Modeled baseline + reserve applied.",
        status: "UNKNOWN",
      },
    ],
    workQuestion: "What HVAC work needs to be done? (Select all that apply)",
    workOptions: [
      "Repair Existing System",
      "Replace Existing Unit(s)",
      "Add HVAC Unit(s)",
      "Increase HVAC Capacity",
      "Add / Modify Ductwork",
      "Replace Ductwork",
      "Install New HVAC System",
      "Other",
      "Unsure",
    ],
    finalQuestion: "",
    finalOptions: [],
  },
  {
    key: "electrical",
    label: "Electrical / Power",
    responsibilityQuestion: "Landlord or tenant responsibility for electrical infrastructure?",
    conditionQuestion: "Is the existing electrical service functional and adequate for the proposed business?",
    conditions: [
      {
        value: "functional",
        title: "Yes — Functional & Adequate",
        description: "Sufficient amperage and distribution panels present for tenant equipment.",
        status: "REUSE",
      },
      {
        value: "needs_capacity",
        title: "Yes — Functional but may need additional capacity",
        description: "Operational service, but commercial cooking or fitness loads require more amps.",
        status: "REUSE",
      },
      {
        value: "repairs_needed",
        title: "No — Repairs Needed",
        description: "Breaker issues, faulty conduits, or safety code violations to remedy.",
        status: "REPAIR",
      },
      {
        value: "upgrade_needed",
        title: "No — Upgrade Needed",
        description: "Service undersized (e.g. 100A / 200A) and requires utility transformer step-up.",
        status: "UPGRADE",
      },
      {
        value: "none",
        title: "No Existing Electrical Service",
        description: "Zero service panel or meter socket in the space; new underground feed required.",
        status: "NEW",
      },
      {
        value: "unknown",
        title: "Unknown",
        description: "Service size or condition unverified. Modeled commercial baseline applied.",
        status: "UNKNOWN",
      },
    ],
    workQuestion: "What electrical work needs to be done? (Select all that apply)",
    workOptions: [
      "Minor Repairs",
      "Add Outlets / Circuits",
      "New Wiring",
      "Electrical Panel Upgrade",
      "Increase Electrical Service",
      "Replace Electrical Panels",
      "Significant Rewiring",
      "Install New Electrical Service",
      "Other",
      "Unsure",
    ],
    finalQuestion: "Preferred electrical service upgrade?",
    finalOptions: ["100 Amp", "200 Amp", "400 Amp", "600+ Amp", "Unknown"],
  },
  {
    key: "fire_protection",
    label: "Fire Protection",
    responsibilityQuestion: "Landlord or tenant responsibility?",
    conditionQuestion: "Is the existing fire protection system functional and adequate for the proposed business?",
    conditions: [
      {
        value: "functional",
        title: "Yes — Functional & Adequate",
        description: "Sprinkler head distribution matches proposed space partitions with certified riser.",
        status: "REUSE",
      },
      {
        value: "needs_capacity",
        title: "Yes — Functional but may need additional capacity",
        description: "Drop ceiling changes or partition walls require dropping or relocating heads.",
        status: "REUSE",
      },
      {
        value: "repairs_needed",
        title: "No — Repairs Needed",
        description: "Corroded pipe sections, valve pressure drops, or alarm panel annunciator fault.",
        status: "REPAIR",
      },
      {
        value: "upgrade_needed",
        title: "No — Significant Upgrade Needed",
        description: "Major riser replacement, backflow preventer replacement, or high-hazard upgrade.",
        status: "UPGRADE",
      },
      {
        value: "none",
        title: "No Existing Fire Protection",
        description: "Unsprinklered building; new dedicated fire service riser connection needed.",
        status: "NEW",
      },
      {
        value: "unknown",
        title: "Unknown",
        description: "Sprinkler presence or condition unverified. Baseline compliance allowance applied.",
        status: "UNKNOWN",
      },
    ],
    workQuestion: "What fire protection work needs to be done? (Select all that apply)",
    workOptions: [
      "Add Sprinkler Heads",
      "Modify Sprinkler System",
      "Repair Sprinkler System",
      "Upgrade Fire Alarm",
      "Install Fire Alarm System",
      "Replace Electrical Panels",
      "Install Sprinkler System",
      "Kitchen Suppression System",
      "Other",
      "Unsure",
    ],
    finalQuestion: "Is the space currently sprinklered?",
    finalOptions: ["Fully Sprinklered", "Partially Sprinklered", "Not Sprinklered", "Unknown"],
  },
  {
    key: "gas",
    label: "Gas Supply",
    conditionQuestion: "Is natural gas currently available and functional in the space?",
    conditions: [
      {
        value: "functional",
        title: "Yes — Available & Functional",
        description: "Gas meter and supply pipe stubbed into space with verified active service.",
        status: "REUSE",
      },
      {
        value: "repairs_needed",
        title: "Yes — Available but repairs / inspection needed",
        description: "Gas line physically present, but requires pressure test and utility permit unlock.",
        status: "REPAIR",
      },
      {
        value: "insufficient_capacity",
        title: "Yes — Available but capacity may be insufficient",
        description:
          "Existing meter sized for residential or small waterheater; commercial cooking requires high-BTU manifold.",
        status: "UPGRADE",
      },
      {
        value: "none",
        title: "No Gas Service",
        description: "Electric-only building or suite with no natural gas main tied into space.",
        status: "NEW",
      },
      {
        value: "unknown",
        title: "Unknown",
        description: "Gas availability unverified. Evaluated based on proposed business needs.",
        status: "UNKNOWN",
      },
    ],
    workQuestion: "What gas work needs to be done? (Select all that apply)",
    workOptions: [
      "Repair Existing Gas Service",
      "Add / Extend Gas Lines",
      "Increase Gas Capacity",
      "Install New Gas Service",
      "Other",
      "Unsure",
    ],
    finalQuestion: "Does the proposed business require natural gas?",
    finalOptions: ["No", "Yes", "Unsure"],
  },
];

export const ELECTRICAL_SERVICE = ["100 Amp", "200 Amp", "400 Amp", "600+ Amp", "Unknown"];
export const HVAC_UNIT_COUNTS = ["1 Unit", "2 Units", "3 Units", "4 Units", "5+ Units", "Unknown"];
export const HVAC_ADDITIONAL_CAPACITY = [
  "No",
  "Yes (+1 to +2 tons)",
  "Yes (+3 to +5 tons)",
  "Yes (+5 tons or more)",
  "Unsure",
];

// ─── Concepts (Recommendations step) ───

/** AI concept taxonomy ids (robfarrell246_ai configs/visionitforme/concepts.yaml). */
export const CONCEPT_CATALOG: Option[] = [
  { value: "coffee_shop", label: "Coffee Shop" },
  { value: "quick_service_restaurant", label: "Quick-Service Restaurant" },
  { value: "fast_casual_restaurant", label: "Fast-Casual Restaurant" },
  { value: "full_service_restaurant", label: "Full-Service Restaurant" },
  { value: "pizza_restaurant", label: "Pizza Restaurant" },
  { value: "bakery_dessert", label: "Bakery & Dessert Shop" },
  { value: "bar_brewpub", label: "Bar / Brewpub" },
  { value: "fitness_studio", label: "Fitness Studio" },
  { value: "hair_salon", label: "Hair Salon / Barber" },
  { value: "nail_salon", label: "Nail Salon" },
  { value: "day_spa_massage", label: "Day Spa / Massage" },
  { value: "medical_clinic", label: "Medical Clinic / Urgent Care" },
  { value: "dental_office", label: "Dental Office" },
  { value: "physical_therapy_chiro", label: "Physical Therapy / Chiropractic" },
  { value: "veterinary_clinic", label: "Veterinary Clinic" },
  { value: "pet_store_grooming", label: "Modern pet care & luxury grooming" },
  { value: "pharmacy", label: "Independent Pharmacy" },
  { value: "convenience_store", label: "Convenience Store" },
  { value: "apparel_boutique", label: "Apparel Boutique" },
  { value: "laundromat", label: "Laundromat" },
];

/**
 * Credits are burned from AI tokens after a run, so these are estimates shown before running.
 * Keep in step with the backend's AI_TOKENS_PER_CREDIT.
 */
export const ESTIMATED_ANALYSIS_CREDITS = 8;
export const ESTIMATED_CONCEPT_CREDITS = 5;

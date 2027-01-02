import { budgetOf, competitorsOf, fitFactors, formatCompetitorCount, formatTi, propertySummary, systemAudits, tiPerSqft, toWorkspace } from "./workspace.mappers";
import type { WorkspaceInput } from "./workspace.mappers";

const analysis = {
  _id: "p1",
  property: {
    suite_name: "South Congress Retail Gallery",
    address: "1601 S Congress Ave, Austin, TX 78704",
    square_footage_sf: 2000,
  },
  space_condition: {},
  systems: {},
  lease_terms: {
    asking_base_rent: 44,
    rent_calculation_unit: "per_sf_year",
    lease_type: "nnn",
    tenant_improvement_level: "$45/SF",
    landlord_work_contribution: 25000,
  },
  analysis_preferences: {},
  assets: [
    { _id: "a1", kind: "floor_plan", url: "https://x/plan.pdf", name: "plan.pdf" },
    { _id: "a2", kind: "additional_photo", url: "https://x/side.jpg", name: "side.jpg" },
    { _id: "a3", kind: "main_photo", url: "https://x/main.jpg", name: "main.jpg" },
  ],
} as unknown as WorkspaceInput["analysis"];

const results = {
  concepts: [
    { concept_id: "fast_casual_restaurant", name: "Fast-Casual Restaurant", score: 87.6 },
    { concept_id: "fitness_studio", name: "Fitness Studio", score: 79 },
  ],
  cost: {
    concept_id: "fast_casual_restaurant",
    low_usd: 185000,
    high_usd: 285000,
    base_low_usd: 300000,
    base_high_usd: 400000,
    credits_usd: 115000,
    drivers: ["Kitchen hood"],
  },
  market: {
    location: { lat: 30.2466, lng: -97.7512 },
    competitor_counts_by_radius: { "3_miles": 9, "0.5_miles": 2, "1_miles": 4 },
    competitors: [
      { place_id: "far", name: "Far", primary_type: "sandwich_shop", location: { lat: 30.26, lng: -97.7512 } },
      { place_id: "near", name: "Near", location: { lat: 30.2476, lng: -97.7512 } },
    ],
    routes: [{ destination_index: 1, distance_meters: 400, duration_seconds: 130 }],
  },
} as unknown as WorkspaceInput["results"];

const workspace = toWorkspace({ analysis, results, renderings: null });

describe("toWorkspace", () => {
  it("reads the property and lease the owner entered", () => {
    expect(propertySummary(workspace)).toBe("2,000 RSF • Asking $44/SF NNN • TI $45/SF");
    expect(workspace.lease.annualRent).toBe(88000);
    expect(workspace.city).toBe("Austin");
  });

  it("puts the main photo first and leaves floor plans out", () => {
    expect(workspace.photos.map((photo) => photo.id)).toEqual(["a3", "a2"]);
    expect(workspace.mainPhoto).toBe("https://x/main.jpg");
  });

  it("sorts competitors by distance and keeps each one's own route", () => {
    expect(workspace.competitors.map((place) => [place.name, place.durationSeconds])).toEqual([
      ["Near", 130],
      ["Far", null],
    ]);
    expect(workspace.competitors[0].miles).toBeCloseTo(0.07, 2);
  });

  it("reads half-mile rings as 0.5, not 0", () => {
    expect(workspace.market?.competitorCountsByRadius).toEqual([
      { miles: 0.5, count: 2 },
      { miles: 1, count: 4 },
      { miles: 3, count: 9 },
    ]);
  });

  it("adds a concept generated later to the newest run only", () => {
    const renderings = {
      concepts: [{ conceptId: "medical_clinic", name: null, fitScore: 71, fit: null, cost: null, spacePlan: null, visualizations: [] }],
    } as unknown as WorkspaceInput["renderings"];
    const ids = (isLatest: boolean) =>
      toWorkspace({ analysis, results, renderings, isLatest }).concepts.map((concept) => concept.conceptId);
    expect(ids(true)).toEqual(["fast_casual_restaurant", "fitness_studio", "medical_clinic"]);
    expect(ids(false)).toEqual(["fast_casual_restaurant", "fitness_studio"]);
  });

  describe("fit factors of a concept added later", () => {
    const LABELS = ["Demographic Fit", "Competition Density", "Space Compatibility", "Financial Feasibility", "Access & Visibility"];
    const scores = { demographic_match: 100, competition: 47, physical_fit: 77, financial_fit: 100, access_visibility: 50 };
    // As GET /renderings sends it, and as an analysis stores it.
    const asList = Object.entries(scores).map(([key, score]) => ({ key, score, weight: 0.2 }));
    const factorsOf = (subscores: unknown) => {
      const renderings = {
        concepts: [{ conceptId: "coffee_shop", name: null, fitScore: 77, rationale: "Busy street", fit: { subscores }, cost: null, spacePlan: null, visualizations: [] }],
      } as unknown as WorkspaceInput["renderings"];
      const concept = toWorkspace({ analysis, results, renderings }).concepts.at(-1)!;
      expect(concept).toMatchObject({ conceptId: "coffee_shop", rationale: "Busy street" });
      return fitFactors(concept.fit);
    };

    it("reads a list and an object the same way, with all five names", () => {
      expect(factorsOf(asList).map((factor) => factor.label)).toEqual(LABELS);
      expect(factorsOf(asList).map((factor) => [factor.key, factor.score])).toEqual(Object.entries(scores));
      expect(factorsOf(asList)[0].weight).toBe(20);
      expect(factorsOf(scores).map((factor) => factor.score)).toEqual(Object.values(scores));
    });

    it("has no score instead of NaN when one is missing", () => {
      const factors = factorsOf([{ key: "competition", score: null, weight: null }, ...asList.slice(2)]);
      expect(factors[0]).toMatchObject({ label: "Competition Density", score: null, weight: null });
    });
  });

  it("invents nothing when the analysis has no results yet", () => {
    const empty = toWorkspace({ analysis, results: null, renderings: null });
    expect(empty.concepts).toEqual([]);
    expect(empty.market).toBeNull();
    expect(competitorsOf(null)).toEqual([]);
    expect(budgetOf(null, empty)).toBeNull();
  });
});

describe("budgetOf", () => {
  it("takes the landlord money off once", () => {
    expect(budgetOf(workspace.concepts[0], workspace)).toMatchObject({
      gross: { low: 300000, expected: 350000, high: 400000 },
      credits: 115000,
      creditParts: { ti: 90000, landlordWork: 25000 },
      net: { low: 185000, expected: 235000, high: 285000 },
    });
  });

  it("drops the TI / landlord split when the terms changed after the estimate", () => {
    const changed = { ...workspace, lease: { ...workspace.lease, tiPsf: 10 } };
    expect(budgetOf(workspace.concepts[0], changed)?.creditParts).toBeNull();
  });

  it("uses the estimate that came with the concept", () => {
    const priced = structuredClone(results!);
    priced.concepts![1].cost = { concept_id: "fitness_studio", low_usd: 50000, high_usd: 90000 };
    const { concepts } = toWorkspace({ analysis, results: priced, renderings: null });
    expect(budgetOf(concepts[1], workspace)?.net).toMatchObject({ low: 50000, high: 90000 });
  });

  it("has no budget for a concept without an estimate", () => {
    expect(budgetOf(workspace.concepts[1], workspace)).toBeNull();
  });
});

it("reads a TI allowance from text", () => {
  expect(tiPerSqft("$45/SF")).toBe(45);
  expect(tiPerSqft("1,250.5")).toBe(1250.5);
  expect(tiPerSqft("Turnkey")).toBeNull();
  expect(tiPerSqft(0)).toBe(0);
  expect(tiPerSqft("")).toBeNull();
});

it("tells a $0 allowance from an unanswered one", () => {
  expect(formatTi({ tiPsf: 0 })).toBe("$0/SF");
  expect(formatTi({ tiPsf: null })).toBeNull();
});

it("marks a full search result as at least that many", () => {
  expect(formatCompetitorCount(7, 20)).toBe("7");
  expect(formatCompetitorCount(20)).toBe("20+");
});

it("marks skipped system questions as NOT SET", () => {
  expect(systemAudits(undefined).every((audit) => audit.status === "NOT SET" && audit.facts.length === 0)).toBe(true);
});

it("shows the scoring weights as percentages", () => {
  const fit = { subscores: { competition: 81.4 }, normalized_weights: { competition: 0.25 } } as unknown as Parameters<
    typeof fitFactors
  >[0];
  expect(fitFactors(fit)).toMatchObject([{ label: "Competition Density", weight: 25, score: 81 }]);
});

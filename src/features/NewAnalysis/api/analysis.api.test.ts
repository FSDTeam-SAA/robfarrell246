import type { RenderingsDto } from "@/features/Project/types/project.types";
import { api } from "@/lib/api-client";
import { addedConceptCards, completeness, createEmptyForm, fromAnalysisDto, generateConcept, toAnalysisPayload } from "./analysis.api";

jest.mock("@/lib/api-client", () => ({ api: {} }));
jest.mock("@/features/Project/api/project.api", () => ({}));

describe("added concepts", () => {
  it("come back from the stored list after a refresh, without the top ones", () => {
    const concept = (conceptId: string, fitScore: number | null) => ({
      conceptId,
      name: null,
      fitScore,
      rationale: "Busy street",
      fit: { subscores: [{ key: "physical_fit", score: 77, weight: 0.2 }], risks: ["High rent"] },
      cost: { lowUsd: 1000, highUsd: 2000, baseLowUsd: null, baseHighUsd: null, creditsUsd: null, conditionMultiplier: null, drivers: [] },
      visualizations: [],
    });
    const renderings = { concepts: [concept("gym", 80), concept("coffee_shop", 77), concept("old", null)] } as unknown as RenderingsDto;
    const cards = addedConceptCards(renderings, ["gym"], createEmptyForm());
    expect(cards).toHaveLength(1);
    expect(cards[0]).toMatchObject({
      conceptId: "coffee_shop",
      name: "Coffee Shop",
      fitScore: 77,
      spaceCompatibility: "77% Physical Fit",
      risk: "High rent",
    });
    expect(JSON.stringify(cards)).not.toContain("NaN");
  });

  it("need a score, but not a cost", async () => {
    const post = jest.fn(async (path: string) => {
      if (path === "/ai/cost/estimate") throw new Error("down");
      return { status: "completed", results: { overall_score: 70 } as object | null };
    });
    Object.assign(api, { post });
    await expect(generateConcept("p1", "gym")).resolves.toEqual({ fit: { overall_score: 70 }, cost: null });
    post.mockResolvedValue({ status: "failed", results: null });
    await expect(generateConcept("p1", "gym")).rejects.toThrow("could not be scored");
  });
});

describe("wizard form", () => {
  it("clears the answers that are no longer asked when an older draft is saved", () => {
    const form = fromAnalysisDto({
      _id: "1",
      status: "draft",
      space_condition: { existing_grease_trap: "Yes", existing_kitchen_hood: "No", ceiling_height_ft: 12 },
      lease_terms: { landlord_work_contribution: 25000, preferred_categories: ["Retail"], excluded_categories: ["Nightclub"] },
    } as unknown as Parameters<typeof fromAnalysisDto>[0]);
    const payload = toAnalysisPayload(form, "u1");

    expect(payload.space_condition).toMatchObject({
      existing_grease_trap: null,
      existing_kitchen_hood: null,
      ceiling_height_ft: 12,
    });
    expect(payload.lease_terms).toMatchObject({
      landlord_work_contribution: null,
      preferred_categories: [],
      excluded_categories: ["Nightclub"],
    });
  });

  it("does not count ceiling height and signage as missing information", () => {
    const form = createEmptyForm();
    expect(completeness({ ...form, ceilingHeight: "14", signage: "Blade" })).toBe(completeness(form));
  });

  it("keeps every main photo of a draft, in order", () => {
    const asset = (id: string) => ({ _id: id, kind: "main_photo", name: id, size: 1, url: id });
    const form = fromAnalysisDto({ _id: "1", assets: [asset("a"), asset("b")] } as unknown as Parameters<typeof fromAnalysisDto>[0]);
    expect(form.mainPhotos.map((photo) => photo.id)).toEqual(["a", "b"]);
  });
});

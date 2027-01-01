import { completeness, createEmptyForm, fromAnalysisDto, toAnalysisPayload } from "./analysis.api";

jest.mock("@/lib/api-client", () => ({ api: {} }));
jest.mock("@/features/Project/api/project.api", () => ({}));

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

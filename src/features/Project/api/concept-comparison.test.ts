import { compareConcepts } from "./concept-comparison";
import { toWorkspace, type WorkspaceInput } from "./workspace.mappers";

const fit = (physical_fit: number) => ({
  overall_score: 80,
  subscores: { physical_fit },
  strengths: ["Good size"],
  risks: ["Few parking spaces"],
});
const workspace = toWorkspace({
  analysis: { _id: "p1", property: { square_footage_sf: 2000 } } as unknown as WorkspaceInput["analysis"],
  results: {
    concepts: [
      { concept_id: "coffee_shop", name: "Coffee Shop", score: 88, fit: fit(70), cost: { low_usd: 100000, high_usd: 200000, credits_usd: 50000 } },
      { concept_id: "fitness_studio", name: "Fitness Studio", score: 79, fit: fit(90), cost: { low_usd: 50000, high_usd: 100000, credits_usd: 50000 } },
      { concept_id: "pharmacy", name: "Pharmacy", score: 70 },
    ],
  } as unknown as WorkspaceInput["results"],
  renderings: null,
});
const rows = Object.fromEntries(
  compareConcepts(workspace, workspace.concepts).flatMap((group) => group.rows).map((row) => [row.label, row]),
);

describe("compareConcepts", () => {
  it("lines up scores and marks the highest", () => {
    expect(rows["Overall Fit Score"]).toMatchObject({ values: ["88 / 100", "79 / 100", "70 / 100"], best: [true, false, false] });
    expect(rows["Space Compatibility"]).toMatchObject({ values: ["70 / 100", "90 / 100", null], best: [false, true, false] });
  });

  it("marks the lowest cost and leaves a missing estimate empty", () => {
    expect(rows["Expected Build-Out Cost"]).toMatchObject({
      values: ["$200,000 ($100/SF)", "$125,000 ($63/SF)", null],
      best: [false, true, false],
    });
  });

  it("marks nothing when the values are equal and drops rows without any value", () => {
    expect(rows["Landlord Credits"].best).toEqual([false, false, false]);
    expect(rows["Why It Fits"]).toBeUndefined();
    expect(rows["Major Risk"].values).toEqual(["Few parking spaces", "Few parking spaces", null]);
  });
});

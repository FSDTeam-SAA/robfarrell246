import { formatUsd, formatUsdRange } from "@/lib/format";
import { budgetOf, fitFactors, perSqft, type Workspace, type WorkspaceConcept } from "./workspace.mappers";

export interface ComparisonRow {
  label: string;
  /** One value per concept, in the order of `concepts`; null when it is not known. */
  values: (string | null)[];
  /** Concepts with the best value; empty when there is nothing to choose between. */
  best: boolean[];
}
export interface ComparisonGroup {
  title: string;
  rows: ComparisonRow[];
}

/** Marks the best figures, unless fewer than two are known or all known ones are equal. */
function bestOf(numbers: (number | null)[], prefer: "high" | "low"): boolean[] {
  const known = numbers.filter((value): value is number => value !== null);
  if (new Set(known).size < 2) return numbers.map(() => false);
  const target = prefer === "high" ? Math.max(...known) : Math.min(...known);
  return numbers.map((value) => value === target);
}

const text = (label: string, values: (string | null | undefined)[]): ComparisonRow => ({
  label,
  values: values.map((value) => value || null),
  best: values.map(() => false),
});

/** The main facts of every concept, lined up so they can be read across. */
export function compareConcepts(workspace: Workspace, concepts: WorkspaceConcept[]): ComparisonGroup[] {
  const budgets = concepts.map((concept) => budgetOf(concept, workspace));
  const factors = concepts.map((concept) => fitFactors(concept.fit));
  const factorKeys = [...new Map(factors.flat().map((factor) => [factor.key, factor.label]))];
  const score = (label: string, numbers: (number | null)[]): ComparisonRow => ({
    label,
    values: numbers.map((value) => (value === null ? null : `${value} / 100`)),
    best: bestOf(numbers, "high"),
  });
  const expected = budgets.map((budget) => budget && Math.round(budget.gross.expected));
  const net = budgets.map((budget) => budget && Math.round(budget.net.expected));

  const groups: ComparisonGroup[] = [
    {
      title: "Fit for this space",
      rows: [
        score("Overall Fit Score", concepts.map((concept) => concept.fitScore)),
        ...factorKeys.map(([key, label]) =>
          score(label, factors.map((list) => list.find((factor) => factor.key === key)?.score ?? null)),
        ),
      ],
    },
    {
      title: "Cost",
      rows: [
        text("Build-Out Cost Range", budgets.map((budget) => budget && formatUsdRange(budget.gross.low, budget.gross.high))),
        {
          label: "Expected Build-Out Cost",
          values: expected.map((value) => {
            if (value === null) return null;
            const psf = perSqft(value, workspace.sqft);
            return psf ? `${formatUsd(value)} (${psf})` : formatUsd(value);
          }),
          best: bestOf(expected, "low"),
        },
        text("Landlord Credits", budgets.map((budget) => budget && formatUsd(budget.credits))),
        {
          label: "Tenant Net Investment",
          values: net.map((value) => (value === null ? null : formatUsd(value))),
          best: bestOf(net, "low"),
        },
      ],
    },
    {
      title: "Strengths and risks",
      rows: [
        text("Why It Fits", concepts.map((concept) => concept.rationale)),
        text("Major Strength", concepts.map(({ fit }) => fit?.strengths?.[0] ?? fit?.reasons?.[0])),
        text("Major Risk", concepts.map(({ fit }) => fit?.risks?.[0] ?? fit?.weaknesses?.[0])),
      ],
    },
  ];
  // A row nobody has a value for says nothing.
  return groups
    .map((group) => ({ ...group, rows: group.rows.filter((row) => row.values.some(Boolean)) }))
    .filter((group) => group.rows.length);
}

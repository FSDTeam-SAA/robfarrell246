/** The owner's own choices are ranked first, so a lower score can stand above a higher one. */
export const isOutOfScoreOrder = (scores: (number | null | undefined)[]) =>
  scores.some((score, index) => index > 0 && (score ?? 0) > (scores[index - 1] ?? 0));

export const ORDER_NOTE =
  "Businesses you asked for come first, so a concept with a higher Fit Score can be ranked lower.";

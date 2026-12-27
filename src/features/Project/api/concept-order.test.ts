import { isOutOfScoreOrder } from "./concept-order";

it("notices a higher score below a lower one", () => {
  expect(isOutOfScoreOrder([79, 77, 84])).toBe(true);
  expect(isOutOfScoreOrder([88, 84, 84])).toBe(false);
  expect(isOutOfScoreOrder([80, null])).toBe(false);
  expect(isOutOfScoreOrder([])).toBe(false);
});

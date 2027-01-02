import type { RenderingState, RenderingsDto } from "../types/project.types";
import { hasRunningRendering, withAwaitedRenderings, withStartedRendering } from "./rendering-status";

const NOW = Date.parse("2026-01-01T12:00:00Z");
const completedAt = "2026-01-01T11:59:40Z";
const dto = (...renderings: (RenderingState | null)[]) =>
  ({ concepts: renderings.map((rendering, index) => ({ conceptId: `c${index}`, rendering })) }) as unknown as RenderingsDto;
const state = (status: RenderingState["status"], requestedAt: string): RenderingState => ({
  runId: "r",
  status,
  reason: null,
  requestedAt,
});
const statuses = (value: RenderingsDto) => value.concepts.map((concept) => concept.rendering?.status ?? null);

it("waits for the top three only, right after the analysis", () => {
  const result = withAwaitedRenderings(dto(null, null, null, null), { completedAt, hasMainPhoto: true, now: NOW });
  expect(statuses(result)).toEqual(["running", "running", "running", null]);
  expect(hasRunningRendering(result)).toBe(true);
});

it("shows a requested rendering as running at once, so the page keeps asking for it", () => {
  const started = withStartedRendering(dto(null, null, null, null), "c3", "r9", NOW);
  expect(statuses(started!)).toEqual([null, null, null, "running"]);
  expect(hasRunningRendering(started)).toBe(true);
  expect(withStartedRendering(undefined, "c3", "r9")).toBeUndefined();
});

it("stops waiting after a minute, or without a main photo", () => {
  const late = { completedAt, hasMainPhoto: true, now: NOW + 60_000 };
  expect(hasRunningRendering(withAwaitedRenderings(dto(null), late))).toBe(false);
  expect(hasRunningRendering(withAwaitedRenderings(dto(null), { completedAt, hasMainPhoto: false, now: NOW }))).toBe(false);
  expect(hasRunningRendering(withAwaitedRenderings(dto(null), { completedAt: null, hasMainPhoto: true, now: NOW }))).toBe(false);
});

it("keeps a failure of this analysis but not the result of an older one", () => {
  const result = withAwaitedRenderings(
    dto(state("failed", "2026-01-01T11:59:50Z"), state("completed", "2025-12-01T00:00:00Z")),
    { completedAt, hasMainPhoto: true, now: NOW },
  );
  expect(statuses(result)).toEqual(["failed", "running"]);
});

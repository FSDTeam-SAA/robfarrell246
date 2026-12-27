import type { RenderingsDto } from "../types/project.types";

/** The backend renders this many top concepts by itself when a main photo exists. */
const AUTO_RENDERED = 3;
/** How long after an analysis its automatic renderings may take to be requested. */
const REQUEST_WAIT_MS = 60_000;

/**
 * Marks the top concepts as running in the short gap between the end of an analysis and the
 * moment its renderings are requested. Everything else is what the backend says.
 */
export function withAwaitedRenderings(
  dto: RenderingsDto,
  { completedAt, hasMainPhoto, now = Date.now() }: { completedAt?: string | null; hasMainPhoto: boolean; now?: number },
): RenderingsDto {
  const finished = completedAt ? Date.parse(completedAt) : NaN;
  if (!hasMainPhoto || !(now - finished < REQUEST_WAIT_MS)) return dto;
  return {
    ...dto,
    concepts: dto.concepts.map((concept, index) => {
      const requested = concept.rendering?.requestedAt ? Date.parse(concept.rendering.requestedAt) : NaN;
      return index >= AUTO_RENDERED || requested >= finished
        ? concept
        : { ...concept, rendering: { runId: null, status: "running", reason: null, requestedAt: null } };
    }),
  };
}

export const hasRunningRendering = (dto?: RenderingsDto) =>
  !!dto?.concepts.some((concept) => concept.rendering?.status === "running");

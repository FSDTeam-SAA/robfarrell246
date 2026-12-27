"use client";

import { useEffect, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib/query-keys";
import { fetchRenderings } from "../api/project.api";
import { hasRunningRendering, withAwaitedRenderings } from "../api/rendering-status";

/** Concepts with their pictures; polls while any rendering is still being made. */
export function useRenderings(
  projectId: string | null,
  { enabled, completedAt, hasMainPhoto }: { enabled: boolean; completedAt?: string | null; hasMainPhoto: boolean },
) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: queryKeys.renderings(projectId ?? ""),
    queryFn: async () => withAwaitedRenderings(await fetchRenderings(projectId as string), { completedAt, hasMainPhoto }),
    enabled: enabled && !!projectId,
    refetchInterval: ({ state }) => (hasRunningRendering(state.data) ? 5000 : false),
  });

  // The last rendering has ended: credits were charged and a notification was sent.
  const running = hasRunningRendering(query.data);
  const wasRunning = useRef(false);
  useEffect(() => {
    if (wasRunning.current && !running) {
      queryClient.invalidateQueries({ queryKey: queryKeys.profile });
      queryClient.invalidateQueries({ queryKey: queryKeys.creditUsageAll });
      queryClient.invalidateQueries({ queryKey: queryKeys.notificationsAll });
    }
    wasRunning.current = running;
  }, [running, queryClient]);

  return query;
}

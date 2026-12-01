"use client";

import { useSyncExternalStore } from "react";
import { greeting } from "@/lib/utils";

const subscribe = () => () => {};

/**
 * Time-of-day greeting. The server snapshot is a neutral string so prerendering
 * never bakes in a stale hour; the client swaps in the real one after hydration.
 */
export function useGreeting() {
  return useSyncExternalStore(subscribe, greeting, () => "Welcome back");
}

"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * False on the server and during the first client pass. Parts of a page hydrate one after the
 * other, so by then the session may already be loaded and would not match the server's HTML.
 */
export function useHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}

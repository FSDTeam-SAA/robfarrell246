"use client";

import { firstName, greeting } from "@/lib/utils";
import { useHydrated } from "./use-hydrated";
import { useAccount } from "./use-profile";

/** "Good morning, Alex. Here’s what’s happening…": the line under the page titles. */
export function useGreeting() {
  const hour = useHydrated() ? greeting() : "Welcome back";
  return `${hour}, ${firstName(useAccount().name)}. Here’s what’s happening across your retail portfolio.`;
}

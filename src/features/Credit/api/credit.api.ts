import { api, apiRequest } from "@/lib/api-client";
import {
  CheckoutSession,
  CreditPackage,
  CreditPlanDto,
  CreditUsageDto,
  CreditUsageResponse,
  LedgerEntry,
} from "../types/credit.types";

const MODULE_LABELS: Record<string, string> = {
  market: "Market & Demographics Analysis",
  fit_score: "Tenant Fit Score",
  concepts: "Tenant Concept Generation",
  cost: "Build-out Cost Estimate",
  space_plan: "Space Plan",
  report: "Report Narrative",
  property_match: "Property Match",
  visualize: "AI Concept Renderings",
  analysis_run: "Full Feasibility Analysis Run",
};

export function moduleLabel(module: string) {
  return (
    MODULE_LABELS[module] ??
    module.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
  );
}

export function usageToLedgerEntry(row: CreditUsageDto): LedgerEntry {
  return {
    id: row._id,
    date: row.createdAt,
    activity: moduleLabel(row.module),
    project: "—",
    delta: `-${row.creditsDeducted} Credits`,
    remainingBalance: row.balanceAfter,
  };
}

export function planToPackage(plan: CreditPlanDto, all: CreditPlanDto[]): CreditPackage {
  const savings =
    plan.actualPrice > plan.discountedPrice && plan.actualPrice > 0
      ? Math.round((1 - plan.discountedPrice / plan.actualPrice) * 100)
      : 0;
  const maxVolume = Math.max(...all.map((p) => p.creditVolume));
  return {
    id: plan._id,
    badge: plan.promoLabel || (savings ? `${savings}% Savings` : plan.title || "Standard"),
    credits: plan.creditVolume,
    price: plan.discountedPrice,
    priceDisplay: `$ ${plan.discountedPrice} USD`,
    isEnterprise: !!plan.isFeatured || (all.length > 1 && plan.creditVolume === maxVolume),
  };
}

/** GET /credit-plan (public) */
export function fetchCreditPlans() {
  return api.get<CreditPlanDto[]>("/credit-plan", { auth: false });
}

/** GET /credit-usage/me – own credit burn ledger */
export async function fetchCreditUsage(page: number, limit: number) {
  const { data } = await apiRequest<CreditUsageResponse>("/credit-usage/me", {
    query: { page, limit },
  });
  return data;
}

/** POST /credit-plan/buy/:planId – returns a Stripe Checkout URL */
export function createCheckout(planId: string) {
  return api.post<CheckoutSession>(`/credit-plan/buy/${planId}`);
}

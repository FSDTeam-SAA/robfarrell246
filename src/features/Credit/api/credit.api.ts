import { api, apiRequest } from "@/lib/api-client";
import {
  CheckoutSession,
  CreditPackage,
  CreditEstimates,
  CreditPlanDto,
  CreditLedgerDto,
  CreditLedgerResponse,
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

export function toLedgerEntry(row: CreditLedgerDto): LedgerEntry {
  return {
    id: row._id,
    date: row.date,
    activity:
      row.type === "purchase"
        ? `Purchased Credit Booster (+${row.credits} credits)`
        : moduleLabel(row.module ?? "analysis_run"),
    project: row.project?.name || "—",
    credits: row.credits,
    balanceAfter: row.balanceAfter,
  };
}

export function planToPackage(plan: CreditPlanDto): CreditPackage {
  const savings =
    plan.actualPrice > plan.discountedPrice && plan.actualPrice > 0
      ? Math.round((1 - plan.discountedPrice / plan.actualPrice) * 100)
      : 0;
  return {
    id: plan._id,
    badge: plan.promoLabel || (savings ? `${savings}% Savings` : plan.title || "Standard"),
    credits: plan.creditVolume,
    price: plan.discountedPrice,
    priceDisplay: `$ ${plan.discountedPrice} USD`,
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

/** GET /credit-usage/me/ledger – AI runs and purchases in one list, newest first */
export async function fetchCreditLedger(page: number, limit: number) {
  const { data } = await apiRequest<CreditLedgerResponse>("/credit-usage/me/ledger", {
    query: { page, limit },
  });
  return data;
}

/** POST /credit-plan/buy/:planId – returns a Stripe Checkout URL */
export function createCheckout(planId: string) {
  return api.post<CheckoutSession>(`/credit-plan/buy/${planId}`);
}

export function fetchCreditEstimates() {
  return api.get<CreditEstimates>("/ai/estimates");
}

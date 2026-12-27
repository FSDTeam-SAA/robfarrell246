export interface CreditPlanDto {
  _id: string;
  title: string;
  actualPrice: number;
  discountedPrice: number;
  creditVolume: number;
  description?: string;
  promoLabel?: string;
  isFeatured?: boolean;
}

export interface CreditUsageDto {
  _id: string;
  aiRun: string;
  module: string;
  totalTokens: number;
  tokensPerCredit: number;
  creditsBurned: number;
  creditsDeducted: number;
  balanceBefore: number;
  balanceAfter: number;
  createdAt: string;
}

export interface CreditUsageResponse {
  creditBalance: number;
  tokensPerCredit: number;
  totals: {
    runs: number;
    totalTokens: number;
    creditsBurned: number;
    creditsDeducted: number;
  };
  usage: CreditUsageDto[];
  paginationInfo: {
    currentPage: number;
    totalPages: number;
    totalData: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export interface CreditLedgerDto {
  _id: string;
  type: "usage" | "purchase";
  /** AI module; only on "usage" rows. */
  module?: string;
  date: string;
  /** Signed: negative for AI runs, positive for purchases. */
  credits: number;
  /** null on purchases made before the balance was recorded. */
  balanceAfter: number | null;
  project: { _id: string; name?: string } | null;
}

export interface CreditLedgerResponse {
  entries: CreditLedgerDto[];
  paginationInfo: CreditUsageResponse["paginationInfo"];
}

export interface LedgerEntry {
  id: string;
  date: string;
  activity: string;
  project: string;
  credits: number;
  balanceAfter: number | null;
}

export interface CreditPackage {
  id: string;
  badge: string;
  credits: number;
  price: number;
  priceDisplay: string;
}

export interface CheckoutSession {
  url: string;
}

/** Usual credits of one kind of AI work; the real charge follows the tokens it uses. */
export interface CreditEstimate {
  low: number;
  high: number;
  average: number;
  /** Past runs behind the range; 0 for a default range. */
  sampleSize: number;
  /** Balance needed to start. */
  required: number;
}

/** GET /ai/estimates */
export interface CreditEstimates {
  analysis: CreditEstimate;
  /** One rendering of one concept. */
  rendering: CreditEstimate;
  /** One extra concept: fit score and cost. */
  concept: CreditEstimate;
  /** Concepts rendered automatically after an analysis with a main photo. */
  autoRenderings: number;
}

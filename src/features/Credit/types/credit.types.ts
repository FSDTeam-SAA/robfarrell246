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

export interface LedgerEntry {
  id: string;
  date: string;
  activity: string;
  project: string;
  delta: string;
  remainingBalance: number;
}

export interface CreditPackage {
  id: string;
  badge: string;
  credits: number;
  price: number;
  priceDisplay: string;
  isEnterprise?: boolean;
}

export interface CheckoutSession {
  url: string;
}

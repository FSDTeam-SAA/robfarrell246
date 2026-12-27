export const queryKeys = {
  profile: ["profile"] as const,
  creditPlans: ["credit-plans"] as const,
  creditUsage: (page: number, limit: number) =>
    ["credit-usage", page, limit] as const,
  /** Under "credit-usage" so refreshing the usage refreshes these too. */
  creditLedger: (page: number, limit: number) => ["credit-usage", "ledger", page, limit] as const,
  creditUsageAll: ["credit-usage"] as const,
  creditEstimates: ["credit-estimates"] as const,
  paymentCheck: ["payment-check"] as const,
  notifications: (filter: string) => ["notifications", filter] as const,
  notificationsAll: ["notifications"] as const,
  unreadCount: ["notifications", "unread-count"] as const,
  tickets: ["support-tickets"] as const,
  ticket: (id: string) => ["support-tickets", id] as const,
  analyses: (userId: string | undefined) => ["property-analyses", userId] as const,
  analysesAll: ["property-analyses"] as const,
  analysis: (id: string) => ["property-analyses", "detail", id] as const,
  /** Under "property-analyses" so refreshing the list refreshes these too. */
  renderings: (id: string) => ["property-analyses", "renderings", id] as const,
  market: (id: string) => ["property-analyses", "market", id] as const,
  sessions: ["auth-sessions"] as const,
  aiRuns: (filters?: object) => ["ai-runs", filters ?? {}] as const,
  aiRunsAll: ["ai-runs"] as const,
  aiRun: (id: string | null | undefined) => ["ai-runs", "detail", id] as const,
};

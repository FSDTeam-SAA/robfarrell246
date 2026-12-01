import { create } from "zustand";

export type TimeRangeType = "24h" | "7d" | "30d" | "90d";

/** Purely client-side UI state. Server data lives in TanStack Query. */
interface UIState {
  isSidebarCollapsed: boolean;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  isMobileSidebarOpen: boolean;
  setMobileSidebarOpen: (open: boolean) => void;
  selectedTimeRange: TimeRangeType;
  setTimeRange: (range: TimeRangeType) => void;
  /** Reference value used only to draw the sidebar credit progress bar. */
  maxCredits: number;
}

export const useUIStore = create<UIState>((set) => ({
  isSidebarCollapsed: false,
  toggleSidebar: () => set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),
  setSidebarCollapsed: (collapsed) => set({ isSidebarCollapsed: collapsed }),
  isMobileSidebarOpen: false,
  setMobileSidebarOpen: (open) => set({ isMobileSidebarOpen: open }),
  selectedTimeRange: "30d",
  setTimeRange: (range) => set({ selectedTimeRange: range }),
  maxCredits: 100,
}));

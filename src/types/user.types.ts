import type { BackendRole } from "./api.types";

export interface UserAddress {
  country?: string;
  cityState?: string;
  roadArea?: string;
  postalCode?: string;
  taxId?: string;
}

export interface UserProfile {
  _id: string;
  name: string;
  companyName?: string;
  email: string;
  username?: string;
  phone?: string | null;
  gender?: string;
  bio?: string;
  role: BackendRole;
  profileImage?: string;
  creditBalance: number;
  language?: string;
  isVerified?: boolean;
  address?: UserAddress;
  companyLogo?: string;
  /** When the password was last changed; null for accounts that never changed it. */
  passwordChangedAt?: string | null;
  notificationPreferences?: NotificationPreferences;
}

export interface NotificationPreferences {
  analysisCompleted: boolean;
  lowCredit: boolean;
  billing: boolean;
}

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
}

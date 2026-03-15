/** Auth & API types for HireFlow */

export interface Tenant {
  id: number;
  created_at: string;
  updated_at: string;
  active: boolean;
  deleted: boolean;
  tenant_name: string;
  tenant_slug?: string;
  domain?: string;
  industry?: string;
  industry_ids?: number[];
  industryIds?: number[];
  company_size?: string;
  country?: string;
  country_code?: string;
  primary_email?: string;
  contact_phone?: string;
  website_url?: string;
  plan?: string;
  billing_status?: string;
  trial_ends_at?: string;
  status: string;
}

export interface TenantUpdateRequest {
  tenant_name?: string;
  tenant_slug?: string;
  domain?: string;
  industry?: string;
  industry_ids?: number[];
  industryIds?: number[];
  company_size?: string;
  country?: string;
  country_code?: string;
  primary_email?: string;
  contact_phone?: string;
  website_url?: string;
  plan?: string;
  billing_status?: string;
  status?: string;
}

/** Request body for POST /auth/tenants/create (backend expects camelCase) */
export interface CreateTenantRequest {
  tenantName?: string;
  tenantSlug?: string;
  domain?: string;
  industryIds?: number[];
  companySize?: string;
  country?: string;
  countryCode?: string;
  primaryEmail?: string;
  contactPhone?: string;
  websiteUrl?: string;
}

/** Request body for PUT /auth/tenants/{id} (backend expects camelCase) */
export interface UpdateTenantRequest {
  tenantName?: string;
  tenantSlug?: string;
  domain?: string;
  industryIds?: number[];
  companySize?: string;
  country?: string;
  countryCode?: string;
  primaryEmail?: string;
  contactPhone?: string;
  websiteUrl?: string;
}

export interface CreateTenantResponse {
  success: boolean;
  message: string;
  data?: Tenant;
}

export interface Industry {
  id: number;
  name: string;
  code: string;
  created_at?: string;
}

export interface IndustriesResponse {
  success: boolean;
  message: string;
  data: Industry[];
}

export interface User {
  id: number;
  created_at: string;
  updated_at: string;
  active: boolean;
  deleted: boolean;
  first_name: string;
  last_name: string;
  email: string;
  username: string;
  phone: string | null;
  tenant: Tenant | null;
  /** Backend user type used for dashboard redirect: CLIENT, CANDIDATE, INTERVIEWER, SYSTEM */
  user_type?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface AuthData {
  accessToken: string;
  user: User;
  roles: string[];
}

export interface LoginResponse {
  success: boolean;
  message: string;
  errorCode: string | null;
  timestamp: string;
  data: AuthData;
}

/** Same data shape as login – used after register for auto-login + redirect */
export interface RegisterResponse {
  success: boolean;
  message: string;
  errorCode?: string | null;
  timestamp?: string;
  data: AuthData;
}

export interface SignupRequest {
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  password: string;
  phone: string;
}

/** Role for public signup – maps to backend /auth/register/{role} */
export type SignupRole = "client" | "interviewer" | "candidate";

export const SIGNUP_ROLES: { value: SignupRole; label: string }[] = [
  { value: "candidate", label: "Candidate" },
  { value: "interviewer", label: "Interviewer" },
  { value: "client", label: "Client" },
];

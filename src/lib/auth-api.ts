import axios, { isAxiosError } from "axios";
import type {
  CreateTenantRequest,
  CreateTenantResponse,
  IndustriesResponse,
  LoginRequest,
  LoginResponse,
  RegisterResponse,
  SignupRequest,
  SignupRole,
  UpdateTenantRequest,
} from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "/api";

const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
});

function getErrorMessage(err: unknown, fallback: string): string {
  if (isAxiosError(err) && err.response?.data?.message) {
    return String(err.response.data.message);
  }
  return err instanceof Error ? err.message : fallback;
}

export async function login(
  payload: LoginRequest
): Promise<LoginResponse> {
  try {
    const { data } = await api.post<LoginResponse>("/auth/login", payload);
    return data;
  } catch (err) {
    throw new Error(getErrorMessage(err, "Login failed"));
  }
}

/** Register user by role – calls POST /auth/register/{role}. Returns auth data for auto-login + redirect. */
export async function registerByRole(
  role: SignupRole,
  payload: SignupRequest
): Promise<RegisterResponse> {
  try {
    const { data } = await api.post<RegisterResponse>(
      `/auth/register/${role}`,
      payload
    );
    return data;
  } catch (err) {
    throw new Error(getErrorMessage(err, "Registration failed"));
  }
}

/** GET /auth/industries – latest 10 industries */
export async function getLatestIndustries(): Promise<IndustriesResponse> {
  try {
    const { data } = await api.get<IndustriesResponse>("/auth/industries");
    return data;
  } catch (err) {
    throw new Error(getErrorMessage(err, "Failed to load industries"));
  }
}

/** GET /auth/industries/search?q= – search industries */
export async function searchIndustries(
  query: string
): Promise<IndustriesResponse> {
  try {
    const { data } = await api.get<IndustriesResponse>(
      "/auth/industries/search",
      { params: { q: query } }
    );
    return data;
  } catch (err) {
    throw new Error(getErrorMessage(err, "Failed to search industries"));
  }
}

/**
 * POST /auth/tenants/create
 * curl -X POST "http://localhost:8010/auth/tenants/create" \
 *   -H "Content-Type: application/json" \
 *   -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
 *   -d '{"tenantName":"...","tenantSlug":"...",...}'
 */
export async function createTenant(
  payload: CreateTenantRequest,
  accessToken: string
): Promise<CreateTenantResponse> {
  const token = (accessToken || "").replace(/^Bearer\s+/i, "").trim();
  if (!token) throw new Error("Not authenticated");
  try {
    const { data } = await api.post<CreateTenantResponse>(
      "/auth/tenants/create",
      payload,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return data;
  } catch (err) {
    throw new Error(getErrorMessage(err, "Failed to create tenant"));
  }
}

/**
 * PUT /auth/tenants/update/{id}
 * curl -X PUT "http://localhost:8010/auth/tenants/update/{id}" \
 *   -H "Content-Type: application/json" \
 *   -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
 *   -d '{"tenantName":"...",...}'
 */
export async function updateTenantProfile(
  tenantId: number,
  payload: UpdateTenantRequest,
  accessToken: string
): Promise<CreateTenantResponse> {
  const token = (accessToken || "").replace(/^Bearer\s+/i, "").trim();
  if (!token) throw new Error("Not authenticated");
  try {
    const { data } = await api.put<CreateTenantResponse>(
      `/auth/tenants/update/${tenantId}`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return data;
  } catch (err) {
    throw new Error(getErrorMessage(err, "Failed to update tenant"));
  }
}

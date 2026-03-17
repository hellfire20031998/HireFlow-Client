import axios, { isAxiosError } from "axios";
import type {
  ApiResponse,
  CreateJobRequest,
  EnumsResponse,
  JobResponse,
  UpdateJobRequest,
} from "./job-types";

const JOB_BASE = process.env.NEXT_PUBLIC_JOB_SERVICE_URL ?? "http://localhost:8010";
const BASE_PATH = "/jobs";

const jobApi = axios.create({
  baseURL: `${JOB_BASE.replace(/\/$/, "")}${BASE_PATH}`,
  headers: { "Content-Type": "application/json" },
});

export interface JobRequestHeaders {
  accessToken?: string;
  roles?: string[];
}

function buildHeaders(h?: JobRequestHeaders): Record<string, string> {
  const headers: Record<string, string> = {};
  const token = (h?.accessToken ?? "").replace(/^Bearer\s+/i, "").trim();
  if (token) headers["Authorization"] = `Bearer ${token}`;
  if (h?.roles != null && h.roles.length > 0) headers["X-Roles"] = h.roles.join(",");
  return headers;
}

function getErrorMessage(err: unknown, fallback: string): string {
  if (isAxiosError(err)) {
    const data = err.response?.data as ApiResponse<unknown> | undefined;
    if (data?.message) return data.message;
  }
  return err instanceof Error ? err.message : fallback;
}

function unwrap<T>(res: ApiResponse<T>): T {
  if (!res.success || res.data == null) {
    throw new Error(res.message ?? "Request failed");
  }
  return res.data as T;
}

/**
 * Converts a local datetime string (YYYY-MM-DDTHH:mm) to ISO-8601 UTC string
 * for Java Instant compatibility (e.g. "2025-03-13T18:30:00.000Z").
 */
export function toInstantString(localDatetime: string): string {
  const d = new Date(localDatetime);
  if (Number.isNaN(d.getTime())) throw new Error("Invalid datetime");
  return d.toISOString();
}

/** GET /job/enums */
export async function getJobEnums(
  headers?: JobRequestHeaders
): Promise<EnumsResponse> {
  try {
    const { data } = await jobApi.get<ApiResponse<EnumsResponse>>("/enums", {
      headers: buildHeaders(headers),
    });
    return unwrap(data);
  } catch (err) {
    throw new Error(getErrorMessage(err, "Failed to load job enums"));
  }
}

/** POST /job/create */
export async function createJob(
  payload: CreateJobRequest,
  headers?: JobRequestHeaders
): Promise<JobResponse["job"]> {
  try {
    const { data } = await jobApi.post<ApiResponse<JobResponse["job"]>>(
      "/create",
      payload,
      { headers: buildHeaders(headers) }
    );
    return unwrap(data);
  } catch (err) {
    throw new Error(getErrorMessage(err, "Failed to create job"));
  }
}

/** GET /job/get-job/{id} */
export async function getJob(
  id: number,
  headers?: JobRequestHeaders
): Promise<JobResponse> {
  try {
    const { data } = await jobApi.get<ApiResponse<JobResponse>>(
      `/get-job/${id}`,
      { headers: buildHeaders(headers) }
    );
    return unwrap(data);
  } catch (err) {
    throw new Error(getErrorMessage(err, "Failed to load job"));
  }
}

/** PATCH /job/{id} */
export async function updateJob(
  id: number,
  payload: UpdateJobRequest,
  headers?: JobRequestHeaders
): Promise<JobResponse["job"]> {
  try {
    const { data } = await jobApi.patch<ApiResponse<JobResponse["job"]>>(
      `/${id}`,
      payload,
      { headers: buildHeaders(headers) }
    );
    return unwrap(data);
  } catch (err) {
    throw new Error(getErrorMessage(err, "Failed to update job"));
  }
}

/** GET /job/get-all-jobs */
export async function getAllJobs(
  headers?: JobRequestHeaders
): Promise<JobResponse[]> {
  try {
    const { data } = await jobApi.get<ApiResponse<JobResponse[]>>(
      "/get-all-jobs",
      { headers: buildHeaders(headers) }
    );
    const list = unwrap(data);
    return Array.isArray(list) ? list : [];
  } catch (err) {
    throw new Error(getErrorMessage(err, "Failed to load jobs"));
  }
}

/** GET /job/get-all-jobs/by-created-by/{createdBy} */
export async function getAllJobsByCreator(
  createdBy: number,
  headers?: JobRequestHeaders
): Promise<JobResponse[]> {
  try {
    const { data } = await jobApi.get<ApiResponse<JobResponse[]>>(
      `/get-all-jobs/by-created-by/${createdBy}`,
      { headers: buildHeaders(headers) }
    );
    const list = unwrap(data);
    return Array.isArray(list) ? list : [];
  } catch (err) {
    throw new Error(getErrorMessage(err, "Failed to load jobs"));
  }
}

/** GET /job/get-all-jobs/by-tenant/{tenantId} */
export async function getAllJobsByTenant(
  tenantId: number,
  headers?: JobRequestHeaders
): Promise<JobResponse[]> {
  try {
    const { data } = await jobApi.get<ApiResponse<JobResponse[]>>(
      `/get-all-jobs/by-tenant/${tenantId}`,
      { headers: buildHeaders(headers) }
    );
    const list = unwrap(data);
    return Array.isArray(list) ? list : [];
  } catch (err) {
    throw new Error(getErrorMessage(err, "Failed to load jobs"));
  }
}

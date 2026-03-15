"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  createTenant,
  getLatestIndustries,
  searchIndustries,
  updateTenantProfile,
} from "@/lib/auth-api";
import type {
  CreateTenantRequest,
  Industry,
  Tenant,
  UpdateTenantRequest,
  User,
} from "@/lib/types";

export type CompanySize = "MICRO" | "SMALL" | "MEDIUM" | "LARGE" | "ENTERPRISE";

export const COMPANY_SIZE_OPTIONS: {
  value: CompanySize;
  label: string;
  range: string;
}[] = [
  { value: "MICRO", label: "Micro", range: "1–10" },
  { value: "SMALL", label: "Small", range: "11–50" },
  { value: "MEDIUM", label: "Medium", range: "51–100" },
  { value: "LARGE", label: "Large", range: "101–500" },
  { value: "ENTERPRISE", label: "Enterprise", range: "501+" },
];

export interface TenantFormState {
  tenant_name: string;
  tenant_slug: string;
  domain: string;
  industryIds: number[];
  company_size: string;
  country: string;
  country_code: string;
  primary_email: string;
  contact_phone: string;
  website_url: string;
}

const emptyFormState: TenantFormState = {
  tenant_name: "",
  tenant_slug: "",
  domain: "",
  industryIds: [],
  company_size: "",
  country: "",
  country_code: "",
  primary_email: "",
  contact_phone: "",
  website_url: "",
};

function toTenantFormState(tenant: Tenant | null): TenantFormState {
  if (!tenant) return { ...emptyFormState };
  return {
    tenant_name: tenant.tenant_name ?? "",
    tenant_slug: tenant.tenant_slug ?? "",
    domain: tenant.domain ?? "",
    industryIds: tenant.industry_ids ?? tenant.industryIds ?? [],
    company_size: tenant.company_size ?? "",
    country: tenant.country ?? "",
    country_code: tenant.country_code ?? "",
    primary_email: tenant.primary_email ?? "",
    contact_phone: tenant.contact_phone ?? "",
    website_url: tenant.website_url ?? "",
  };
}

/** Build camelCase payload for POST /auth/tenants/create and PUT /auth/tenants/{id} */
function formStateToApiPayload(form: TenantFormState): CreateTenantRequest {
  return {
    tenantName: form.tenant_name || undefined,
    tenantSlug: form.tenant_slug || undefined,
    domain: form.domain || undefined,
    industryIds:
      form.industryIds.length > 0 ? form.industryIds : undefined,
    companySize: form.company_size || undefined,
    country: form.country || undefined,
    countryCode: form.country_code || undefined,
    primaryEmail: form.primary_email || undefined,
    contactPhone: form.contact_phone || undefined,
    websiteUrl: form.website_url || undefined,
  };
}

const inputClass =
  "mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500";
const labelClass = "block text-xs font-medium text-slate-400";

export interface TenantFormProps {
  user: User;
  accessToken: string;
  onSkip: () => void;
  onProceed: (updatedUser?: User) => void;
}

export function TenantForm({
  user,
  accessToken,
  onSkip,
  onProceed,
}: TenantFormProps) {
  const initial = useMemo(
    () => toTenantFormState(user.tenant),
    [user.tenant]
  );
  const [tenantForm, setTenantForm] = useState<TenantFormState>(initial);
  const [tenantSaving, setTenantSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [requestStatus, setRequestStatus] = useState<string | null>(null);

  const [industryOptions, setIndustryOptions] = useState<Industry[]>([]);
  const [industryQuery, setIndustryQuery] = useState("");
  const [industryOpen, setIndustryOpen] = useState(false);
  const [industryLoading, setIndustryLoading] = useState(false);
  const industryDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const industryInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (process.env.NODE_ENV === "development") {
      console.log("[TenantForm] mounted");
    }
  }, []);

  const selectedIndustries = useMemo((): { id: number; name: string }[] => {
    const ids = tenantForm.industryIds;
    return ids.map((id) => {
      const found = industryOptions.find((o) => o.id === id);
      return { id, name: found?.name ?? `Industry (${id})` };
    });
  }, [tenantForm.industryIds, industryOptions]);

  const fetchLatestIndustries = useCallback(async () => {
    setIndustryLoading(true);
    try {
      const res = await getLatestIndustries();
      if (res.success && res.data) setIndustryOptions(res.data);
    } catch {
      setIndustryOptions([]);
    } finally {
      setIndustryLoading(false);
    }
  }, []);

  const fetchSearchIndustries = useCallback(async (q: string) => {
    if (!q.trim()) {
      await fetchLatestIndustries();
      return;
    }
    setIndustryLoading(true);
    try {
      const res = await searchIndustries(q);
      if (res.success && res.data) setIndustryOptions(res.data);
    } catch {
      setIndustryOptions([]);
    } finally {
      setIndustryLoading(false);
    }
  }, [fetchLatestIndustries]);

  useEffect(() => {
    if (!industryOpen) return;
    if (!industryQuery.trim()) {
      fetchLatestIndustries();
      return;
    }
    if (industryDebounceRef.current) clearTimeout(industryDebounceRef.current);
    industryDebounceRef.current = setTimeout(() => {
      fetchSearchIndustries(industryQuery);
    }, 300);
    return () => {
      if (industryDebounceRef.current) clearTimeout(industryDebounceRef.current);
    };
  }, [industryOpen, industryQuery, fetchLatestIndustries, fetchSearchIndustries]);

  const addIndustry = useCallback((ind: Industry) => {
    setTenantForm((prev) =>
      prev && !prev.industryIds.includes(ind.id)
        ? { ...prev, industryIds: [...prev.industryIds, ind.id] }
        : prev
    );
    setIndustryQuery("");
  }, []);

  const removeIndustry = useCallback((id: number) => {
    setTenantForm((prev) =>
      prev
        ? { ...prev, industryIds: prev.industryIds.filter((x) => x !== id) }
        : prev
    );
  }, []);

  const displayOptions = industryOptions.filter(
    (o) => !tenantForm.industryIds.includes(o.id)
  );

  async function handleProceed() {
    setError(null);
    setRequestStatus("Proceed clicked…");
    if (!accessToken?.trim()) {
      setError("Not authenticated. Please log in again.");
      setRequestStatus(null);
      return;
    }
    const name = tenantForm.tenant_name?.trim() ?? "";
    const slug = tenantForm.tenant_slug?.trim() ?? "";
    if (!name || !slug) {
      setError("Tenant name and Tenant slug are required.");
      setRequestStatus(null);
      return;
    }
    const payload = formStateToApiPayload(tenantForm);
    const base = process.env.NEXT_PUBLIC_API_URL ?? "/api";
    const isUpdate = user.tenant?.id != null;
    const url = isUpdate
      ? `${base.replace(/\/$/, "")}/auth/tenants/${user.tenant!.id}`
      : `${base.replace(/\/$/, "")}/auth/tenants/create`;
    setRequestStatus(`Calling ${isUpdate ? "PUT" : "POST"} ${url}…`);
    try {
      setTenantSaving(true);
      if (isUpdate) {
        const res = await updateTenantProfile(
          user.tenant!.id,
          payload as UpdateTenantRequest,
          accessToken
        );
        if (res.data) {
          onProceed({ ...user, tenant: res.data });
        } else {
          onProceed();
        }
      } else {
        const res = await createTenant(payload, accessToken);
        if (res.data) {
          onProceed({ ...user, tenant: res.data });
        } else {
          onProceed();
        }
      }
      setRequestStatus("Request sent successfully.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save tenant.";
      setError(msg);
      setRequestStatus(`Error: ${msg}`);
    } finally {
      setTenantSaving(false);
    }
  }

  const hasTenant = !!user.tenant;

  function onSubmitForm(e: React.FormEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (process.env.NODE_ENV === "development") {
      console.log("[TenantForm] form submit (Proceed)");
    }
    void handleProceed();
  }

  return (
    <form
      className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6"
      onSubmit={onSubmitForm}
      noValidate
    >
      <h2 className="font-display text-xl font-bold text-white">
        Company details
      </h2>
      <p className="mt-2 text-sm text-slate-400">
        {hasTenant
          ? "Review or update your tenant information. You can Skip and update it later, or Proceed to save changes now."
          : "Add your company information below, or Skip to go to your dashboard."}
      </p>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
        >
          {error}
        </div>
      )}

      {requestStatus && (
        <div
          role="status"
          className="mt-4 rounded-lg border border-slate-600 bg-slate-800/50 px-4 py-3 text-sm text-slate-300 font-mono break-all"
        >
          {requestStatus}
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <label className={labelClass}>
            Tenant name <span className="text-red-400">*</span>
          </label>
          <input
            value={tenantForm.tenant_name}
            onChange={(e) =>
              setTenantForm((prev) =>
                prev ? { ...prev, tenant_name: e.target.value } : prev
              )
            }
            className={inputClass}
            placeholder="Acme Corporation"
            required
          />
        </div>
        <div>
          <label className={labelClass}>
            Tenant slug <span className="text-red-400">*</span>
          </label>
          <input
            value={tenantForm.tenant_slug}
            onChange={(e) =>
              setTenantForm((prev) =>
                prev ? { ...prev, tenant_slug: e.target.value } : prev
              )
            }
            className={inputClass}
            placeholder="acme-corp"
            required
          />
        </div>
        <div>
          <label className={labelClass}>Domain</label>
          <input
            value={tenantForm.domain}
            onChange={(e) =>
              setTenantForm((prev) =>
                prev ? { ...prev, domain: e.target.value } : prev
              )
            }
            className={inputClass}
            placeholder="acme.com"
          />
        </div>
        <div className="md:col-span-2">
          <label className={labelClass}>Industries</label>
          <div className="relative">
            <div className="flex flex-wrap gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 min-h-[42px] focus-within:border-cyan-500 focus-within:ring-1 focus-within:ring-cyan-500">
              {selectedIndustries.map(({ id, name }) => (
                <span
                  key={id}
                  className="inline-flex items-center gap-1 rounded-md bg-cyan-500/20 px-2 py-0.5 text-sm text-cyan-300"
                >
                  {name}
                  <button
                    type="button"
                    onClick={() => removeIndustry(id)}
                    className="hover:text-white"
                    aria-label={`Remove ${name}`}
                  >
                    ×
                  </button>
                </span>
              ))}
              <input
                ref={industryInputRef}
                type="text"
                value={industryQuery}
                onChange={(e) => setIndustryQuery(e.target.value)}
                onFocus={() => setIndustryOpen(true)}
                onBlur={() =>
                  setTimeout(() => setIndustryOpen(false), 200)
                }
                className="min-w-[120px] flex-1 border-0 bg-transparent p-0 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-0"
                placeholder="Type to search or click for latest"
              />
            </div>
            {industryOpen && (
              <div className="absolute z-10 mt-1 max-h-48 w-full overflow-auto rounded-lg border border-slate-700 bg-slate-900 py-1 shadow-lg">
                {industryLoading ? (
                  <div className="px-4 py-3 text-sm text-slate-400">
                    Loading…
                  </div>
                ) : displayOptions.length === 0 ? (
                  <div className="px-4 py-3 text-sm text-slate-400">
                    No industries found
                  </div>
                ) : (
                  displayOptions.map((ind) => (
                    <button
                      key={ind.id}
                      type="button"
                      className="w-full px-4 py-2 text-left text-sm text-slate-200 hover:bg-slate-800 hover:text-white"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        addIndustry(ind);
                      }}
                    >
                      {ind.name}
                      {ind.code ? ` (${ind.code})` : ""}
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
        <div>
          <label className={labelClass}>Company size</label>
          <select
            value={tenantForm.company_size}
            onChange={(e) =>
              setTenantForm((prev) =>
                prev ? { ...prev, company_size: e.target.value } : prev
              )
            }
            className={inputClass}
          >
            <option value="">Select size</option>
            {COMPANY_SIZE_OPTIONS.map(({ value, label, range }) => (
              <option key={value} value={value}>
                {label} ({range} employees)
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>Country</label>
          <input
            value={tenantForm.country}
            onChange={(e) =>
              setTenantForm((prev) =>
                prev ? { ...prev, country: e.target.value } : prev
              )
            }
            className={inputClass}
            placeholder="India"
          />
        </div>
        <div>
          <label className={labelClass}>Country code</label>
          <input
            value={tenantForm.country_code}
            onChange={(e) =>
              setTenantForm((prev) =>
                prev ? { ...prev, country_code: e.target.value } : prev
              )
            }
            className={inputClass}
            placeholder="IN"
          />
        </div>
        <div>
          <label className={labelClass}>Primary email</label>
          <input
            value={tenantForm.primary_email}
            onChange={(e) =>
              setTenantForm((prev) =>
                prev ? { ...prev, primary_email: e.target.value } : prev
              )
            }
            className={inputClass}
            placeholder="admin@acme.com"
          />
        </div>
        <div>
          <label className={labelClass}>Contact phone</label>
          <input
            value={tenantForm.contact_phone}
            onChange={(e) =>
              setTenantForm((prev) =>
                prev ? { ...prev, contact_phone: e.target.value } : prev
              )
            }
            className={inputClass}
            placeholder="+91-9876543210"
          />
        </div>
        <div className="md:col-span-2">
          <label className={labelClass}>Website URL</label>
          <input
            value={tenantForm.website_url}
            onChange={(e) =>
              setTenantForm((prev) =>
                prev ? { ...prev, website_url: e.target.value } : prev
              )
            }
            className={inputClass}
            placeholder="https://www.acme.com"
          />
        </div>
      </div>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onSkip}
          className="inline-flex items-center justify-center rounded-lg border border-slate-600 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition-colors"
        >
          Skip
        </button>
        <button
          type="button"
          disabled={tenantSaving}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            void handleProceed();
          }}
          className="inline-flex items-center justify-center rounded-lg bg-cyan-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-cyan-400 disabled:opacity-50 transition-colors"
        >
          {tenantSaving ? "Saving..." : "Proceed"}
        </button>
      </div>
    </form>
  );
}

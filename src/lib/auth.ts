/**
 * Role prefix extraction and dashboard routing for HireFlow.
 * Roles follow: CLIENT_*, CANDIDATE_*, INTERVIEWER_*, SYSTEM_*
 */

export type RolePrefix = "CLIENT" | "CANDIDATE" | "INTERVIEWER" | "SYSTEM";

const ROLE_PREFIXES: RolePrefix[] = ["CLIENT", "CANDIDATE", "INTERVIEWER", "SYSTEM"];

/**
 * Extracts the prefix from a role string.
 * @example getRolePrefix("CLIENT_ADMIN") => "CLIENT"
 * @example getRolePrefix("CANDIDATE_USER") => "CANDIDATE"
 */
export function getRolePrefix(role: string): RolePrefix | null {
  if (!role || typeof role !== "string") return null;
  const upper = role.toUpperCase();
  for (const prefix of ROLE_PREFIXES) {
    if (upper === prefix || upper.startsWith(prefix + "_")) return prefix;
  }
  return null;
}

/**
 * Returns the dashboard path for a role prefix.
 */
export function getDashboardPathForPrefix(prefix: RolePrefix): string {
  return `/dashboard/${prefix.toLowerCase()}`;
}

/**
 * Determines redirect path after login from the first role in the list.
 * Returns the dashboard path or null if no valid role.
 */
export function getDashboardPathFromRoles(roles: string[]): string | null {
  if (!roles?.length) return null;
  const prefix = getRolePrefix(roles[0]);
  return prefix ? getDashboardPathForPrefix(prefix) : null;
}

/** User type from backend (e.g. CLIENT, CANDIDATE, INTERVIEWER, SYSTEM) */
const USER_TYPES: RolePrefix[] = ["CLIENT", "CANDIDATE", "INTERVIEWER", "SYSTEM"];

/**
 * Returns dashboard path from backend user_type (e.g. "CLIENT" -> /dashboard/client).
 * Use this when roles[] is empty but user.user_type is set.
 */
export function getDashboardPathFromUserType(userType: string | undefined): string | null {
  if (!userType || typeof userType !== "string") return null;
  const upper = userType.toUpperCase();
  if (USER_TYPES.includes(upper as RolePrefix)) return getDashboardPathForPrefix(upper as RolePrefix);
  return null;
}

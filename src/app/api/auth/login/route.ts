import { NextResponse } from "next/server";
import type { LoginRequest, LoginResponse } from "@/lib/types";

/**
 * Login API route. Replace with real backend call or proxy to your auth service.
 * This mock returns a successful response for any username/password for development.
 */
export async function POST(request: Request) {
  try {
    const body: LoginRequest = await request.json();
    const { username, password } = body;

    if (!username || !password) {
      return NextResponse.json(
        { success: false, message: "Username and password are required." },
        { status: 400 }
      );
    }

    // Mock response matching your backend shape. Replace with fetch to your auth service.
    const mockRoles = inferRoleFromUsername(username);
    const res: LoginResponse = {
      success: true,
      message: "Login successful",
      errorCode: null,
      timestamp: new Date().toISOString(),
      data: {
        accessToken: `mock_jwt_${Date.now()}`,
        user: {
          id: 1,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          active: true,
          deleted: false,
          first_name: username.split(/[._@]/)[0] || "User",
          last_name: username.split(/[._@]/)[1] || "",
          email: `${username}@example.com`,
          username,
          phone: null,
          tenant: {
            id: 10,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            active: true,
            deleted: false,
            tenant_name: "Acme Corp",
            status: "ACTIVE",
          },
        },
        roles: mockRoles,
      },
    };

    return NextResponse.json(res);
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request." },
      { status: 400 }
    );
  }
}

/** For local testing: prefix username with client_/candidate_/interviewer_/system_ to get that role. */
function inferRoleFromUsername(username: string): string[] {
  const lower = username.toLowerCase();
  if (lower.startsWith("system_")) return ["SYSTEM_ADMIN"];
  if (lower.startsWith("client_")) return ["CLIENT_ADMIN"];
  if (lower.startsWith("interviewer_")) return ["INTERVIEWER_USER"];
  if (lower.startsWith("candidate_")) return ["CANDIDATE_USER"];
  return ["CLIENT_USER"];
}

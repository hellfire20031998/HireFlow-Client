import { NextResponse } from "next/server";
import type { SignupRequest } from "@/lib/types";

const VALID_ROLES = ["client", "interviewer", "candidate"];

/**
 * Mock register by role. When using real backend (NEXT_PUBLIC_API_URL),
 * requests go there. This handles /api/auth/register/[role] for local dev.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ role: string }> }
) {
  try {
    const { role } = await params;
    if (!VALID_ROLES.includes(role)) {
      return NextResponse.json(
        { success: false, message: "Invalid role. Use client, interviewer, or candidate." },
        { status: 400 }
      );
    }

    const body: SignupRequest = await request.json();
    const { firstName, email, username, password, phone } = body;

    if (
      !firstName?.trim() ||
      !email?.trim() ||
      !username?.trim() ||
      !password?.trim() ||
      !phone?.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "First name, email, username, password, and phone are required.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: `${role} user registered successfully. You can now sign in.`,
        data: null,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request." },
      { status: 400 }
    );
  }
}

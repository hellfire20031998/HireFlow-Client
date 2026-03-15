import { NextResponse } from "next/server";
import type { SignupRequest } from "@/lib/types";

/**
 * Signup API route. Replace with real backend call to your auth service.
 * This mock accepts signup and returns success for development.
 */
export async function POST(request: Request) {
  try {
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

    // Mock: always succeed. Replace with real API call.
    return NextResponse.json({
      success: true,
      message: "Account created. You can now sign in.",
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request." },
      { status: 400 }
    );
  }
}
